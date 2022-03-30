import requests
import os

class ReframeAPIError(Exception):
    pass
    

"""
https://reframe.irodspoc-sara.surf-hosted.nl:5443/reframe_api/tests/${GROUP}/${NAME}/${SYSTEM}/${ENVIRONMENT}${PERFVAR}

group
test
system
environment
variable
return: parameters, timeseries, 
"""    

API_SERVER = os.environ.get('REFRAME_API_SERVER', 'http://reframeapi:5050')
API_BASEPATH = os.environ.get('REFRAME_API_BASEPATH', '/reframe_api2')
API_BASEURL = API_SERVER + API_BASEPATH

def query_reframe_api(url):
    # RUN apt-get update && apt-get install --yes ca-certificates
    # ENV REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt
    # https://git.ia.surfsara.nl/visalisation/ear-visualization/-/issues/57
    r = requests.get(url, verify=False)
    if r.status_code != 200:
        raise ReframeAPIError('Request to Reframe API (%s) failed with code %d' % (url, r.status_code))
    return r.json()
    
def query_reframe_parameters(q_group, q_test):
    
    TEST_BASEURL = API_BASEURL + '/tests/' + q_group + '/' + q_test

    parameters = { k: [e['key'] for e in l] for (k,l) in query_reframe_api(TEST_BASEURL+'/_params')['params'].items()}
    
    return parameters
    
# xxx return number of tests/records as well
def reframe_groups():
    
    TEST_BASEURL = API_BASEURL + '/tests'
    
    rr = query_reframe_api(TEST_BASEURL)
    groups = [{'key': e['key'], 'count': e['doc_count']} for e in rr['tests']['tests']]
    
    return groups

def reframe_tests(q_group):
    
    TEST_BASEURL = API_BASEURL + '/tests/' + q_group
    
    rr = query_reframe_api(TEST_BASEURL)
    tests = [{'key': e['key'], 'count': e['doc_count']} for e in rr['tests']['tests']]
    
    return tests
    
    
def gather_reframe_records(q_group, q_test, q_system=None, q_environment=None, q_variable=None, q_parameters=None):
    """
    Return reframe records for a specific test, matching the specified restrictions.
    
    For q_system, q_environment, q_variable:
    - When None will return all records
    - When set to a string, returns only data matching that value
    - When set to a list of strings, returns only data matching one of the values
    
    For q_parameters:
    - When None include records for all parameters
    - When set to a dict only include records for those specific values. Per parameter
      the value in the dict can be a single value, or a list of values
    """    
    
    assert isinstance(q_group, str)
    assert isinstance(q_test, str)
    assert q_parameters is None or isinstance(q_parameters, dict)
    
    records = []
    
    TEST_BASEURL = API_BASEURL + '/tests/' + q_group + '/' + q_test
    
    if q_system is None:
        # Query available systems
        rr = query_reframe_api(TEST_BASEURL)
        systems = [e['key'] for e in rr['tests']['tests']]
    elif isinstance(q_system, str):
        systems = [q_system]
    else:
        assert isinstance(system, list)
        systems = q_system
        
    #print('systems', systems)
    
    occurring_environments = set()
    occurring_variables = set()

    occurring_parameter_values = {}
    for pname in query_reframe_parameters(q_group, q_test):
        occurring_parameter_values[pname] = set()
        
    for system in systems:
        
        #print('SYSTEM', system)
        
        URL = TEST_BASEURL+'/'+system
        
        if q_environment is None:
            # Query available environments
            rr = query_reframe_api(URL)
            environments = [e['key'] for e in rr['tests']['tests']]
        elif isinstance(q_environment, str):
            environments = [q_environment]
        else:
            assert isinstance(environment, list)
            environments = q_environment
            
        #print('environments', environments)
        
        occurring_environments.update(environments)
        
        for environment in environments:
            
            #print('ENVIRONMENT', environment)
            
            URL = TEST_BASEURL+'/'+system+'/'+environment
            
            if q_variable is None:
                # Query available variables
                rr = query_reframe_api(URL)
                variables = [e['key'] for e in rr['tests']['tests']]
            elif isinstance(q_variable, str):
                variables = [q_variable]
            else:
                assert isinstance(variable, list)
                variables = q_variable            

            #print('variables', variables)
            
            occurring_variables.update(variables)
            
            for variable in variables:
                
                #print('VARIABLE', variable)
                
                URL = TEST_BASEURL+'/'+system+'/'+environment+'/'+variable
                
                timeseries_data = query_reframe_api(URL+'/_timeseries')
                
                for record in timeseries_data['timeseries']:
                    
                    include = True
                    
                    if q_parameters is not None:
                        for pname, q_value in q_parameters.items():
                            recvalue = record[pname]
                            if (isinstance(q_value, list) and recvalue not in q_value) or \
                                recvalue != q_value:
                                    include = False
                                    break
                    
                    if include:
                        record['__system'] = system
                        record['__environment'] = environment
                        record['__variable'] = variable

                        for pname in occurring_parameter_values:
                            occurring_parameter_values[pname].add(record[pname])

                        records.append(record)

    occurring_parameter_values = [{'key':k, 'values':sorted(v)} for (k,v) in occurring_parameter_values.items()]
    occurring_parameter_values.sort(key=lambda e: e['key'])
                
    return records, sorted(systems), sorted(occurring_environments), sorted(occurring_variables), occurring_parameter_values
    

if __name__ == '__main__':
    
    #rr = gather_reframe_records('OSU', 'MPIInit')
    rr = gather_reframe_records('OSU', 'MPIInit')
    #rr = gather_reframe_records('OSU', 'MPIInit', q_environment='eb-intel-mpi')
    #rr = gather_reframe_records('OSU', 'MPIInit', q_environment='eb-intel-mpi', q_parameters={'tp_NNodes':64})
    print(rr)
    print(len(rr[1]), 'records')
    
    import json
    json.dump(rr[0], open('params.json', 'wt'))
    json.dump(rr[1], open('records.json', 'wt'))
    
