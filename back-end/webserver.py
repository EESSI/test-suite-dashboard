#!/usr/bin/env python
import sys, datetime, json, math, os, re, socket, subprocess
from urllib.parse import urlparse, urljoin
from flask import Flask, request, g, session, redirect, url_for, abort, render_template, flash, jsonify, make_response
from flask_cors import CORS
from flask_login import LoginManager, current_user, login_user, login_required, logout_user, UserMixin
from flask_session import Session
from jinja2 import evalcontextfilter, Markup, escape
from reframe import API_BASEURL, API_SERVER, API_BASEPATH, query_reframe_parameters, gather_reframe_records, reframe_groups, reframe_tests
import mariadb
import secrets
import altair, pandas
from altair import datum

PORT = int(os.environ.get("PORT", 7777))
hostname = os.environ.get("HOSTNAME", socket.gethostname())

EARDB_USER = os.environ.get("EARDB_USER", "earcmd")
EARDB_PASSWD = os.environ.get("EARDB_PASSWD", "PASSWORD_MISSING")
EARDB_HOST = os.environ.get("EARDB_HOST", "127.0.0.1")
EARDB_PORT = int(os.environ.get("EARDB_PORT", 3306))
EARDB_NAME = os.environ.get("EARDB_NAME", "EAR")

print(f'''EAR DB config:
    - User: {EARDB_USER}
    - Host: {EARDB_HOST}
    - port: {EARDB_PORT}
    - db name: {EARDB_NAME}
    ''')

print(f'Hosting on {hostname}:{PORT}')

if hostname.endswith('.esc.surfsara.nl'):
    SYSTEM = 'esc'
else:
    print("Warning: can't detect system, please specify manually in this script")
    SYSTEM = ''

# DB

def get_db():
    if 'db' not in g:
        print('opening new db connection')

        try:
            g.db = mariadb.connect(
                    user=EARDB_USER,
                    password=EARDB_PASSWD,
                    host=EARDB_HOST,
                    port=EARDB_PORT,
                    database=EARDB_NAME)
        except mariadb.Error as e:
            print(f"Error connecting to MariaDB: {e}")
            sys.exit(1)

    return g.db
    
# SLURM 
    
def get_slurm_data(jobid):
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
    
# For authentication

class User:
    
    def __init__(self, id):
        self.id = id
        
    @property
    def is_authenticated(self):
        return True

    @property
    def is_active(self):
        # Needs to be True for login() to have any effect
        return True

    @property
    def is_anonymous(self):
        return False
        
    def get_id(self):
        return self.id

def is_safe_url(target):
    """Check that target url (to be used for redirect after login) is on
    same host as current host"""
    ref_url = urlparse(request.host_url)
    test_url = urlparse(urljoin(request.host_url, target))
    return test_url.scheme in ('http', 'https') and \
           ref_url.netloc == test_url.netloc

# App

app = Flask(__name__)
CORS(app)
app.config.from_object(__name__)

if not os.path.isfile('secret.key'):
    secret_key = secrets.token_hex()
    open('secret.key', 'wt').write(secret_key)
else:
    secret_key = open('secret.key', 'rt').read()

# Load default config and override config from an environment variable
app.config.update(dict(
    SERVER='%s:%d' % (hostname, PORT),
    SECRET_KEY=secret_key
))
app.config.update(TEMPLATES_AUTO_RELOAD=True)

app.config['SESSION_TYPE'] = 'filesystem'
app.config['SESSION_FILE_DIR'] = '/tmp/reframe-server-cache'
app.config['SESSION_PERMANENT'] = True     # Controls handling of client-side (browser) restarts

Session(app)

@app.teardown_appcontext
def close_db(exception):    
    db = g.pop('db', None)
    if db is not None:
        print('Closing db')
        db.close()
                        
# Login

login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'

# user_loader callback, returns user object corresponding to user_id
@login_manager.user_loader
def load_user(user_id):
    # XXX 
    # XXX return None if id isn't valid
    print('load_user("%s")' % user_id, repr(user_id))
    user = User(user_id)
    #user.is_authenticated = True
    return user

