"""Presentational title, accessibility, settings, and loading styling. No runtime changes."""

UI_CSS = r"""
/* Raincheck front desk: opaque controls, live room as the backdrop. */
:root{--rc-ink:#f8ecda;--rc-muted:#c3cbd4;--rc-amber:#ffd1a0;--rc-stroke:#ffffff31;--rc-dark:#101923;color-scheme:dark}
body.inMenu{touch-action:auto}
#shell{isolation:isolate;overflow:auto;overscroll-behavior:contain;display:flex;justify-content:flex-start;align-items:flex-start;padding:max(26px,env(safe-area-inset-top)) max(4.5vw,env(safe-area-inset-right)) max(24px,env(safe-area-inset-bottom)) max(6vw,env(safe-area-inset-left));touch-action:pan-y pinch-zoom;background:linear-gradient(90deg,#091019fa 0%,#0b131ee8 29%,#0c14204d 60%,#08111d0d 100%),linear-gradient(0deg,#070e1ba8,transparent 48%)}
#shell *,#loading,#raincheckBoot{touch-action:pan-y pinch-zoom}
#home,#options{margin-block:auto;flex:0 0 auto}
#home{width:min(100%,430px);padding:14px 0;min-width:0}
#shell #wordmark{font:normal clamp(62px,8vw,120px)/.85 Georgia,"Times New Roman",serif;letter-spacing:-.074em;margin:0;color:var(--rc-ink);text-wrap:balance;text-shadow:0 5px 36px #000b}
#shell #wordmark em{color:var(--rc-amber)}
#home .rc-intro{font-size:clamp(14px,1.15vw,17px);line-height:1.55;color:#e3d9ce;max-width:30ch;margin:20px 0 23px}
#home:has(#reset:not([hidden])) .rc-intro{display:none}
#home:has(#reset:not([hidden])) nav{margin-top:25px}
#shell nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:min(100%,382px);margin:0}
#shell nav button,#shell #back{display:flex;align-items:center;justify-content:flex-start;gap:12px;text-align:left;padding:11px 14px;min-height:43px;line-height:1.25;font-size:14px;font-weight:650;border:1px solid var(--rc-stroke);border-radius:10px;background:#17222ae8;color:var(--rc-ink);transition:background-color .15s ease,border-color .15s ease}
#shell nav button:first-child::before,#shell nav button::before,#shell #back::before{content:none}
#shell nav button:hover,#shell #back:hover{transform:none;color:var(--rc-ink);background:#22343d;border-color:#ffd1a099}
#shell button:focus-visible,#menu button:focus-visible,#menu summary:focus-visible,#options input:focus-visible,#options select:focus-visible,#raincheckBootRetry:focus-visible{outline:2px solid #ffd1a0;outline-offset:3px;transform:none}
#shell nav button:disabled{opacity:.56;cursor:wait}
#shell nav #play,#shell nav #continueVisit{grid-column:1/-1;min-height:49px;border-color:#ffe2bf;background:#ffd1a0;color:#22150f;font-size:16px;font-weight:750;justify-content:space-between;box-shadow:0 8px 28px #0004}
#shell nav #play::after,#shell nav #continueVisit::after{content:"";width:7px;height:7px;flex:0 0 auto;border-top:2px solid currentColor;border-right:2px solid currentColor;transform:rotate(45deg);margin-inline-end:3px}
#shell nav #play:hover,#shell nav #continueVisit:hover{background:#ffe0bd;color:#22150f}
#shell nav #continueVisit:not([hidden])+#play{border-color:#ffffff39;background:#17222ae8;color:var(--rc-ink);font-size:14px;font-weight:650;box-shadow:none}
#shell nav #continueVisit:not([hidden])+#play:hover{background:#22343d;color:var(--rc-ink)}
#shell #sub{position:static;margin-top:22px;min-height:23px;display:flex;align-items:baseline;flex-wrap:wrap;gap:4px;max-width:382px;color:#cfdae3;font:600 12px/1.4 system-ui,sans-serif;letter-spacing:.035em;border-top:1px solid #ffffff29;padding-top:11px}
#shell #clock{color:var(--rc-amber);font-variant-numeric:tabular-nums}
#shell #options{width:min(100%,760px);max-width:none;max-height:none;overflow:visible;background:#0e1821f7;color:var(--rc-ink);border:1px solid #fff3;border-radius:20px;padding:clamp(13px,2.5vw,27px);box-shadow:0 22px 85px #000a;align-self:center}
.rc-settings-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
#options h1{font:normal clamp(34px,5vw,45px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.035em;margin:0;color:var(--rc-ink)}
#options .rc-settings-description{font-size:13px;line-height:1.45;color:var(--rc-muted);margin:7px 0 0}
#shell #back{white-space:nowrap;align-self:flex-start;background:#192631}
.rc-settings-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:12px}
.rc-group{min-width:0;margin:0;padding:4px 14px 9px;background:#19242dcc;border:1px solid #ffffff28;border-radius:12px}
.rc-group legend{font-size:14px;font-weight:750;letter-spacing:.018em;padding:0 6px;color:var(--rc-amber)}
#options .rc-group label{display:flex;min-height:43px;justify-content:space-between;align-items:center;gap:12px;padding:7px 0;color:var(--rc-ink);border-bottom:1px solid #ffffff1e;font-size:13px;line-height:1.28}
#options .rc-group label:last-child{border-bottom:0}
#options .rc-group select{min-height:35px;min-width:5.6rem;padding:4px 8px;border:1px solid #ffffff32;background:#101923;color:var(--rc-ink);border-radius:6px}
#options .rc-group input{max-width:52%;accent-color:#ffd1a0}
#options input[type="range"]{min-width:72px;inline-size:44%;height:25px}
#options input[type="checkbox"]{width:19px;height:19px;flex:0 0 auto;margin:0 4px}
.rc-guide{font-size:12px;line-height:1.6;color:#d1dbe4;padding:11px 14px;border:1px solid #fff2;border-radius:12px;align-self:stretch;background:#0a141c}
.rc-guide strong{font-size:13px;color:var(--rc-amber);font-weight:750}
.rc-guide p{margin:5px 0 0}
.rc-guide kbd{font:600 11px system-ui,sans-serif;color:#fff0d9;padding:1px 4px;border:1px solid #fff3;border-radius:4px;white-space:nowrap;background:#1b2831}
#loading:not([hidden]),#raincheckBoot:not([hidden]){position:fixed;inset:0;width:100%;min-height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:28px;overflow:auto;z-index:5;text-align:center;box-sizing:border-box;background:radial-gradient(ellipse at 50% 24%,#26384a 0%,#141e2b 40%,#0b121c 78%),#0b121c;color:var(--rc-ink);font:normal clamp(40px,8vw,84px)/.95 Georgia,"Times New Roman",serif;letter-spacing:-.055em;isolation:isolate;user-select:text}
#loading[hidden],#raincheckBoot[hidden]{display:none!important}
#loading::before,#raincheckBoot::before{content:"";width:46px;height:12px;margin-bottom:28px;opacity:.9;background:repeating-linear-gradient(115deg,transparent 0 5px,#ffd1a0 5px 7px,transparent 7px 10px);mask-image:linear-gradient(90deg,transparent,#000 20% 80%,transparent)}
#raincheckBootTitle{margin:0;font:inherit;color:var(--rc-ink);letter-spacing:inherit}
#loading #status,#raincheckBootStatus{max-width:min(60ch,100%);margin:22px 0 0;color:#e4d5c4;font:500 clamp(14px,2vw,16px)/1.55 system-ui,sans-serif;letter-spacing:.012em;overflow-wrap:anywhere}
#raincheckBootRetry{margin-top:20px;padding:10px 17px;min-height:42px;border:1px solid #ffd1a0;border-radius:9px;background:#ffd1a0;color:#22150f;font:700 14px system-ui,sans-serif}
@media(max-width:690px){
 #shell{padding:max(18px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));background:linear-gradient(90deg,#09111af7,#101a25d9 53%,#10203064),linear-gradient(0deg,#060e19b0,transparent 67%)}
 #home{width:min(100%,382px);margin-inline:auto}
 #shell #options{max-width:470px}
 .rc-settings-grid{grid-template-columns:minmax(0,1fr)}
 .rc-settings-top{margin-bottom:15px}
}
@media(max-height:480px){
 #shell #wordmark{font-size:clamp(42px,7vw,76px)}
 #home .rc-intro{margin:11px 0 13px}
 #home:has(#reset:not([hidden])) nav{margin-top:17px}
 #shell nav button{min-height:40px;padding-block:8px}
 #shell #sub{margin-top:13px}
}
@media(prefers-reduced-motion:reduce){#shell button{transition:none!important}}
"""

