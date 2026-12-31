"""Render the three Formant arrangements and the Web Audio loop metadata."""
import json
import os
import subprocess
from functools import lru_cache
from pathlib import Path
import numpy as np
import pretty_midi as pm
from scipy.signal import resample_poly
from pedalboard import (Pedalboard, HighpassFilter, LowpassFilter, PeakFilter,
                        Compressor, Chorus, Reverb, Delay)
from pedalboard.io import AudioFile

SR = 44100
BEATS = 64
PAD = 4096
HERE = Path(__file__).resolve().parent
SAMPLES = Path(os.getenv('FORMANT_LIBS', HERE / 'node_modules'))
OUT = Path(os.getenv('FORMANT_OUT', HERE.parents[2] / 'dist/vision/pairs/formant'))
TMP = HERE.parents[2] / '.motif/audio'
TMP.mkdir(exist_ok=True, parents=True)
OUT.mkdir(exist_ok=True, parents=True)
DRUMS = {p.stem: p for p in (SAMPLES / '@fluid-music').glob('tr-*/**/*') if p.suffix.lower()=='.wav'}
PITCH = pm.note_name_to_number


def peak(x):
    return float(np.max(np.abs(x)))


def rms(x):
    return float(np.sqrt(np.mean(x*x)))


def db(x):
    return 20*np.log10(max(1e-8, x))


def gain(x, level):
    return x*(10**(level/20) / max(1e-6, rms(x)))


def process(x, *plugins):
    return Pedalboard(list(plugins))(np.ascontiguousarray(x, dtype=np.float32), SR)


def room(size, wet):
    return Reverb(room_size=size, damping=.68, wet_level=wet, dry_level=.5, width=1)


def glue(threshold=-19, ratio=2.4, attack=18):
    return Compressor(threshold_db=threshold, ratio=ratio, attack_ms=attack, release_ms=140)


def pan(x, amount):
    return x * np.array([[np.sqrt(1-amount)], [np.sqrt(1+amount)]], np.float32)


@lru_cache(maxsize=150)
def read_sample(path, cents=0):
    with AudioFile(str(path)) as f:
        data = f.read(min(int(6*f.samplerate), f.frames))
        ratio = SR/(f.samplerate*2**(cents/1200))
    if abs(ratio-1) > 1e-5:
        from fractions import Fraction
        q = Fraction(ratio).limit_denominator(1024)
        data = resample_poly(data,q.numerator,q.denominator,axis=-1)
    return data.astype(np.float32)


class Session:
    def __init__(self, tempo, seed):
        self.tempo = tempo
        self.beat = 60/tempo
        self.length = int(round(SR*self.beat*BEATS))
        self.total = self.length + SR*10
        self.rng = np.random.default_rng(seed)
        self.keys, self.hook, self.drum = [self.blank() for i in range(3)]
        self.parts = {}
        self.kicks = []

    def blank(self):
        return np.zeros((2,self.total),np.float32)

    def place(self, target, wav, at):
        start = round(SR*self.beat*at)
        if start < 0:
            start += self.length
        end = min(self.total, start+wav.shape[1])
        target[:, start:end] += wav[:, :end-start]

    def hit(self, name, t, amplitude, pos=0, cents=0, length=None, kick=False):
        x = read_sample(DRUMS[name], cents)
        if name.startswith("BT"):
            # The hardware recording starts halfway up a transient. Ease in
            # over the first millisecond so the head of the kick never pops.
            x = x.copy()
            x[:, :48] *= np.sin(np.linspace(0, np.pi/2, 48))**2
        if length:
            x = x[:, :round(length*SR)].copy()
            n = min(x.shape[1], 1024)
            x[:, -n:] *= np.linspace(1,0,n)
        self.place(self.drum, pan(x,pos)*amplitude/peak(x), t)
        if kick:
            self.kicks.append(t)

    def piano(self, t, note, duration, strength, lead=False):
        # The library is sampled every minor third at several dynamics.
        n = PITCH(note) if isinstance(note,str) else note
        anchor = int(round(n/3)*3)
        v = 4 if strength<.74 else 8
        filename = pm.note_number_to_name(anchor)+'v'+str(v)+'.ogg'
        path = SAMPLES / '@audio-samples' / ('piano-velocity'+str(v)) / 'audio' / filename
        wav = read_sample(path, (n-anchor)*100)
        stop = round(SR*duration*self.beat)
        tail = round(SR*(.32 if duration<1 else .52))
        x = wav[:,:stop+tail].copy()
        nfade = x.shape[1]-stop
        if nfade>0:
            x[:,stop:] *= np.cos(np.linspace(0,np.pi/2,nfade))**2
        vol = (.185 if v==4 else .27)/max(.05,peak(x))
        self.place(self.hook if lead else self.keys, x*vol*strength, t)

    def midi(self, voice, program, t, note, length, velocity):
        part = self.parts.setdefault(voice,pm.Instrument(program,name=voice))
        key = PITCH(note) if isinstance(note,str) else note
        a = self.beat*max(0,t)
        part.notes.append(pm.Note(int(velocity),key,a,a+self.beat*length))

    def audio(self, voice):
        x = self.parts[voice].fluidsynth(fs=SR)
        data = self.blank()
        n = min(self.total,len(x))
        data[:,:n] = x[:n]
        return data / peak(data)

    def duck(self, x, amount, release):
        # A short look-ahead makes the first bass transient clear the kick.
        shape = np.ones(self.length, np.float32)
        for k in self.kicks:
            t = np.arange(-.009,release,1/SR)
            ix = (np.rint(SR*(k*self.beat+t)).astype(int))%self.length
            curve = 1-amount*np.where(t<0,(1+t/.009)**2,np.exp(-4*t/release))
            shape[ix] = np.minimum(shape[ix],curve)
        return x*shape

    def voice(self, x, level, duck=0, release=.3):
        # Carry every reverb, delay and note release across the loop point.
        y = x[:,:self.length].copy()
        tail = x[:,self.length:]
        y[:,:tail.shape[1]] += tail
        if duck:
            y = self.duck(y, duck,release)
        return gain(y,level)