@app.route('/login', methods=['GET', 'POST'])
def login():    
    if request.method == 'POST':
        # XXX actually check user is allowed to log in :)
        user = User('paulm')
        #user.is_authenticated = True
        
        if not login_user(user):
            print('login_user() failed!')
        
        next = request.args.get('next')
        if not is_safe_url(next):
            return abort(400)
            
        return redirect(next or url_for('index'))
        
    next = '/'
        
    for target in request.values.get('next'), request.referrer:
        if not target:
            continue
        if is_safe_url(target):
            next = target
            break
        
    return render_template('login.html', next=next)

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect('/')

# For testing    
@app.route('/protected')
@login_required
def protected():
    return render_template('protected.html')
    

# Main

@app.route('/')
def index():
    return render_template('index.html')
            
@app.route('/roofline-data')
def roofline_data():
    
    db = get_db()
    cur = db.cursor()
    
    # XXX step 0 only
    # Intensity = GFLOP/s / GB/s = FLOP/byte
    # GFLOP/s / DC_power = GFLOP/s / Joule/s = GLOP/s * s/Joule = GLOP/Joule
    cur.execute("""
    select Job_id, count(*), sum(s.Gflops), sum(s.GBS), sum(s.Gflops/s.GBS), sum(s.Gflops/s.DC_power) from Applications a, Signatures s where 
    a.step_id=0 
    and a.Signature_id = s.id
    group by Job_id
    """)
    
    res = []
    for job_id, num_nodes, gflops_sum, gbs_sum, intensity_sum, glops_per_joule_sum in cur:
        if intensity_sum is not None and num_nodes is not None:
            # Some data had either intensity_sum or num_nodes none
            if glops_per_joule_sum is None:
                # Seems DC_power can sometimes be 0, e.g. job 1933, signature 6433
                glops_per_joule_sum = 0
            res.append(dict(
                job_id=job_id, 
                nodes=num_nodes,             
                avg_gbs=gbs_sum/num_nodes, 
                avg_intensity=intensity_sum/num_nodes,
                avg_gflops_per_second=gflops_sum/num_nodes,             
                avg_gflops_per_joule=glops_per_joule_sum/num_nodes
            ))
    
    return jsonify(res)