OLD_OPTIONS = '''<section id=options hidden><h1>Settings</h1>
<label>Look sensitivity<input type=range id=sens min=10 max=200></label><label>Field of view<select id=fov><option>72</option><option>80</option><option>87</option><option>95</option></select></label>
<label>Camera motion<input type=range id=motion min=0 max=100></label>
<label>Quality<select id=quality><option>Ultra</option><option>Auto</option><option>Eco</option></select></label>
<label>Sound<input type=checkbox id=sound></label><label>Piano score<input type=checkbox id=piano></label><label>Volume<input type=range id=volume min=0 max=100></label><label>Capture cursor<input type=checkbox id=lock></label><label>FPS counter<input type=checkbox id=fps></label>
<p class=touchGuide>Walk with the left stick. Swipe to look. Hold Run to move faster. Tap Sit or Stand near a seat and tap a prompt to interact. The floor name opens the map.</p><p class=keyGuide>WASD to walk • Shift to run • E or click to interact • F to sit or stand • L for lamps • P for cameras • M for floors • R to reset • Esc to pause</p>
<button id=back>← Back</button></section>'''

NEW_OPTIONS = '''<section id=options hidden aria-labelledby="raincheckSettingsHeading">
<div class="rc-settings-top"><div><h1 id="raincheckSettingsHeading">Settings</h1><p class="rc-settings-description">Make the room feel right for you.</p></div><button id=back type=button>← Back</button></div>
<div class="rc-settings-grid">
<fieldset class="rc-group"><legend>Graphics</legend>
<label>Quality<select id=quality><option>Ultra</option><option>Auto</option><option>Eco</option></select></label>
<label>Field of view<select id=fov><option>72</option><option>80</option><option>87</option><option>95</option></select></label>
<label>FPS counter<input type=checkbox id=fps></label></fieldset>
<fieldset class="rc-group"><legend>Controls</legend>
<label>Look sensitivity<input type=range id=sens min=10 max=200></label>
<label>Camera motion<input type=range id=motion min=0 max=100></label>
<label>Capture cursor<input type=checkbox id=lock></label></fieldset>
<fieldset class="rc-group"><legend>Audio</legend>
<label>Sound<input type=checkbox id=sound></label>
<label>Volume<input type=range id=volume min=0 max=100></label>
<label>Piano score<input type=checkbox id=piano></label></fieldset>
<div class="rc-guide"><strong>How to play</strong>
<p class=touchGuide>Use the stick to walk, swipe to look, and tap prompts to interact. Tap the floor name to open the map.</p>
<p class=keyGuide><kbd>WASD</kbd> walk · <kbd>Shift</kbd> run<br><kbd>E</kbd> interact · <kbd>F</kbd> sit or stand<br><kbd>L</kbd> lamps · <kbd>P</kbd> cameras · <kbd>M</kbd> floors<br><kbd>R</kbd> reset · <kbd>Esc</kbd> pause</p>
</div></div></section>'''

