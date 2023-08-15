#!/usr/bin/env python
# Be sure to use http://localhost:8080 in the browser (and not 127.0.0.1)!
from flask import Flask, make_response
from requests import get

app = Flask(__name__)
SITE_NAME = 'https://monitor.hpcv-performanc.src.surf-hosted.nl'

@app.route('/')
def index():
    r = make_response(open('index.html','rt').read())
    #r.headers['Access-Control-Allow-Origin'] = '*'
    #r.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS'
    #r.headers['Access-Control-Allow-Headers'] = 'X-Requested-With, content-type, Authorization'
    return r

@app.route('/reframe-api/<path:path>')
def proxy(path):
    r = make_response(get(f'{SITE_NAME}/reframe-api/{path}', verify=False).content)
    r.headers['Content-Type'] = 'application/json'
    return r

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8081)
