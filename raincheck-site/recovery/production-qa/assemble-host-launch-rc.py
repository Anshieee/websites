from pathlib import Path
import importlib.util
import hashlib
import json
import shutil

qa=Path(__file__).resolve().parent
orig=qa/'night-mart-site-dist'
src=qa/'host-boot-check'
out=qa/'host-launch-rc'
shutil.copytree(src,out)
spec=importlib.util.spec_from_file_location('raincheck_front_ui',qa.parent/'production'/'raincheck_front_ui.py')
ui=importlib.util.module_from_spec(spec)
spec.loader.exec_module(ui)
idx=out/'index.html'
s=ui.apply(idx.read_text(encoding='utf-8'))
def once(text,a,b):
    if text.count(a)!=1:
        raise ValueError('Unexpected candidate anchor '+a)
    return text.replace(a,b,1)
versions={
 '00-error-handler.js':'raincheck-error-r3.js',
 'raincheck-bootstrap.js':'raincheck-bootstrap-r3.js',
 'raincheck-bootstrap.css':'raincheck-bootstrap-r3.css',
 'raincheck-runtime.js':'raincheck-runtime-r3.js',
}
for filename in ('00-error-handler.js','raincheck-bootstrap.js','raincheck-bootstrap.css'):
    s=once(s,'./assets/'+filename,'./assets/'+versions[filename])
assets=out/'assets'
for old,new in versions.items():
    (assets/old).rename(assets/new)
for f in ('raincheck-bootstrap.css','raincheck-bootstrap.js'):
    x=(qa/f).read_text(encoding='utf-8')
    if f.endswith('.js'):
        x=once(x,"load('raincheck-runtime.js')","load('raincheck-runtime-r3.js')")
    (assets/versions[f]).write_text(x,encoding='utf-8')
idx.write_text(s,encoding='utf-8')
for a in sorted(assets.glob('payload-*.js')):
    assert a.read_bytes()==(orig/'assets'/a.name).read_bytes()
files={str(p.relative_to(out)):{'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in sorted(out.rglob('*')) if p.is_file()}
(qa/'host-launch-rc-manifest.json').write_text(json.dumps(files,indent=2)+'\n')
print('Created',out.name,'with',len(files),'deployable files. Index SHA-256',files['index.html']['sha256'])

