#!/usr/bin/env python
import sys, datetime, math, os, re, socket, subprocess
from flask import Flask, request, g, redirect, url_for, abort, render_template, flash, jsonify, make_response
from flask_cors import CORS
#from flask_wtf import Form
#from flask_login import LoginManager, current_user, login_user, login_required, logout_user
#from wtforms import TextAreaField, IntegerField, BooleanField, StringField, PasswordField, SelectField, validators
from jinja2 import evalcontextfilter, Markup, escape

import mariadb

PORT = 7777

hostname = socket.gethostname()
if hostname.endswith('.esc.surfsara.nl'):
    SYSTEM = 'esc'
else:
    print("Warning: can't detect system, please specify manually")
    SYSTEM = ''

# DB

def get_db():
    if 'db' not in g:

        try:
            g.db = mariadb.connect(
                    user="earcmd",
                    password=open('passwd','rt').read().strip(),
                    host="127.0.0.1",
                    port=3306,
                    database="EAR")
        except mariadb.Error as e:
            print(f"Error connecting to MariaDB: {e}")
            sys.exit(1)

    return g.db


def close_db(e=None):
    db = g.pop('db', None)

    if db is not None:
        db.close()

# App

app = Flask(__name__)
CORS(app)
app.config.from_object(__name__)

# Load default config and override config from an environment variable
app.config.update(dict(
    SERVER='127.0.0.1:%d' % PORT,
    #SECRET_KEY='development key',
    #USERNAME='admin',
    #PASSWORD='default'
))
app.config.update(TEMPLATES_AUTO_RELOAD=True)

@app.route('/')
def index():
    return render_template('index.html')
    
def get_slurm_data(db, jobid):
    try:
        data = []
        r = subprocess.run(['/usr/bin/sacct', '-j', str(jobid), '-l'], capture_output=True, check=True) 
        lines = r.stdout.decode('utf8').split('\n')
        fields = lines[0].split()
        # We need to use the separator lengths to figure out the per-column values :-/
        separators = lines[1].split()
        for line in lines[2:]:
            if line == '':
                continue
                
            entry = {}
            start = 0
            for field, separator in zip(fields, separators):                
                value = line[start:start+len(separator)].strip()
                entry[field] = value
                start += len(separator) + 1

            data.append(entry)
        return data
    except subprocess.CalledProcessError:
        return None    

@app.route('/job-stats', methods=['POST'])
def job_stats():
    #print(request.json)    
    if 'ids' not in request.json:
        return 'No job ids specified!', 400
    
    assert 'ids' in request.json
    ids = request.json['ids']

    res = []

    db = get_db()
    cur = db.cursor()
    for job_id in map(int, ids):
        print('job', job_id)
        slurm_data = get_slurm_data(db, job_id)        
        try:
            # XXX need to include node_id as well?
            cur.execute('select app_id, policy, threshold, procs from Jobs where id=? and step_id=0', (job_id,))
            app_name, policy, threshold, procs = next(cur)

            entry = dict(job_id=job_id, app_name=app_name, policy=policy, threshold=threshold, procs=procs)

            cur.execute('select power_signature_id from Applications where job_id=? and step_id=4294967291', (job_id,))
            power_signature_id = next(cur)[0]
            print('power_signature', power_signature_id)
            cur.execute('select DC_power, time, avg_f from Power_signatures where id=?', (power_signature_id,))
            dc_power, time, avg_f = next(cur)
            entry['avg_dc_power'] = dc_power
            entry['time'] = time
            entry['avg_frequency'] = avg_f            
            # Total job energy, same value as reported by eacct, see ear_acct.c
            #entry['energy'] = dc_power * time
            total_job_energy = 0.0
            
            step = 0
            step_data = []
            while True:
                total_step_energy = 0.0
                
                cur.execute('select node_id, signature_id from Applications where job_id=? and step_id=? order by node_id', (job_id, step))
                
                signatures = list(cur)
                if len(signatures) == 0:
                    break
                    
                node_data = []
                for node_id, signature_id in signatures:
                    cur.execute('select DC_power, GBS, TPI, CPI, Gflops, time, instructions, cycles, avg_f, def_f from Signatures where id=?', (signature_id,))
                    dc_power, gbs, tpi, cpi, gflops, time, instructions, cycles, avg_f, def_f = next(cur)
                    d = dict(node=node_id, dc_power=dc_power, gbs=gbs, tpi=tpi, cpi=cpi, gflops=gflops, time=time, instructions=instructions, cycles=cycles, avg_f=avg_f, def_f=def_f)
                    d['energy'] = step_energy = dc_power*time
                    total_step_energy += step_energy
                    node_data.append(d)
                    
                step_data.append(dict(step=step, node_data=node_data, energy=total_step_energy))
                total_job_energy += total_step_energy
                    
                step += 1
                    
            #print(step_data)            
            entry['steps'] = step_data
            entry['energy'] = total_job_energy
            entry['slurm_data'] = slurm_data
            
            res.append(entry)
        except StopIteration:
            print('Unknown Job ID %d' % job_id)
            # Job not found
            pass
            
    #response = make_response(jsonify(res))
    #header = response.headers
    #header['Access-Control-Allow-Origin'] = '*'            
        
    return jsonify(res)





if __name__ == '__main__':
    
    import sys
    
    if len(sys.argv) == 2:
        port = int(sys.argv[1])
    else:
        port = PORT
        
    print('Listening on port %d' % port)
    
    app.debug = True
    app.run(port=port)
    