def finish(s, slug, voices):
    # Use the same gain for all stems. Leave headroom for every mute combination.
    pos = np.maximum(voices[0],0)
    neg = np.minimum(voices[0],0)
    for v in voices[1:]:
        pos += np.maximum(v,0)
        neg += np.minimum(v,0)
    factor = min(.85/max(peak(pos),peak(neg)), .143/rms(sum(voices)))
    summary = []
    mix = s.blank()[:,:s.length]
    for name,x in zip(['bass','keys','beat','air'], voices):
        x = np.ascontiguousarray(x*factor, dtype='<f4')
        assert np.isfinite(x).all() and peak(x) < 1
        mix += x
        # Padding is musical context for both sides of the MP3 frame boundary.
        # The playback engine loops only the precise 64-beat centre.
        padded = np.pad(x,((0,0),(PAD,PAD)),mode='wrap')
        out = OUT / (slug+'-'+name+'.mp3')
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ar',str(SR),
          '-ac','2','-i','pipe:0','-codec:a','libmp3lame','-q:a','3','-write_xing','1',
          '-metadata','artist=Formant','-metadata','title='+slug+' / '+name,
          '-metadata','comment=Original arrangement for Motif. Sound libraries and attribution in credits.txt.',
          str(out)],input=padded.T.tobytes(),check=True)
        bins = np.array([rms(b) for b in np.array_split(x,164,axis=1)])
        summary.append(np.rint(100*bins/bins.max()).astype(int).tolist())
        print(slug,name,'dBFS',round(db(peak(x)),2),round(db(rms(x)),2),out.stat().st_size)
    print(slug,'full mix',round(db(peak(mix)),2),round(db(rms(mix)),2))
    with AudioFile(str(TMP/(slug+'.wav')),'w',SR,2) as f:
        f.write(mix)
    return dict(id=slug,tempo=s.tempo,frames=s.length,levels=summary)