def apply(s):
    def once(old,new):
        nonlocal s
        if s.count(old)!=1:
            raise ValueError('Unexpected Raincheck front UI anchor: '+old[:80])
        s=s.replace(old,new,1)
    once('</style>\n<div id=dot>',UI_CSS+'</style>\n<div id=dot>')
    once('width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no','width=device-width,initial-scale=1,viewport-fit=cover')
    once('<section id=home><h2 id=wordmark>After<br><em>Hours</em></h2><nav>',
         '<section id=home aria-labelledby="wordmark"><h2 id=wordmark>After<br><em>Hours</em></h2><p class="rc-intro">Rain outside. Somewhere to come back to.</p><nav aria-label="Game menu">')
    once(OLD_OPTIONS,NEW_OPTIONS)
    once('<span id=clock></span>', '<span id=clock aria-label="Tokyo local time"></span>')
    once('<button id=pause>Ⅱ</button>', '<button id=pause type=button aria-label="Pause game">Ⅱ</button>')
    once('<dialog id=menu><button id=quit>✕</button>',
         '<dialog id=menu aria-label="Floors and memories"><button id=quit type=button aria-label="Close floor menu">✕</button>')
    # On the hosted build a separate initial splash may be supplied by the packager.
    old='<small id=status>Opening the penthouse…</small>'
    if old in s:
        once(old,'<small id=status role="status" aria-live="polite">Opening the penthouse…</small>')
    return s
