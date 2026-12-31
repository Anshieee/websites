#!/usr/bin/env python3
"""Deterministic second-stage pack: add early loading UI to an existing hosted Raincheck dist."""
from pathlib import Path
import argparse, hashlib, json, re, shutil, tempfile

SCRIPT = re.compile(br'<script src="\./(?P<path>assets/(?:payload-[0-9]+|raincheck-runtime)\.js)"></script>')
PAYLOAD_INDEX = re.compile(br'^globalThis\.__raincheckHostedPayloadsV1\[(?P<index>[0-9]+)\]="', re.M)
BOOT_CSS = b'<link rel="stylesheet" href="./assets/raincheck-bootstrap.css">'
BOOT_MARKUP = """<section id="raincheckBoot" aria-labelledby="raincheckBootTitle">
<div id="raincheckBootPanel">
<h1 id="raincheckBootTitle">After <em>Hours</em></h1>
<div id="raincheckBootTrack" aria-hidden="true"></div>
<div role="status" aria-live="polite" aria-atomic="true">
<p id="raincheckBootStatus">Getting Raincheck ready</p>
<p id="raincheckBootDetail">Loading the game files.</p>
</div>
<p id="raincheckBootSlow">This is taking longer than usual. You can retry.</p>
<button type="button" id="raincheckBootRetry" hidden>Retry loading</button>
<a id="raincheckBootReload" href="">Reload page</a>
<noscript><p>Enable JavaScript to run Raincheck.</p></noscript>
</div>
</section>""".encode()

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def inject(src,dest):
    src,dest=src.resolve(),dest.resolve()
    if src==dest or src in dest.parents or dest in src.parents:
        raise ValueError('Choose a staging destination separate from the original dist.')
    if dest.exists():
        raise FileExistsError(f'Will not overwrite an existing output: {dest}')
    original=(src/'index.html').read_bytes()
    if b'id="raincheckBoot"' in original:
        raise ValueError('Dist already has the hosted boot overlay.')
    matches=list(SCRIPT.finditer(original))
    names=[m['path'].decode() for m in matches]
    packs=names[:-1]
    if not packs or names[-1]!='assets/raincheck-runtime.js' or packs!=[
        f'assets/payload-{i+1:02d}.js' for i in range(len(packs))
    ]:
        raise ValueError('Hosted input script order changed.')
    before=original[:matches[0].start()]
    if before.count(b'<script src="./assets/00-error-handler.js"></script>')!=1:
        raise ValueError('Hosted error script anchor missing.')
    body=re.search(br'<body\b[^>]*>',before,re.I)
    titles=list(re.finditer(br'</title>',before,re.I))
    if not body or len(titles)!=1:
        raise ValueError('Hosted splash insertion point is ambiguous.')
    if not re.sub(SCRIPT,b'',original[matches[0].start():matches[-1].end()]).strip()==b'':
        raise ValueError('Unexpected content inside hosted script group.')
    indexes=[]
    for name in packs:
        indexes.extend(int(m['index']) for m in PAYLOAD_INDEX.finditer((src/name).read_bytes()))
    if not indexes or indexes!=list(range(len(indexes))):
        raise ValueError('Hosted payload shelf is not contiguous or in execution order.')
    tag=('<script src="./assets/raincheck-bootstrap.js" defer '
         f'data-pack-count="{len(packs)}" data-asset-count="{len(indexes)}"></script>').encode()
    title_end=titles[0].end()
    if title_end>body.end():
        raise ValueError('No hosted document title precedes body.')
    index=(before[:title_end]+b'\n'+BOOT_CSS+before[title_end:body.end()]+
           b'\n'+BOOT_MARKUP+before[body.end():]+tag+original[matches[-1].end():])
    assert b'<script>' not in index and b'<script src="./assets/raincheck-runtime.js">' not in index
    dest.parent.mkdir(parents=True,exist_ok=True)
    stage=Path(tempfile.mkdtemp(prefix='.raincheck-boot-',dir=dest.parent))
    try:
        for p in src.rglob('*'):
            relative=p.relative_to(src)
            if p.is_symlink():raise ValueError(f'Symlink in hosted dist: {relative}')
            if not p.is_file() or relative.as_posix()=='index.html':continue
            out=stage/relative;out.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(p,out)
            assert digest(p)==digest(out)
        for suffix in ('css','js'):
            filename=f'raincheck-bootstrap.{suffix}'
            out=stage/'assets'/filename
            if out.exists():raise ValueError(f'Hosted dist already owns {filename}')
            shutil.copyfile(Path(__file__).resolve().with_name(filename),out)
        (stage/'index.html').write_bytes(index)
        stage.replace(dest)
    finally:
        if stage.exists():shutil.rmtree(stage)
    hashes={p.relative_to(dest).as_posix():digest(p) for p in sorted(dest.rglob('*')) if p.is_file()}
    return {'payload_files':len(packs),'assets':len(indexes),'files_sha256':hashes}

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('src',type=Path);parser.add_argument('dest',type=Path)
    o=parser.parse_args()
    print(json.dumps(inject(o.src,o.dest),indent=2,sort_keys=True))