@app.route('/job-stats', methods=['POST'])
def job_stats():

    db = get_db()
    cur = db.cursor()    
    
    #print(request.json)    
    if 'user' in request.json:
        user_id = request.json['user']
        cur.execute('select distinct id from Jobs where user_id=? order by id', (user_id,))
        ids = [row[0] for row in cur]
    elif 'ids' in request.json:        
        ids = request.json['ids']
    else:
        return 'No job ids or user specified!', 400
        
    include_slurm_data = 'include_slurm_data' in request.json and request.json['include_slurm_data']

    res = []

    for job_id in map(int, ids):
        print('job', job_id)
        
        try:
            # Some job meta-data
            # Step 4294967291 is apparently the "batch" step            
            # XXX need to include node_id as well? Assume there's only a single node for the batch step
            # Julita: the sbatch should be (in general) the accumulated of the job (including all the nodes and all the steps)
            cur.execute('select app_id, policy, threshold from Jobs where id=? and step_id=4294967291', (job_id,))
            app_name, policy, threshold = next(cur)

            entry = dict(job_id=job_id, app_name=app_name, policy=policy, threshold=threshold)

            cur.execute('select node_id, power_signature_id from Applications where job_id=? and step_id=4294967291', (job_id,))
            batch_node_id, power_signature_id = next(cur)
            cur.execute('select DC_power, time, avg_f from Power_signatures where id=?', (power_signature_id,))
            dc_power, time, avg_f = next(cur)
            entry['avg_dc_power'] = dc_power
            entry['time'] = time
            entry['avg_frequency'] = avg_f
            
            cur.execute('select distinct step_id from Applications where job_id=? order by step_id', (job_id,))
            available_steps = [int(row[0]) for row in cur]
            
            # Total job energy, same value as reported by eacct, see ear_acct.c
            total_job_energy = 0.0
            total_job_dc_power = 0.0
            total_job_gflops = 0.0
            total_job_gbs = 0.0
            
            step_data = []
            
            for step_id in available_steps:
                print('Step', step_id)
                
                if step_id == 4294967291:
                    # Batch step, use Power_signatures table
                     
                    cur.execute('select DC_power, DRAM_POWER, PCK_power, time, avg_f, def_f from Power_signatures where id=?', (power_signature_id,))
                    
                    dc_power, dram_power, pck_power, time, avg_f, def_f = next(cur)
                    
                    d = dict(node=batch_node_id, dc_power=dc_power, dram_power=dram_power, pck_power=pck_power, 
                        time=time, avg_f=avg_f, def_f=def_f)
                        
                    d['energy_j'] = total_job_energy = dc_power*time
                    d['energy_kwh'] = total_job_energy_kwh = d['energy_j'] / (3600*1000)                    
                    node_data = [d]
                    
                    d = dict(step='batch', node_data=node_data, energy=total_job_energy)                                
                    step_data.append(d)
                    
                    continue
                    
                # Normal step, use Signatures table

                total_step_energy = 0.0
                total_step_dc_power = 0.0
                total_step_dram_power = 0.0
                total_step_pck_power = 0.0
                total_step_gpu_power = 0.0
                total_step_gflops = 0.0
                total_step_gbs = 0.0
                total_step_cpi = 0.0
                
                cur.execute('select node_id, signature_id from Applications where job_id=? and step_id=? order by node_id', (job_id, step_id))
                
                # Signature_id can be NULL                
                signatures = list(cur)
                if len(signatures) == 0:
                    continue                       
                    
                node_data = []
                for node_id, signature_id in signatures:
                    
                    if signature_id is None:
                        continue
                    
                    #print(job_id, node_id, signature_id)
                    
                    # DC_power is total rack power, other power values are subset of that
                    cur.execute('select DC_power, DRAM_POWER, PCK_power, GBS, TPI, CPI, Gflops, time, instructions, cycles, avg_f, def_f, min_GPU_sig_id, max_GPU_sig_id from Signatures where id=?', 
                        (signature_id,))
                    
                    dc_power, dram_power, pck_power, gbs, tpi, cpi, gflops, time, instructions, cycles, avg_f, def_f, min_GPU_sig_id, max_GPU_sig_id = next(cur)
                    
                    d = dict(node=node_id, dc_power=dc_power, dram_power=dram_power, pck_power=pck_power, 
                        gbs=gbs, tpi=tpi, cpi=cpi, gflops=gflops, time=time, 
                        instructions=instructions, cycles=cycles, avg_f=avg_f, def_f=def_f)
                        
                    d['energy_j'] = step_energy = dc_power*time
                    d['energy_kwh'] = d['energy_j'] / (3600*1000)
                    d['gflops_per_watt'] = d['gflops'] / d['dc_power']            
                    
                    # Process GPU data if available
                    if min_GPU_sig_id is not None:                        
                        # Don't have GPU IDs, but lets return them in consistent order                        
                        cur.execute('select id, GPU_power, GPU_freq, GPU_mem_freq, GPU_util, GPU_mem_util from GPU_signatures where id>=? and id<=? order by id', 
                            (min_GPU_sig_id, max_GPU_sig_id))
                            
                        total_gpu_energy = 0.0
                        total_gpu_power = 0.0
                            
                        # XXX GPU FLOPS are not available. Seems GPU energy consumption *is* added,
                        # but since FLOPS are not the avg FLOPS/watt becomes lower.
                        gpu_data = []
                        for id, GPU_power, GPU_freq, GPU_mem_freq, GPU_util, GPU_mem_util in cur:
                            total_gpu_energy += GPU_power * time
                            total_gpu_power += GPU_power
                            # _util is %?
                            # _power 
                            g = dict(id=id, gpu_power=GPU_power, gpu_freq=GPU_freq, gpu_mem_freq=GPU_mem_freq, gpu_util=GPU_util, gpu_mem_util=GPU_mem_util)
                            gpu_data.append(g)
                            
                        d['gpu_data'] = gpu_data
                        d['total_gpu_energy'] = total_gpu_energy
                        d['avg_gpu_power'] = total_gpu_power / len(gpu_data)
                        
                        total_step_gpu_power += total_gpu_power
                    
                    node_data.append(d)
                                        
                    total_step_energy += step_energy
                    total_step_dc_power += dc_power
                    total_step_dram_power += dram_power
                    total_step_pck_power += pck_power                    
                    total_step_gflops += gflops
                    total_step_gbs += gbs
                    total_step_cpi += cpi

                num_nodes = len(node_data)
                
                d = dict(step=str(step_id), node_data=node_data, total_energy_j=total_step_energy)              
                if num_nodes > 0:
                    # Matches corresponding columns in eacct output for each non-batch step                
                    d['avg_gflops_per_watt'] = total_step_gflops / total_step_dc_power
                    d['avg_gbs_per_node'] = total_step_gbs / num_nodes
                    d['avg_cpi_per_node'] = total_step_cpi / num_nodes
                    d['avg_dc_power_per_node'] = avg_dc_power_per_node = total_step_dc_power / num_nodes
                    d['avg_dram_power_per_node'] = avg_dram_power_per_node = total_step_dram_power / num_nodes
                    d['avg_pck_power_per_node'] = avg_pck_power_per_node = total_step_pck_power / num_nodes
                    d['avg_gpu_power_per_node'] = avg_gpu_power_per_node = total_step_gpu_power / num_nodes
                    # Assume DC power is total used by a node
                    d['avg_other_power_per_node'] = avg_dc_power_per_node - avg_dram_power_per_node - avg_pck_power_per_node - avg_gpu_power_per_node
                    
                d['total_step_energy_j'] = total_step_energy
                d['total_step_energy_kwh'] = total_step_energy / (3600*1000)
                d['total_step_dc_power'] = total_step_dc_power
                d['total_step_dram_power'] = total_step_dram_power
                d['total_step_pck_power'] = total_step_pck_power
                d['total_step_gpu_power'] = total_step_gpu_power
                d['total_step_other_power'] = total_step_dc_power - total_step_dram_power - total_step_pck_power - total_step_gpu_power
                d['total_step_glops'] = total_step_gflops
                d['total_step_gbs'] = total_step_gbs
                d['total_step_cpi'] = total_step_cpi
                    
                step_data.append(d)
                
                total_job_energy += total_step_energy
                    
            entry['steps'] = step_data            
            entry['total_job_energy_j'] = total_job_energy
            entry['total_job_energy_kwh'] = total_job_energy_kwh
            
            # Compute energy usage equivalents                    
            
            # Number of households (with average Dutch household in a year)
            house_hold_equivalent = total_job_energy_kwh / 2730
            # Distance (km) driveable by average electric car on the Dutch roads
            electric_car_equivalent = 100 * total_job_energy_kwh / 20.2
            # Surface area (m2) of solar panels needed to produce same energy in a year in NL
            solar_panel_equivalent = total_job_energy_kwh / 316.8 * 1.868352
            
            entry['consumption_equivalents'] = [
                dict(type='House holds', value=house_hold_equivalent, tooltip='Equivalent number of Dutch households with average electricity consumption in a year',
                    source='<a href="https://www.nibud.nl/consumenten/energie-en-water/">Energie en water</a>, Nibud, 2020', icon='/static/household.svg'),
                dict(type='Electric car distance', value=electric_car_equivalent, unit='km', tooltip='Distance driveable by an average Dutch electric passenger car', 
                    source='"Real-world fuel consumption of passenger cars and light commercial vehicles (TNO 2020 R11664)", TNO Traffic &amp; Transport, October 2020', icon='/static/electric-car.svg'),
                dict(type='Solar panel area', value=solar_panel_equivalent, unit='m^2', tooltip='Surface area of solar panels needed to produce the same amount of energy in a year in The Netherlands', 
                    source='<a href="https://www.essent.nl/content/particulier/energie-besparen/zonnepanelen/vergelijken.html">Zonnepanelen vergelijken</a>, medium panel of 360Wp, size 1.776x1.052m, efficiency 0.88',
                    icon='/static/solar-panel.svg')
            ]
            
            # SLURM data
            
            slurm_data = None
            if include_slurm_data:
                slurm_data = get_slurm_data(job_id)        
            
            entry['slurm_data'] = slurm_data
            
            res.append(entry)
            
        except StopIteration:
            print('Unknown Job ID %d' % job_id)
            # Job not found
            pass
            
    return jsonify(res)

        
