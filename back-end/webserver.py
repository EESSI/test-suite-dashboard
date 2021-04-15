#!/usr/bin/env python
import sys, datetime, math, os, re, socket, subprocess
from flask import Flask, request, g, redirect, url_for, abort, render_template, flash, jsonify, make_response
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

@app.route('/job-stats', methods=['POST'])
def job_stats():
    #print(request.json)
    assert 'ids' in request.json
    ids = request.json['ids']

    res = []

    db = get_db()
    cur = db.cursor()
    for job_id in ids:
        print('job', job_id)
        # XXX need to include node_id as well?
        try:
            cur.execute('select app_id, policy, threshold, procs from Jobs where id=? and step_id=0', (job_id,))
            app_name, policy, threshold, procs = next(cur)

            entry = dict(job_id=job_id, app_name=app_name, policy=policy, threshold=threshold, procs=procs)

            cur.execute('select power_signature_id from Applications where job_id=? and step_id=4294967291', (job_id,))
            power_signature_id = next(cur)[0]
            print('power_signature', power_signature_id)

            cur.execute('select DC_power, time, avg_f from Power_signatures where id=?', (power_signature_id,))
            dc_power, time, avg_f = next(cur)
            entry['dc_power'] = dc_power
            entry['time'] = time
            entry['avg_frequency'] = avg_f
            # Total job energy, same value as reported by eacct, see ear_acct.c
            entry['energy'] = dc_power * time
            
            # DC_power | DRAM_power | PCK_power | EDP      | GBS     | TPI     | CPI      | Gflops    | time    | FLOPS1     | FLOPS2   | FLOPS3 | FLOPS4 | FLOPS5    | FLOPS6 | FLOPS7 | FLOPS8 | instructions | cycles      | avg_f   | def_f   | min_GPU_sig_id | max_GPU_sig_id
            #cur.execute('select GBS, TPI, CPI, Gflops, time from Signatures where id=?', (signature_id,))
            #gbs, tpi, cpi, gflops, time = next(cur)
            #entry['gbs'] = gbs
            #entry['tpi'] = tpi
            #entry['cpi'] = cpi
            #entry['gflops'] = gflops
            #entry['time'] = time            

            res.append(entry)
        except StopIteration:
            print('Unknown Job ID %d' % job_id)
            # Job not found
            pass
            
    response = make_response(jsonify(res))
    header = response.headers
    header['Access-Control-Allow-Origin'] = '*'            
        
    return response





if __name__ == '__main__':
    
    import sys
    
    if len(sys.argv) == 2:
        port = int(sys.argv[1])
    else:
        port = PORT
        
    print('Listening on port %d' % port)
    
    app.debug = True
    app.run(port=port)
    