def soft_signal():
    """Lazy pocket in F. Rhodes answers the piano on alternate offbeats."""
    s = Session(96,101)
    # Bass, right hand, pickup into next chord. Notes in MIDI numbering.
    changes = [
        (38,[53,60,64,69],42), (31,[53,58,62,69],35),
        (36,[52,58,62,69],40), (29,[52,57,60,67],33),
        (34,[53,57,60,65],32), (33,[52,55,60,64],30),
        (31,[50,53,58,65],32), (33,[49,55,58,64],37),
        (38,[53,57,60,64],30), (31,[53,58,62,69],35),
        (36,[52,58,62,65],40), (29,[52,57,60,67],33),
        (34,[53,57,60,65],32), (33,[52,55,60,64],30),
        (31,[53,58,62,69],32), (33,[49,55,58,64],37)]
    tune = [
        [(0,76,1.2),(1.56,72,.42),(2,69,.82),(3.31,65,.43)],
        [(.05,67,.68),(.8,69,.47),(1.55,70,1.1),(3.55,74,.35)],
        [(.05,72,1.6),(2.8,67,.39),(3.05,64,.6)],
        [(.05,65,2.3),(3.33,67,.25),(3.59,69,.33)],
        [(.03,72,.8),(1.05,69,.4),(1.55,65,1.6)],
        [(.82,64,.65),(1.56,67,.6),(2.53,69,.8)],
        [(.05,70,1.4),(2.04,69,.4),(2.57,67,.75)],
        [(.04,64,1.3),(1.56,61,.72),(2.56,64,.57),(3.51,69,.36)]]
    for i,(root,chord,walk) in enumerate(changes):
        x = i*4
        chords = [(0,1.36,80),(1.57,.38,68),(2.8,.88,74)] if i%2==0 else [(0,2.05,75),(2.57,.54,68)]
        if i in (7,15):
            chords = [(0,2.26,78),(2.55,.42,62)]
        for j,(offset,dur,vel) in enumerate(chords):
            for k,note in enumerate(chord):
                s.midi('ep',4,x+offset+.008*k+.012,note,dur,vel-2*k+s.rng.integers(-3,4))
                if j==0:
                    s.piano(x+.016*k,note,dur+.4,.49-.034*k)
        for k,(t,n,d) in enumerate(tune[i%8]):
            if i>=8 and i%4==0 and k==0:
                s.piano(x+t,n+3 if i==8 else n+5,.36,.58,True)
            s.piano(x+t+.01,n,d,(.78 if k==0 else .57)+s.rng.uniform(-.03,.03),True)
            if i>=8:
                s.midi('vibes',11,x+t+.03,n-12,d*.85,63 if k else 78)
        if i%2==0:
            bass=[(.01,root,1.2,90),(1.55,root+7,.39,70),(2.31,root+12,.38,75),(2.82,root,.67,84),(3.78,walk,.15,58)]
        else:
            bass=[(.01,root,1.88,94),(2.05,root,.48,82),(2.82,root+7,.51,68),(3.56,walk,.31,64)]
        for t,n,d,v in bass:
            if i in (7,15) and 2<t<3.5: continue
            s.midi('bass',33,x+t,n,d,v)
        for t in [[0,1.56,2.8],[0,1.8,2.33,3.54],[0,.82,2.56],[0,2.3]][i%4]:
            s.hit('BD1025',x+t,1 if t==0 else .78, cents=-85, kick=True)
        for t in (1.04,3.04):
            if i%8==7 and t>3: continue
            s.hit('SD2525',x+t,.35,cents=-250)
            s.hit('CP',x+t+.014,.17,.16,cents=-210)
        if i%4==3:s.hit('RS',x+2.82,.13,-.19,cents=-340)
        for j in range(8):
            if i%8==7 and j>5: break
            t = x+j*.5+(.052 if j%2 else .008)+s.rng.uniform(-.009,.009)
            s.hit('CH',t,(.137 if j%2 else .06)*s.rng.uniform(.8,1.13),-.25,-220)
            if j%2==1:
                s.hit('MA',t+.24,.084,.37,-180)
        if i%4==2:s.hit('OH25',x+3.55,.108,.3,-320)
        if i in (7,15):s.hit('CY0025',x+3.5,.064,.1,-440)
    ep = process(s.audio('ep'),HighpassFilter(115),Chorus(rate_hz=.37,depth=.15,mix=.26),room(.32,.085))
    keys = process(gain(ep,-22)+gain(s.keys,-29),LowpassFilter(4900),glue(),room(.39,.076))
    bass = process(s.audio('bass'),HighpassFilter(34),LowpassFilter(620),glue(-20,3,11))
    beat = process(s.drum,HighpassFilter(30),LowpassFilter(11500),glue(-15,2.3,19),room(.22,.039))
    melody = process(gain(s.hook,-23)+gain(s.audio('vibes'),-33),HighpassFilter(290),
                     Delay(delay_seconds=s.beat*.75,feedback=.23,mix=.15),room(.63,.19),LowpassFilter(6200))
    return finish(s,'signal',[s.voice(bass,-22.5,.28),s.voice(keys,-22,.23),s.voice(beat,-21.5),s.voice(melody,-23,.13)])


