#!/usr/bin/env python3
"""Split an unchanged standalone Raincheck build into classic static hosted files."""
from pathlib import Path
import argparse,base64,hashlib,json,re,shutil,sys,tempfile

SCRIPT=re.compile(br'<script\b([^>]*)>(.*?)</script\s*>',re.I|re.S)
BIG=re.compile(br'(?P<quote>["\x27])(?P<data>[A-Za-z0-9+/]{131072,}={0,2})(?P=quote)')
SHELF=b'__raincheckHostedPayloadsV1'
FILE_LIMIT=9*1024*1024
def sha(v):return hashlib.sha256(v).hexdigest()
def pack(source,dest,expect):
    source=source.resolve();dest=dest.resolve()
    data=source.read_bytes()
    if sha(data)!=expect:raise ValueError(f'Frozen source SHA mismatch: {sha(data)}')
    scripts=list(SCRIPT.finditer(data))
    if len(scripts)!=2 or any(m[1].strip() for m in scripts):raise ValueError('Expected two ordered classic inline scripts')
    if SHELF in data:raise ValueError('Reserved hosted shelf already exists')
    first,main=scripts
    runtime=main[2];spans=list(BIG.finditer(runtime))
    if len(spans)<20:raise ValueError('Embedded Raincheck assets did not parse')
    payloads=[];parts=[];pos=0
    replacements={}
    for n,m in enumerate(spans):
        token=m[0];quoted=m['data'];raw=base64.b64decode(quoted,validate=True)
        if not raw.startswith((b'\x1f\x8b',b'RIFF',b'\x89PNG',b'\xff\xd8\xff',b'OggS')):
            raise ValueError(f'Unexpected large asset encoding {n}: {raw[:8]!r}')
        key=b'globalThis.'+SHELF+b'['+str(n).encode()+b']'
        parts.extend((runtime[pos:m.start()],key));pos=m.end()
        replacements[key]=token;payloads.append((quoted,sha(raw)))
    parts.append(runtime[pos:]);hosted_runtime=b''.join(parts)
    reconstruct=re.sub(rb'globalThis\.'+SHELF+rb'\[[0-9]+\]',lambda m:replacements[m[0]],hosted_runtime)
    assert reconstruct==runtime, 'Non-literal runtime bytes changed'
    files={'assets/00-error-handler.js':first[2]+b'\n'}
    packfiles=[]
    current=b'globalThis.'+SHELF+b'=[];\n'
    for n,(asset,_) in enumerate(payloads):
        write=b'globalThis.'+SHELF+b'['+str(n).encode()+b']="'+asset+b'";\n'
        if len(write)>FILE_LIMIT:raise ValueError('A single embedded payload exceeds the safe per-file limit')
        if len(current)+len(write)>FILE_LIMIT:
            key=f'assets/payload-{len(packfiles)+1:02d}.js';files[key]=current;packfiles.append(key);current=b''
        current+=write
    if current:
        key=f'assets/payload-{len(packfiles)+1:02d}.js';files[key]=current;packfiles.append(key)
    files['assets/raincheck-runtime.js']=hosted_runtime
    def tag(p):return b'<script src="./'+p.encode()+b'"></script>'
    index=data[:first.start()]+tag('assets/00-error-handler.js')+data[first.end():main.start()]
    index+=b'\n'.join(map(tag,[*packfiles,'assets/raincheck-runtime.js']))+data[main.end():]
    files['index.html']=index
    assert all(len(v)<FILE_LIMIT for v in files.values())
    assert b'localStorage' in hosted_runtime and b'window.take' in hosted_runtime
    assert b'<script>' not in index
    if dest.exists() and (not dest.is_dir() or any(dest.iterdir())):raise FileExistsError(f'Will not replace non-empty out dir: {dest}')
    dest.parent.mkdir(parents=True,exist_ok=True)
    staging=Path(tempfile.mkdtemp(prefix='.raincheck-static-',dir=dest.parent))
    try:
        for relative,content in files.items():
            p=staging/relative;p.parent.mkdir(exist_ok=True,parents=True);p.write_bytes(content)
        # Decode the written assignment literals and compare their raw payloads with source.
        embedded=[]
        pat=re.compile(rb'globalThis\.'+SHELF+rb'\[([0-9]+)\]="([A-Za-z0-9+/]+={0,2})";')
        for name in packfiles:
            for m in pat.finditer((staging/name).read_bytes()):
                embedded.append((int(m[1]),sha(base64.b64decode(m[2],validate=True))))
        assert embedded==[(i,h) for i,(_,h) in enumerate(payloads)]
        assert sha(source.read_bytes())==expect
        if dest.exists():dest.rmdir()
        staging.replace(dest)
    finally:
        if staging.exists():shutil.rmtree(staging)
    print(json.dumps({'source_sha256':expect,'payloads_identical':len(payloads),'runtime_reconstructed_byte_identically':True,'dest':str(dest),'files':{n:len(v) for n,v in files.items()}},indent=2))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('source',type=Path);a.add_argument('dest',type=Path);a.add_argument('--sha256',required=True);o=a.parse_args();pack(o.source,o.dest,o.sha256)