@app.route('/reframe-data', methods=['POST'])
def reframe_data():

    R = request.json
    res = {}

    try:
        url = API_BASEURL + '/tests'

        if 'group' not in R:            
            rr = query_reframe_api(url)
            # key, not name
            groups = {e['key']: e['doc_count'] for e in rr['tests']['tests']}
            return jsonify({'success': True, 'result': groups, 'reframe_api_url': url})

        assert 'group' in R
        group = R['group']
        url += '/'+group

        if 'test' not in R:
            rr = query_reframe_api(url)
            tests = {e['key']: e['doc_count'] for e in rr['tests']['tests']}
            return jsonify({'success': True, 'result': tests, 'reframe_api_url': url})

        assert 'test' in R
        test = R['test']
        url += '/'+test

        if 'system' not in R:
            rr = query_reframe_api(url)
            systems = {e['key']: e['doc_count'] for e in rr['tests']['tests']}
            return jsonify({'success': True, 'result': systems, 'reframe_api_url': url})

        assert 'system' in R
        system = R['system']
        url += '/'+system

        if 'environment' not in R:
            rr = query_reframe_api(url)
            environments = {e['key']: e['doc_count'] for e in rr['tests']['tests']}
            return jsonify({'success': True, 'result': environments, 'reframe_api_url': url})

        assert 'environment' in R
        environment = R['environment']
        url += '/'+environment

        if 'variable' not in R:
            rr = query_reframe_api(url)
            variables = {e['key']: e['doc_count'] for e in rr['tests']['tests']}
            return jsonify({'success': True, 'result': variables, 'reframe_api_url': url})

        assert 'variable' in R
        variable = R['variable']
        url += '/'+variable

        # Main results fully specified at this point, but what type of result is requested?

        mode = 'plot'
        if 'mode' in R:
            mode = R['mode']

        if mode == 'plot':

            timeseries_data = query_reframe_api(url+'/_timeseries')
            params_data = query_reframe_api(url+'/_params')['params']

            """
            params_data = 
            {
                "tp_constraint": [
                      {
                        "doc_count": 10,
                        "key": "inter-node"
                      },
                      {
                        "doc_count": 10,
                        "key": "intra-node"
                      }
                ],
                "tp_launcher": [
                      {
                        "doc_count": 10,
                        "key": "mpirun"
                      },
                      {
                        "doc_count": 10,
                        "key": "srun"
                      }
                ],
                "tp_messagesize": [
                      {
                        "doc_count": 20,
                        "key": 0
                      }
                ], 
                ...
            }
            """                    

            unused_params = set(params_data.keys())

            shape_parameter = ''
            if 'shape_by' in R:
                shape_parameter = R['shape_by']
                assert shape_parameter in params_data
                unused_params.remove(shape_parameter)

            color_parameter = ''
            if 'color_by' in R:
                color_parameter = R['color_by']
                assert color_parameter in params_data
                unused_params.remove(color_parameter)

            size_parameter = ''
            if 'size_by' in R:
                size_parameter = R['size_by']
                assert size_parameter in params_data
                unused_params.remove(size_parameter)

            # Here we go, set up the Vega spec
            title = ['%s / %s / %s / %s / %s' % (group, test, system, environment, variable)]
            if len(unused_params) > 0:
                s = ', '.join(sorted(unused_params))
                title.append('(unused params: %s)' % s)

            spec = {
                '$schema': 'https://vega.github.io/schema/vega/v5.json',                
                'width': 800,
                'height': 500,
                'padding': 5,
                'title': {
                    'text': title
                }
            }

            data_spec = [
                {
                    'name': 'table',
                    'format': {
                        'type': 'json',                    
                        'parse':{'@timestamp': 'date'}
                    },
                    'transform' : [
                        {'type': 'collect', 'sort': {'field': '@timestamp'}}
                    ],
                    'values': timeseries_data['timeseries']       
                }
            ]

            if 'ylogscale' in R and R['ylogscale']:
                ytype = 'log'
                yzero = False
            else:
                ytype = 'linear'
                yzero = True

            scales_spec = [
                {
                  'name': 'x',
                  'type': 'time',
                  'range': 'width',
                  'domain': {'data': 'table', 'field': '@timestamp'}
                },
                {
                  'name': 'y',
                  'type': ytype,
                  'zero': yzero,
                  'range': 'height',
                  'nice': True,                  
                  'domain': {'data': 'table', 'field': 'pv_value'}
                }
            ]

            value_name = timeseries_data['timeseries'][0]['pv_name']
            value_unit = timeseries_data['timeseries'][0]['pv_unit']

            axes_spec = [
                {
                    'orient': 'bottom', 
                    'scale': 'x',
                    'format': '%d/%m/%y'
                },
                {
                    'orient': 'left', 
                    'scale': 'y',
                    'title': '%s (%s)' % (value_name, value_unit)
                }
            ]

            # Marks and legends depend on the values plotted

            legends_spec = []
            marks_spec = []

            if shape_parameter == '' and color_parameter == '' and size_parameter == '':
                # Simple single line plot, no legends

                marks_spec = [
                    {
                      'type': 'line',
                      'from': {'data': 'table'},
                      'encode': {                            
                            'enter': {
                                'x': {'scale': 'x', 'field': '@timestamp'},
                                'y': {'scale': 'y', 'field': 'pv_value'},
                                'strokeWidth': {'value': 2}
                            },
                        }
                    }          
                ]

            else:

                group_by = []
                submarks_spec = []

                line_enter_spec = {
                    'x': {'scale': 'x', 'field': '@timestamp'},
                    'y': {'scale': 'y', 'field': 'pv_value'},                    
                    'strokeWidth': {'value': 2}       
                }

                line_update_spec = {}

                if color_parameter != '':
                    line_enter_spec['stroke'] = {'scale': 'color', 'field': color_parameter}
                    line_update_spec['stroke'] = {'scale': 'color', 'field': color_parameter}

                submarks_spec.append({
                    'type': 'line',
                    'from': {'data': 'grouped_series'},
                    'encode': {                    
                        'enter': line_enter_spec,
                        'update': line_update_spec,
                        'hover': {
                            'stroke': {'value': 'rgb(255,0,255)'}                                
                        }
                    }
                })

                if shape_parameter != '':                

                    legends_spec.append({
                        # shape value
                        'shape': 'shape',
                        'symbolType': 'circle',
                        'title': shape_parameter
                    })

                    scales_spec.append({
                        'name': 'shape',
                        'type': 'ordinal',
                        'domain': {'data': 'table', 'field': shape_parameter}, 
                        'range': 'symbol'
                    })   

                    group_by.append(shape_parameter)     

                    enter_spec = {
                        'x': {'scale': 'x', 'field': '@timestamp'},
                        'y': {'scale': 'y', 'field': 'pv_value'},                                                
                        'shape': {'scale': 'shape', 'field': shape_parameter},
                        'tooltip': {'signal': 'datum.url'}
                    }

                    update_spec = {}
                    hover_spec = {}

                    if color_parameter != '':
                        enter_spec['stroke'] = {'scale': 'color', 'field': color_parameter}
                        enter_spec['fill'] = {'scale': 'color', 'field': color_parameter}

                        update_spec['stroke'] = {'scale': 'color', 'field': color_parameter}
                        update_spec['fill'] = {'scale': 'color', 'field': color_parameter}

                        hover_spec['stroke'] = {'value': 'rgb(255,0,255)'}
                        hover_spec['fill'] = {'value': 'rgb(255,0,255)'}

                    if size_parameter != '':
                        enter_spec['size'] = {'scale': 'size', 'field': size_parameter}

                    submarks_spec.append({
                        'type': 'symbol',                    
                        'from': {'data': 'grouped_series'},
                        'encode': {                            
                            'enter': enter_spec,
                            'update': update_spec,
                            'hover': hover_spec
                        }
                    })


                if color_parameter != '':

                    legends_spec.append({
                        # stroke (line) color
                        'stroke': 'color',  
                        'symbolType': 'stroke',                    
                        'title': color_parameter
                    }) 

                    scales_spec.append({
                        'name': 'color',
                        'type': 'ordinal',          
                        'domain': {'data': 'table', 'field': color_parameter, 'sort': True},
                        'range': 'category'                    
                    })             

                    group_by.append(color_parameter)       


                if size_parameter != '':

                    legends_spec.append({                        
                        'size': 'size',  
                        'symbolType': 'circle',                    
                        'title': size_parameter
                    })                     
                    
                    size_domain = sorted(set([v[size_parameter] for v in timeseries_data['timeseries']]))
                    assert len(size_domain) > 1
                    min_size = 20
                    max_size = 150
                    size_step = (max_size - min_size) / (len(size_domain)-1)
                    size_range = [min_size+i*size_step for i in range(len(size_domain))]

                    scales_spec.append({
                        'name': 'size',
                        'type': 'ordinal',          
                        'domain': {'data': 'table', 'field': size_parameter},
                        'range': size_range
                    })             


                marks_spec = [
                    { 
                        'type': 'group',
                        'from': {
                            'facet': {
                                'name': 'grouped_series',
                                'data': 'table',
                                'groupby': group_by
                            }
                        },
                        'marks': submarks_spec
                    }
                ]           

            spec['data'] = data_spec
            spec['scales'] = scales_spec
            spec['axes'] = axes_spec            
            spec['marks'] = marks_spec            
            spec['legends'] = legends_spec

            return jsonify(spec)

        elif mode == 'timeseries':

            """
            {
              "enviornment": "eb-intelcuda",
              "filter": {},
              "name": "OSU",
              "perfvar": "latency",
              "subname": "MPIPt2ptLatencyGPU2GPU",
              "system": "cartesius:gpu",
              "timeseries": [
                {
                  "@timestamp": "2021-09-24T11:15:38+02:00",
                  "_id": "0ff7e1e2-2273-4055-8a2b-13a33119cd12",
                  "pv_name": "latency",
                  "pv_reference": 0.77,
                  "pv_thres_lower": null,
                  "pv_thres_upper": null,
                  "pv_unit": "us",
                  "pv_value": 1.68,
                  "tp_constraint": "inter-node",
                  "tp_launcher": "mpirun",
                  "tp_messagesize": 0,
                  "url": "/reframe_api/tests/all/0ff7e1e2-2273-4055-8a2b-13a33119cd12"
                },
                {
            """

            timeseries_data = query_reframe_api(url+'/_timeseries')            
            return jsonify({'success': True, 'result': timeseries_data, 'reframe_api_url': url+'/_timeseries'})

        elif mode == 'params':

            rr = query_reframe_api(url+'/_params')            
            return jsonify({'success': True, 'result': rr['params'], 'reframe_api_url': url+'/_params'})

        elif mode == 'stats':

            rr = query_reframe_api(url+'/_stats')            
            return jsonify({'success': True, 'result': rr['stats'], 'reframe_api_url': url+'/_stats'})

        

    except ReframeAPIError as e:
        return jsonify({'success': False, 'reason': e.msg})

    except Exception as e:
        import traceback
        return jsonify({'success': False, 'reason': 'Exception: %s' % traceback.format_exc()})

    return jsonify(res)