def after_rain():
    """An intimate broken-chord piano duet, building into bowed strings."""
    s = Session(84,303)
    changes = [
        (38,[50,57,61,64,66]), (33,[52,57,61,64,69]),
        (37,[49,56,61,64,68]), (42,[49,54,57,61,66]),
        (35,[47,54,57,61,62]), (33,[52,57,61,64,69]),
        (40,[52,56,59,64,68]), (40,[50,56,59,64,66]),
        (38,[50,57,61,64,66]), (33,[52,57,61,64,69]),
        (37,[49,56,61,64,68]), (42,[49,54,57,61,66]),
        (35,[47,54,57,61,62]), (37,[49,56,61,64,68]),
        (38,[50,57,61,64,66]), (40,[52,56,59,64,68])]
    phrases = [
        [(0,76,1.31),(1.5,73,.4),(2,69,1.7)],
        [(1.02,71,.45),(1.5,73,1.75)],
        [(.04,68,.92),(1.5,71,.41),(2,73,1.69)],
        [(.45,69,2.2),(3.53,68,.38)],
        [(.03,66,1.25),(1.54,69,1.65)],
        [(0,64,1.9),(2.48,69,.52),(3,73,.87)],
        [(.04,71,2.37),(2.97,68,.7)],
        [(.08,66,.79),(1,68,1.4),(3.5,73,.42)],
        [(.01,76,1.12),(1.45,78,.42),(2,81,1.7)],
        [(.02,80,.51),(.52,76,1),(2.48,73,1.35)],
        [(.01,76,1.15),(1.5,71,.45),(2.01,68,1.8)],
        [(.02,69,2.23),(3.55,73,.37)],
        [(.01,74,1.32),(1.5,73,.44),(2.01,69,1.6)],
        [(.98,68,.44),(1.49,71,.83),(2.49,73,.92)],
        [(.04,69,2.14),(2.98,66,.75)],
        [(.02,68,1.58),(2.04,71,1.41)]]
    for i,(root,chord) in enumerate(changes):
        x = 4*i
        pattern = [0,1,2,3,1,2,4,2] if i%2==0 else [0,1,2,1,3,2,1,2]
        for j,k in enumerate(pattern):
            if (i%4==3 and j>5) or (i==15 and j>3):break
            s.piano(x+.5*j+.018+s.rng.uniform(-.016,.016),chord[k],1.75 if j==0 else 1.13,
                    [.61,.36,.41,.32,.49,.35,.40,.27][j]+s.rng.uniform(-.04,.04))
        for j,(t,n,d) in enumerate(phrases[i]):
            s.piano(x+t,n,d+.28,(.78 if 8<=i<14 else .69)-.06*j, True)
        for k in (0,1,2):
            s.midi('strings',49,x+.03*k,chord[k],3.96,52+(13 if 5<=i<=13 else 0)-4*k)
        s.piano(x,root,3.1,.64)
        s.midi('low',42,x,root,3.82,69)
        if i>3 and i<14:s.midi('low',42,x+2.04,root+12,1.45,43)
        s.hit('BD0050',x,.82,cents=-190,kick=True)
        if 2<=i<15:
            s.hit('RS',x+2.03,.162,.12,-580)
            s.hit('MA',x+2,.10,-.31,-510)
            if i%2 and i<13:s.hit('BD0050',x+3.5,.47,cents=-190,kick=True)
        for j in range(4):
            if i==15: break
            s.hit('MA',x+.51+j,.055 if j%2 else .085,.25,-370)
            if 6<=i<14:s.hit('MA',x+.774+j,.037,-.33,-485)
    strings = process(s.audio('strings'),HighpassFilter(175),LowpassFilter(1950),room(.8,.22))
    air = process(gain(s.hook,-21)+gain(strings,-26),HighpassFilter(105),
                  Delay(delay_seconds=s.beat*1.5,feedback=.24,mix=.115),room(.81,.24))
    keys = process(s.keys,HighpassFilter(69),PeakFilter(cutoff_frequency_hz=260,gain_db=-1.8),glue(-23,1.9),room(.73,.145))
    bass = process(s.audio('low'),HighpassFilter(37),LowpassFilter(380),glue(-20,2),room(.52,.07))
    beat = process(s.drum,HighpassFilter(44),LowpassFilter(7300),glue(-18,2,12),room(.52,.08))
    return finish(s,'rain',[s.voice(bass,-26,.14),s.voice(keys,-21.5),s.voice(beat,-28.5),s.voice(air,-22.5)])


