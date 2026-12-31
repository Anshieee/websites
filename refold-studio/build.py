"""Build the portable offline app with all JS, CSS and shaders embedded."""
import os
from pathlib import Path
import shutil
import subprocess

root = Path(__file__).resolve().parent
src = root / 'src'
local = root / 'node_modules' / '.bin' / 'esbuild'
bundler = os.environ.get('ESBUILD') or (str(local) if local.exists() else shutil.which('esbuild'))
if not bundler:
    raise SystemExit("Run npm install or set ESBUILD to the path of the esbuild binary.")
script = subprocess.check_output([
    bundler, 'src/main.js', '--bundle', '--format=iife',
    '--target=firefox115,chrome115', '--charset=utf8', '--legal-comments=inline',
], cwd=root).decode('utf-8')
css = '\n'.join((src / f).read_text(encoding='utf-8') for f in ['theme/tokens.css', 'base.css', 'studio.css', 'player.css', 'controls.css', 'recover/workspace.css','production/studio.css','production/v7.css','theme/foundation.css','theme/workshop.css','theme/production.css','theme/editors.css','theme/bench.css','theme/motion.css','theme/workbench.css'])
html = (src / 'index.html').read_text(encoding='utf-8')
html = html.replace('<!--RECOVER-->',(src/'recover/shell.html').read_text())
assert html.count('/*CSS*/') == html.count('/*JS*/') == 1
notice="/*! "+(src / 'vendor' / 'QRCode' / 'LICENSE').read_text()+" */\n"
script=notice+script
html = html.replace('/*CSS*/', css).replace('/*JS*/', script.replace('</script', r'<\/script'))
dest = root / 'dist' / 'index.html'
dest.parent.mkdir(exist_ok=True)
# Embed the local, open-licensed interface font only in the standalone build.
# The small preview uses the local system font stack. Print dimensions and
# banner lettering are independent of the interface typeface.
import base64
face = base64.b64encode((src/'theme/interface.woff2').read_bytes()).decode()
license_text = (src/'theme/OFL.txt').read_text()
type_css = ('/* '+license_text+' */\n@font-face{font-family:RefoldSans;font-weight:400 750;'
            +'font-display:swap;src:url(data:font/woff2;base64,'+face+') format("woff2")}')
html = html.replace('<style>', '<style>'+type_css,1)
dest.write_text(html, encoding='utf-8')
print(dest)