@app.route('/reframe-groups')
def list_reframe_groups():
    groups = sorted(reframe_groups(), key=lambda e: e['key'])
    return jsonify(groups)
    

@app.route('/reframe-tests/<group>')
def list_reframe_tests(group):
    tests = sorted(reframe_tests(group), key=lambda e: e['key'])
    return jsonify(tests)


@app.route('/reframe-parameters/<group>/<test>')
def reframe_parameters(group, test):
    
    parameters = query_reframe_parameters(group, test)
    
    return jsonify(parameters)
    

reframe_records_key = None
reframe_records = []

# XXX this currently caches too aggresively, need to remove cached files when restarting
@app.route('/reframe-records/<group>/<test>')
def reframe_records(group, test): 
    
    global reframe_records_key, reframe_records
    
    # XXX hack caching for now, as session-based caching doesn't seem to work with vue frontend
    """
    # Caches a single set of records
    if 'reframe_records_key' not in session or session['reframe_records_key'] != (group, test):   
        records, systems, environments, variables = gather_reframe_records(group, test)
        records = session['reframe_records'] = {
            'records': records,
            'systems': systems,
            'environments': environments,
            'variables': variables
        }
        session['reframe_records_key'] = (group, test)
    else:
        # Serve from cache
        print('Serving reframe records from cache (key=%s, %s)' % (group, test))
        records = session['reframe_records']
    """
    
    # Caches a single set of records
    if reframe_records_key != (group, test):   
        records, systems, environments, variables, parameters = gather_reframe_records(group, test)
        records = reframe_records = {
            'api_server': API_SERVER,
            'api_basepath': API_BASEPATH,
            'records': records,
            'systems': systems,
            'environments': environments,
            'variables': variables,
            'parameters': parameters
        }
        reframe_records_key = (group, test)
    else:
        # Serve from cache
        print('Serving reframe records from cache (key=%s, %s)' % (group, test))
        records = reframe_records

    response = make_response(jsonify(records))
    response.headers.add("Access-Control-Allow-Origin", "*")    

    return response
    