def night_bus():
    """A deep house A/B section, with a stripped two-bar turnaround."""
    s = Session(116,44)
    # F#m9, E6/9, Dmaj9, C#m7. Suspended C# resolves at the end.
    changes = [(30,[52,57,61,68]),(30,[52,57,61,66]),(28,[52,56,59,66]),(28,[52,56,61,66]),
               (38,[54,57,61,64]),(38,[52,57,61,66]),(37,[52,56,59,64]),(37,[52,56,59,63])]
    motifs = [[73,76,80], [76,73,68], [71,73,76], [80,78,76],
              [73,69,66], [69,73,76], [71,68,64], [68,71,73]]
    for i in range(16):
        root,chord = changes[i%8]
        x = i*4
        if i==15:
            chord=[53,56,59,63]
        drop = i in (7,14)
        for k in range(4):
            if (i==7 and k>=2) or (i==15 and k>2) or i==14:continue
            s.hit('BT0A0D7',x+k,1,cents=-80,kick=True)
            if k%2:
                s.hit('HANDCLP1',x+k+.016,.32,.1,-97)
                s.hit('ST3T0S7',x+k+.012,.22,-.08,-250)
            if i==15 and k==2: break
            s.hit('HHOD4',x+k+.51,.135,.23,60,.205)
            if i>1:
                s.hit('HHCD2',x+k+.286,.048,-.26,100)
                s.hit('CH',x+k+.777,.058,-.13,-260)
            if i>=8:
                s.hit('MA',x+k+.03,.083,-.3,30)
        if i in (3,11):
            for j in range(3):
                s.hit('RIM127',x+3.25+j*.25,.066+.045*j,.33,-250-100*j)
        if i in (0,8):
            s.hit('RIDED4',x,.108,.28,-90)
        if i==15:
            s.hit('HANDCLP1',x+3.007,.4,.18,-50)
        low = [(0,root,.65),(.78,root,.15),(1.52,root+12,.39),(2.28,root,.64),(3.28,root+7,.18),(3.57,root,.37)]
        if i%2:low=[(.03,root,.38),(.52,root,.4),(1.29,root+7,.23),(1.76,root+12,.16),(2.52,root,.64),(3.53,root+7,.38)]
        for k,(t,n,d) in enumerate(low):
            if i==14 or (i==7 and t>=2) or (i==15 and t>=3):continue
            s.midi('sub',38,x+t,n,d,98 if k%2==0 else 92)
        # Short offbeat chords leave space for delays, with an open sustain in the break.
        stabs = [(.02,.52),(.76,.19),(1.5,.29),(2.76,.48)] if i%2==0 else [(.52,.3),(1.76,.19),(2.52,.43),(3.53,.28)]
        if drop: stabs = [(0,2.9),(3.52,.32)]
        for j,(t,d) in enumerate(stabs):
            for k,n in enumerate(chord):
                s.midi('organ',17,x+t+.007*k,n,d,69 if j%2==0 else 62)
                s.piano(x+t+.005*k,n,d*.76,.61 if j%2==0 else .39)
        for k,n in enumerate(motifs[i%8]):
            if i in (1,5,7) and k>0:continue
            t = ([.51,1.26,2.51] if not i%2 else [.01,1.77,3.27])[k]
            s.midi('pluck',27,x+t,n,.41,92-k*7)
            if i>=8:
                s.midi('pluck',27,x+t+.37,n-12,.19,66)
            if i in (7,14,15) or i>=8 and k==1:
                s.piano(x+t,n,.74,.49,True)
        for n in chord[1:]:
            s.midi('pad',89,x,n,3.87,54 if i<8 else 65)
    sub = process(s.audio('sub'),HighpassFilter(34),LowpassFilter(565),glue(-21,4,12))
    beat = process(s.drum,HighpassFilter(32),PeakFilter(cutoff_frequency_hz=340,gain_db=-2),
                   glue(-17,2.6,16),room(.20,.036))
    organ = process(s.audio('organ'),Chorus(rate_hz=.32,depth=.14,mix=.21), LowpassFilter(2400))
    keys = process(gain(s.keys,-22)+gain(organ,-23), HighpassFilter(180),glue(-20,2),
                   Delay(delay_seconds=.75*s.beat,feedback=.24,mix=.18),room(.49,.115))
    pad = process(s.audio('pad'),HighpassFilter(238),LowpassFilter(2850))
    guitar = process(gain(s.audio('pluck'),-22)+gain(s.hook,-28),HighpassFilter(260),
                     Delay(delay_seconds=s.beat*.75,feedback=.41,mix=.30),LowpassFilter(4850),room(.66,.22))
    air = gain(pad,-25)+gain(guitar,-23)
    return finish(s,'bus',[s.voice(sub,-20,.85,.39),s.voice(keys,-22.5,.61,.33),
                           s.voice(beat,-18.5),s.voice(air,-24,.46,.41)])


if __name__=='__main__':
    tracks = [soft_signal(),after_rain(),night_bus()]
    score = json.dumps(dict(sampleRate=SR,beats=BEATS,pad=PAD,tracks=tracks),separators=(",",":"))
    (TMP/"session.json").write_text(score)
    main = OUT / "main.mjs"
    if main.exists():
        lines = main.read_text().splitlines(keepends=True)
        assert lines[1].startswith("export const score=")
        lines[1] = "export const score=" + score + chr(10)
        main.write_text("".join(lines))