@app.route('/plot/<group>/<test>/<system>/<environment>/<variable>')
def plot(group, test, system=None, environment=None, variable=None):
    
    #source = 'http://localhost:7777/reframe-records/%s/%s' % (group, test)
    source = altair.InlineData(values={})
    
    x = request.args.get('x', 'time')
    color = request.args.get('color', None)
    shape = request.args.get('shape', None)
    
    print('color', color)
    
    if x == 'time':
        x_axis = altair.X('@timestamp:T', title='Time')
    elif x == '__system':
        x_axis = altair.X('__system:O', title='System', axis=altair.Axis(labelAngle=-45))
    elif x == '__environment':
        x_axis = altair.X('__environment:O', title='Environment', axis=altair.Axis(labelAngle=-45))
    else:
        # Assume parameter name
        x_axis = altair.X('%s:O' % x, title=x, axis=altair.Axis(labelAngle=-45))
        
    # XXX title based on 
    #if variable is not None and variable != '*':
    y_axis = altair.Y('pv_value:Q', title='Value')
    
    encoding = dict(x=x_axis, y=y_axis)
    
    # https://stackoverflow.com/a/59653492/9296788
    # Altair's API does not currently support any sentinel to represent an empty encoding.
    if color is not None:
        encoding['color'] = color + ':N'
    if shape is not None:
        # Use custom scale range, as otherwise we always get circles and squares, which
        # look too much alike
        encoding['shape'] = altair.Shape(shape + ':N', scale=altair.Scale(range=["circle", "triangle", "cross", "diamond", "square"]))
        
    print('encoding', encoding)
    
    chart = altair.Chart(source) \
        .mark_point(size=80, filled=True, opacity=1) \
        .encode(**encoding)
        
    #.encode(altair.X('@timestamp:T', title='Time'), altair.Y('pv_value:Q', title='Value'))        
        
    if system is not None and system != '*':
        chart = chart.transform_filter(datum.__system == system)        
    if environment is not None and environment != '*':
        chart = chart.transform_filter(datum.__environment == environment)        
    if variable is not None and variable != '*':
        chart = chart.transform_filter(datum.__variable == variable)     

    spec = chart.to_dict()
    
    # Hack in the force transform, as Altair and Vega-lite don't support it, but
    # the generated Vega spec does
    
    spec['transform'].append(
        {
          "type": "force",
          "iterations": 100,
          "static": True,
          "forces": [
            {"force": "collide", "iterations": 20, "radius": 8},
            {"force": "x", "x": "xfocus", "strength": 0.3}
          ]
        })
        
    response = make_response(jsonify(spec))
    response.headers.add("Access-Control-Allow-Origin", "*")
        
    return response



if __name__ == '__main__':
    
    import sys
    
    if len(sys.argv) == 2:
        port = int(sys.argv[1])
    else:
        port = PORT
        
    print('Listening on port %d' % port)
    
    app.debug = True
    app.run(port=port,host=hostname)
    

