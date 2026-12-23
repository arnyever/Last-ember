from synth import *
import sys,os,subprocess,json
from concurrent.futures import ProcessPoolExecutor
def tri(r,q='m',o=0): # triad as midi numbers
    b=midi(r)+12*o; return [b+i for i in {'m':(0,3,7),'M':(0,4,7),'d':(0,3,6),'s':(0,5,7),'5':(0,7,12),'m7':(0,3,7,10),'M7':(0,4,7,11),'7':(0,4,7,10),'9':(0,4,7,10,14),'c':(0,1,6)}[q]]
def ch(txt,beats): # "D3m Bb2M" -> chords
    o=[]
    for w in txt.split(): m=re.match(r'([A-G][#b]?-?\d)(\w+)(?:\*(\d))?$',w); o.append((tri(m[1],m[2]),beats*int(m[3] or 1)))
    return o
def roots(c,o=-1): return [(n[0]+12*o,d) for n,d in c]
def arp(c,order,step): # broken chords
    o=[]
    for n,d in c:
        e=list(n)+[q+12 for q in n]+[q+24 for q in n]; k=int(round(d/step)); o+=[(e[order[i%len(order)]],step) for i in range(k)]
    return o
S={}; SOFT={}
def song(f): S[f.__name__]=f; return f
# --------------------------------------------------------------------------- themes
TH={
'orm':(ch('D3m D3m Bb2M C3M D3m G2m A2M A2M D3m F3M Bb2M G2m Eb3M Eb3M A2M A2M',4),seq('D3:1.5 A3:.5 G3:1 F3:1 E3:.5 F3:.5 D3:3 Bb2:1.5 F3:.5 E3:1 D3:1 C3:1 E3:1 G3:2 F3:1.5 A3:.5 D4:2 Bb3:1 A3:1 G3:2 A3:3 G3:.5 F3:.5 E3:4 D4:1.5 C4:.5 A3:2 C4:1.5 A3:.5 F3:2 D4:1.5 F4:.5 D4:1 Bb3:1 A3:1 Bb3:1 G3:2 Eb4:3 D4:1 Bb3:2 G3:2 A3:4 C#4:2 E4:2')),
'brannoch':(ch('E3m E3m C3M C3M A2m A2m B2M B2M E3m G3M C3M A2m F3M F3M B2M B2M',4),seq('r:.5 B4:.5 B4:.5 B4:.5 G4:2 r:.5 A4:.5 A4:.5 A4:.5 F#4:2 r:.5 G4:.5 G4:.5 G4:.5 E4:2 r:.5 G4:.5 C5:1 B4:1 G4:1 A4:1.5 B4:.5 C5:2 E5:1.5 D5:.5 C5:1 A4:1 B4:3 F#4:1 D#4:4 r:.5 B4:.5 B4:.5 B4:.5 E5:2 r:.5 B4:.5 B4:.5 B4:.5 D5:2 r:.5 C5:.5 C5:.5 C5:.5 E5:2 r:.5 A4:.5 C5:1 E5:2 F5:3 E5:1 C5:2 A4:2 B4:4 D#5:4')),
'ysgrim':(ch('A2m A2m F2M C3M D3m A2m E3M E3M A2m C3M F2M D3m Bb2M F2M E3M E3M',6),seq('E4:3 A4:2 B4:1 C5:4 B4:1 A4:1 A4:3 F4:2 G4:1 E4:6 F4:3 A4:2 D5:1 C5:3 B4:2 A4:1 G#4:6 B4:3 E4:3 E5:3 D5:2 C5:1 E5:4 D5:1 C5:1 C5:3 A4:2 C5:1 F5:4 E5:1 D5:1 D5:3 Bb4:2 D5:1 C5:3 A4:3 B4:4 C5:1 B4:1 G#4:6')),
'vessa':(ch('E3m E3m A3M A3M E3m G3M D3M D3M C3M D3M E3m E3m A3M A3M C3M B2m E3m E3m G3M A3M C3M D3M E3m E3m',7),seq('B4:2 E5:2 F#5:1 G5:2 F#5:2 E5:2 D5:3 E5:2 C#5:2 A4:3 B4:4 r:3 G5:2 F#5:2 E5:1 F#5:2 D5:2 B4:2 G4:3 A4:2 D5:2 F#5:3 E5:4 r:3 E5:2 G5:2 C6:3 B5:2 A5:2 F#5:3 G5:2 E5:2 B4:3 E5:4 r:3 A5:2 B5:2 C#6:3 B5:2 A5:2 E5:3 G5:2 E5:2 C5:3 D5:2 F#5:2 B4:3 B4:2 E5:2 F#5:1 G5:2 F#5:2 E5:2 D5:3 B4:2 D5:2 G5:3 A5:2 E5:2 C#5:3 E5:2 G5:2 C5:3 F#5:2 D5:2 A4:3 B4:4 E5:3 E5:4 r:3')),
'aun':(ch('C#3m A2M F#2m G#2M C#3m E3M D3M D3M F#2m A2M C#3m B2M A2M G#2M',5),seq('G#4:1 C#5:1 E5:2 D#5:1 C#5:2 A4:1 E5:2 F#5:1 E5:1 C#5:1 A4:2 G#4:3 B#4:2 E5:1 G#5:1 F#5:1 E5:2 B4:2 E5:1 G#5:2 A5:2 F#5:1 D5:2 F#5:3 E5:1 D5:1 C#5:2 A4:1 F#4:2 E5:2 C#5:1 A4:2 G#4:1 C#5:1 E5:1 G#5:2 F#5:2 D#5:1 B4:2 C#5:2 E5:1 A5:2 G#5:3 B#4:2'.replace('B#','C'))),
'gorrum':(ch('C3m C3m Db3M C3m F2m Ab2M Db3M G2M C3m C3m',4),seq('C3:3 Eb3:1 G3:2 F3:1 Eb3:1 F3:3 Db3:1 C3:4 F3:2 Ab3:2 C4:3 Bb3:1 Ab3:2 F3:2 G3:4 C4:2 G3:1 Eb3:1 C3:4')),
'morwen':(ch('F3m F3m Db3M Db3M Bb2m Bb2m C3M C3M F3m Ab3M Db3M Bb2m Gb3M Gb3M C3M C3M F3m Db3M Ab3M C3M Db3M Gb3M C3M F3m',3),seq('C5:2 Ab4:1 F4:3 Db5:2 Ab4:1 F4:3 Bb4:1 C5:1 Db5:1 F5:2 Db5:1 C5:3 E4:3 C5:2 F5:1 Eb5:2 C5:1 Db5:2 F5:1 Bb4:3 Gb5:2 F5:1 Db5:3 C5:1 Db5:1 C5:1 Bb4:1 G4:1 E4:1 F4:2 C5:1 Db5:3 Eb5:2 C5:1 E5:3 F5:2 Ab5:1 Gb5:2 Db5:1 C5:2 E4:1 F4:3')),
'halvard':(ch('G3m D3M G3m C3m G3m Eb3M A2d D3M Bb2M F3M C3m G3m Eb3M C3m D3M D3M G3m C3m D3M G3m',4),seq('G4:.75 A4:.25 Bb4:.5 D5:.5 G5:1.5 F#5:.5 F#5:.5 Eb5:.5 D5:1 C5:.5 Bb4:.5 A4:1 Bb4:.75 C5:.25 D5:1 G4:2 Eb5:1.5 D5:.5 C5:1 Eb5:1 D5:.5 Bb4:.5 G4:1 G5:2 G5:.5 F5:.5 Eb5:1 Bb4:2 C5:.5 Eb5:.5 A5:1 G5:.5 F#5:.5 Eb5:1 D5:4 F5:1.5 D5:.5 Bb4:1 F5:1 F5:.5 G5:.5 A5:1 C5:2 Eb5:1.5 C5:.5 G4:1 Eb5:1 D5:1 Bb4:1 G4:2 G5:1 Bb5:1 Eb5:2 G5:.5 F5:.5 Eb5:1 C5:2 D5:1 F#5:1 A5:2 C6:1 Bb5:.5 A5:.5 F#5:1 D5:1 G5:.75 A5:.25 Bb5:1 G5:1 D5:1 Eb5:1 G5:1 C6:2 Bb5:.5 A5:.5 G5:.5 F#5:.5 Eb5:1 D5:1 G5:4')),
'ixil':(ch('B2m B2m C3M C3M B2m G2M F#2M F#2M B2m D3M C3M Bb2m A2m G#2d F#2M F#2M',4),seq('F#4:1.5 G4:1.5 F#4:1 D4:1.5 C#4:1.5 B3:1 C4:1.5 E4:1.5 G4:1 F#4:4 B4:1.5 A#4:1.5 B4:1 D5:1.5 B4:1.5 G4:1 F#4:3 A#4:1 C#5:4 D5:1.5 C#5:1.5 B4:1 A4:1.5 F#4:1.5 D4:1 E4:1.5 G4:1.5 C5:1 Bb4:1.5 F4:1.5 Db4:1 C5:1.5 B4:1.5 A4:1 B4:1.5 G#4:1.5 D4:1 C#4:1.5 E4:1.5 A#4:1 F#4:4')),
'dreg':(ch('A2m A2m Bb2M A2m D3m Bb2M E2M E2M A2m C3M G2M D3m F2M Bb2M E2M E2M',4),seq('E4:2 F4:1 E4:1 C4:3 A3:1 Bb3:2 D4:1 F4:1 E4:4 F4:2 A4:1 G4:1 F4:2 D4:2 E4:3 D4:1 B3:4 A4:2 B4:1 C5:1 C5:2 G4:2 B4:2 A4:1 G4:1 A4:2 F4:2 A4:1 C5:1 F5:2 D5:2 Bb4:2 B4:3 C5:1 G#4:4')),
'king':(ch('C3m G2m Ab2M Eb3M F2m C3m D3d G2M C3m Bb2M Ab2M G2M',4),seq('G4:3 C5:1 D5:2 Bb4:2 C5:3 Ab4:1 G4:4 Ab4:2 C5:1 F5:1 Eb5:3 D5:1 C5:2 Ab4:2 B4:4 Eb5:3 G5:1 F5:2 D5:2 C5:1 Eb5:1 Ab5:2 G5:2 B4:2')),
'sevrin':(ch('F#3m F#3m D3M D3M A2M E3M C#3M C#3M F#3m A3M D3M B2m G3M G3M C#3M C#3M D3M E3M F#3m F#3m D3M E3M A3M A3M',4),seq('C#5:2 F#5:2 G#5:1 A5:1 C#5:2 D5:2 F#5:2 A5:3 G#5:1 E5:2 A5:2 G#5:1 F#5:1 E5:2 F5:4 C#5:4 F#5:2 A5:2 C#6:3 B5:1 A5:2 F#5:2 D6:3 C#6:1 B5:2 G5:2 D5:4 C#5:2 F5:2 G#5:4 A5:2 F#5:2 B5:2 G#5:2 C#6:3 B5:1 A5:4 D6:2 A5:2 E6:3 D6:1 C#6:4 E5:4')),
}
BP={'orm':(88,64),'brannoch':(108,64),'ysgrim':(152,96),'vessa':(300,168),'aun':(120,70),'gorrum':(58,40),'morwen':(126,72),'halvard':(132,80),'ixil':(124,64),'dreg':(96,64),'king':(80,48),'sevrin':(152,96)}
def st(k): c,m=TH[k]; b,n=BP[k]; assert abs(sum(d for _,d in c)-n)<1e-6 and abs(sum(d for _,d in m)-n)<1e-6,(k,sum(d for _,d in c),sum(d for _,d in m),n); return Song(b,n),c,m
@song
def orm(): # a shut gate: low brass, marching low strings, war drums
    s,c,m=st('orm'); s.line(brass,m,g=.62,pan=-.15); s.line(brass,m,tr=-12,g=.4,pan=.2); s.line(stac,arp(c,[0,0,3,0,2,0,3,1],.5),tr=0,g=.5,pan=.25); s.line(sub,roots(c),g=.55,rev=.05); s.pad(strings,c,g=.13,tr=12)
    s.hits(taiko,'9..5..7.9..5.77.',.5,g=.75); s.hits(frame,'..4...4...4..434',.5,g=.3,pan=.4)
    s.pad(choir,c,g=.2,tr=12,L='b',vow='o'); s.line(brass,m,tr=12,g=.4,L='b',pan=.1); s.line(stac,arp(c,[0,3,2,3,4,3,2,3],.25),tr=12,g=.4,L='b',pan=-.35); s.hits(taiko,'..6.6...8...6.68',.5,g=.55,L='b'); s.hits(snare,'..3.6.3...3.6.66',.25,g=.3,L='b'); return s,hall(2.4,3600)
@song
def brannoch(): # great bells over a tolling pulse, four notes he cannot finish
    s,c,m=st('brannoch'); s.line(bell,m,g=.42,rev=.6); 
    for i in range(16): s.put(bell(hz(c[i][0][0]-12),4,.9,.55),i*4,0,.5,.6); 
    s.line(strings,m,tr=-12,g=.34,pan=-.3); s.line(stac,arp(c,[0,3,4,3,5,3,4,3],.5),g=.42,pan=.3); s.line(sub,roots(c),g=.45,rev=.05); s.pad(strings,c,g=.13); s.hits(lambda v:timp(hz('E2'),v),'9.......9...5.5.',.5,g=.6); s.hits(tick,'5.3.5.3.',.5,g=.25,pan=.5)
    s.line(bell,arp(c,[3,5,4,5],1),tr=12,g=.16,L='b',pan=.4,dec=2.); s.line(brass,m,tr=-12,g=.5,L='b'); s.pad(choir,c,g=.2,tr=12,L='b'); s.line(stac,arp(c,[0,2,3,4,5,4,3,2],.25),tr=12,g=.38,L='b',pan=-.4); s.hits(taiko,'9.5.7.5.9.5.7.77',.5,g=.6,L='b'); return s,hall(3.4,4200)
@song
def ysgrim(): # a lament in six, harp like water, solo cello
    s,c,m=st('ysgrim'); s.line(cello,m,tr=-12,g=.36,pan=-.1,rev=.45); s.line(harp,arp(c,[0,2,3,4,3,2],1),g=.55,pan=.35,rev=.5,tr=0); s.pad(strings,c,g=.15,tr=12); s.line(sub,roots(c,0),g=.4,rev=.05); s.hits(lambda v:taiko(v,50),'9..4..7..4.5',1,g=.6); s.hits(shak,'5.35.3',1,g=.5,pan=.5)
    s.line(strings,m,g=.42,L='b',pan=.2); s.pad(choir,c,g=.24,tr=12,L='b',vow='a'); s.line(stac,arp(c,[0,3,2,3,4,3,5,3,4,3,2,3],.5),tr=12,g=.36,L='b',pan=-.4); s.line(brass,roots(c,0),g=.35,L='b'); s.hits(taiko,'8.58.58.5868',1,g=.6,L='b'); s.hits(snare,'...5.....5.3',1,g=.4,L='b'); return s,hall(3.2,3400,4)
@song
def vessa(): # seven-beat hunt: plucked strings, flute, hand drums
    s,c,m=st('vessa'); s.line(flute,m,g=.55,pan=.1,rev=.4); s.line(pizz,arp(c,[0,2,3,2,4,3,2],1),tr=12,g=.55,pan=-.35,rev=.3); s.line(pizz,arp(c,[0,0,1,1,0,2,1],1),g=.6,pan=.2); s.hits(frame,'9.6.7.4',1,g=.5,pan=.15); s.hits(shak,'5353535',1,g=.5,pan=-.5); s.pad(strings,c,g=.09,tr=12)
    s.line(strings,m,tr=-12,g=.4,L='b',pan=-.2,a=.05); s.line(stac,arp(c,[0,3,4,3,5,4,3],1),tr=12,g=.42,L='b',pan=.4); s.line(harp,arp(c,[5,4,3,5,4,3,2],1),tr=12,g=.35,L='b',pan=-.5); s.hits(taiko,'9...8.5',1,g=.55,L='b'); s.hits(snare,'..3.6.35',.5,g=.22,L='b',end=168); s.line(sub,roots(c),g=.4,L='b',rev=.05); return s,hall(1.9,5200,5)
@song
def aun(): # clockwork in five, every phrase answered late by its own ghost
    s,c,m=st('aun'); s.line(mbox,m,g=.62,pan=-.45,rev=.3); s.line(mbox,m,at=2.5,tr=-12,g=.42,pan=.5,rev=.6); s.hits(tick,'9',1,g=.35,pan=-.2); s.hits(lambda v:tick(v,1500),'..5..',.5,g=.25,pan=.4); s.pad(strings,c,g=.16,tr=12); s.line(pizz,arp(c,[0,2,3,1,2],1),g=.6,pan=.1); s.line(sub,roots(c),g=.35,rev=.05)
    s.line(strings,m,g=.38,L='b',pan=-.4); s.line(strings,m,at=2.5,tr=0,g=.26,L='b',pan=.5,rev=.7); s.line(stac,arp(c,[0,2,3,4,3,2,3,4,5,3],.5),tr=12,g=.4,L='b',pan=.2); s.pad(choir,c,g=.18,tr=12,L='b',vow='u'); s.hits(taiko,'9..6..8.5.',.5,g=.6,L='b'); s.hits(lambda v:bell(hz('C#6'),.2,v,3.),'5....',1,g=.3,L='b'); return s,hall(2.8,5000,6)
@song
def gorrum(): # a hill getting up: huge slow drums, throat voices
    s,c,m=st('gorrum'); s.line(brass,m,tr=-12,g=.62,rev=.4); s.pad(choir,c,g=.27,vow='o'); s.line(growl,[(n,1) for n,d in roots(c,-1) for _ in range(int(d))],g=.42,rev=.1); s.hits(lambda v:taiko(v,44),'9...6...9..56...',.5,g=1.05,rev=.5); s.hits(lambda v:clank(v,130),'....4.......4.3.',.5,g=.35,rev=.6,pan=.4); s.line(strings,roots(c,0),g=.3)
    s.line(brass,m,g=.5,L='b'); s.line(choir,m,tr=12,g=.36,L='b',vow='a'); s.line(stac,arp(c,[0,0,3,0,2,0,3,0],.25),tr=0,g=.5,L='b',pan=.3); s.hits(lambda v:taiko(v,64),'..5.5.7...5.5757',.25,g=.6,L='b',pan=-.2); s.hits(snare,'....7.......7..5',.25,g=.3,L='b'); return s,hall(3.8,2800,7)
@song
def morwen(): # a lullaby waltz that will not let you sleep
    s,c,m=st('morwen'); s.line(mbox,m,g=.66,pan=.15,rev=.5); s.line(mbox,m,tr=12,g=.14,pan=-.4,rev=.7)
    for i,(n,d) in enumerate(c): s.put(pizz(hz(n[0]-12),1,.9),i*3,-.2,.6); [s.put(pizz(hz(q),1,.6),i*3+k,.3,.4) for k in (1,2) for q in n[1:]]
    s.pad(choir,c,g=.2,tr=12,vow='u'); s.pad(strings,c,g=.1,tr=12)
    s.line(strings,m,g=.44,L='b',pan=-.2); s.line(flute,arp(c,[3,4,5,4,3,2],.5),tr=12,g=.26,L='b',pan=.5); s.pad(choir,c,g=.2,tr=12,L='b',vow='a'); s.line(sub,roots(c),g=.45,L='b',rev=.05); s.hits(taiko,'9.55.5',.5,g=.55,L='b'); s.hits(snare,'..4343',.5,g=.25,L='b'); s.line(stac,arp(c,[0,2,3,4,3,2],.5),g=.36,L='b',pan=.3); return s,hall(3.4,4600,8)
@song
def halvard(): # a duel at court: harpsichord and strings with a tango's bite
    s,c,m=st('halvard'); s.line(cello,m,g=.3,pan=-.15,a=.03); s.line(harpsi,arp(c,[0,2,3,4,3,2,3,4],.25),g=.34,pan=.4,rev=.2)
    for i,(n,d) in enumerate(c): [s.put(pizz(hz(n[k]-12),.5,1),i*4+b,0,.75) for b,k in ((0,0),(1.5,0),(2,2),(3,0),(3.5,2))]; [s.put(stac(hz(q),.2,.8),i*4+b,.2,.24) for b in (0,1.5,3) for q in n]
    s.hits(tick,'7..57.5.',.5,g=.35,pan=-.5); s.hits(frame,'8..6..7.',.5,g=.3)
    s.line(strings,m,tr=-12,g=.4,L='b',pan=.2,a=.04); s.line(stac,arp(c,[3,4,5,4,3,4,2,3],.25),tr=12,g=.4,L='b',pan=-.4); s.line(brass,roots(c,0),g=.32,L='b'); s.hits(taiko,'9..7..8.',.5,g=.55,L='b'); s.hits(snare,'5.335.3355335.53',.25,g=.26,L='b'); s.pad(choir,c,g=.13,tr=12,L='b'); return s,hall(1.8,5200,9)
@song
def ixil(): # many legs: scuttling plucks, wooden clicks, sour strings
    s,c,m=st('ixil'); s.line(pizz,arp(c,[0,1,2,1,3,1,2,0],.25),tr=12,g=.5,pan=-.4); s.line(pizz,arp(c,[3,2,4,3,5,4,3,2],.25),at=.125,tr=12,g=.24,pan=.6); s.line(flute,m,tr=-12,g=.5,pan=.1,rev=.5); s.hits(lambda v:tick(v,1100),'9..7..5.',.5,g=.5); s.hits(lambda v:tick(v,3100),'35323533',.25,g=.35,pan=.6); s.pad(strings,[(n+[n[0]+13],d) for n,d in c],g=.1,tr=12); s.line(sub,roots(c,0),g=.4,rev=.05)
    s.line(strings,m,g=.4,L='b',pan=-.2); s.line(cello,m,tr=-12,g=.24,L='b'); s.line(stac,arp(c,[0,3,1,3,2,3,1,3],.25),tr=12,g=.4,L='b',pan=.3); s.hits(taiko,'9..8..7.9..8.77.',.5,g=.6,L='b'); s.hits(shak,'7353735373537373',.25,g=.6,L='b'); s.pad(choir,c,g=.15,tr=12,L='b',vow='u'); return s,hall(2.6,3600,10)
@song
def dreg(): # chains and iron, a riff that drags
    s,c,m=st('dreg')
    for i,(n,d) in enumerate(c): [s.put(growl(hz(n[k]-12+o),l*s.b*.9,.9),i*4+b,0,.62,.08) for b,l,k,o in ((0,.75,0,0),(.75,.25,0,0),(1,.5,2,0),(1.5,.5,0,0),(2,.75,0,0),(2.75,.25,0,1),(3,.5,0,0),(3.5,.5,2,0))]
    s.hits(clank,'9...5...8..4.5..',.5,g=.5,rev=.45,pan=-.3); s.hits(lambda v:clank(v,690),'..3...4...3.3.4.',.5,g=.35,rev=.5,pan=.5); s.hits(taiko,'9..5.9..',.5,g=.8); s.line(cello,m,tr=-12,g=.32,rev=.5); s.pad(strings,c,g=.09,tr=12)
    s.line(brass,m,tr=-12,g=.5,L='b'); s.line(strings,m,g=.34,L='b'); s.line(stac,arp(c,[0,0,3,0,4,0,3,2],.25),tr=12,g=.38,L='b',pan=.4); s.hits(snare,'....9..3....9.35',.25,g=.42,L='b'); s.hits(taiko,'..7.7.....7.7.77',.25,g=.5,L='b'); s.pad(choir,c,g=.15,tr=12,L='b',vow='o'); return s,hall(2.6,3800,11)
@song
def king(): # pipe organ and a court of voices
    s,c,m=st('king'); s.pad(organ,c,g=.42,tr=12,rev=.6,spread=.4); s.line(organ,roots(c),g=.8,rev=.5); s.line(organ,m,g=.4,rev=.6); s.line(stac,arp(c,[0,2,3,2,4,2,3,2],.5),tr=0,g=.45,pan=.3); s.hits(lambda v:timp(hz('C2'),v),'9.....5.8...5.55',.5,g=.7); s.pad(choir,c,g=.13,tr=12,vow='u')
    s.line(choir,m,g=.42,L='b',vow='a',a=.1); s.line(brass,m,tr=-12,g=.52,L='b'); s.line(organ,arp(c,[3,4,5,6,5,4,3,2],.25),tr=0,g=.2,L='b',pan=-.4); s.line(stac,arp(c,[0,3,4,3,5,3,4,3],.25),tr=12,g=.38,L='b',pan=.4); s.hits(taiko,'9..69.6.9..69.77',.5,g=.65,L='b'); s.hits(lambda v:bell(hz('C4'),1,v),'8.......',1,g=.35,L='b',rev=.7); return s,hall(4.2,4200,12)
@song
def sevrin(): # everything at once, and at the end a way up into the light
    s,c,m=st('sevrin'); s.line(strings,m,g=.42,pan=-.15,a=.06); s.line(stac,arp(c,[0,2,3,2,4,2,3,2],.5),tr=12,g=.48,pan=.35); s.pad(choir,c,g=.17,tr=12,vow='u'); s.line(sub,roots(c),g=.5,rev=.05); s.line(harp,arp(c,[3,4,5,4],1),tr=12,g=.4,pan=-.5); s.hits(taiko,'9..6..8.9..6.7.7',.5,g=.65); s.hits(shak,'5353',.5,g=.45,pan=.5)
    s.line(choir,m,g=.36,L='b',vow='a',a=.08); s.line(brass,m,tr=-12,g=.52,L='b'); s.line(stac,arp(c,[3,4,5,4,6,5,4,3],.25),tr=0,g=.4,L='b',pan=-.35); s.hits(snare,'5...7.3.5.3.7.57',.25,g=.32,L='b'); s.hits(taiko,'..5.6...5.6.7.77',.25,g=.45,L='b'); s.hits(lambda v:bell(hz('F#5'),1,v,1.5),'7...',2,g=.2,L='b',rev=.6); s.hits(lambda v:timp(hz('F#2'),v),'8.......7...5.5.',.5,g=.5,L='b'); return s,hall(3.2,4800,13)
# --------------------------------------------------------------------------- quiet versions for the painted scenes
LEAD={'orm':(cello,0,.3),'brannoch':(bell,0,.3),'ysgrim':(cello,-12,.34),'vessa':(flute,-12,.5),'aun':(mbox,0,.55),'gorrum':(choir,12,.42),'morwen':(mbox,0,.6),'halvard':(cello,-12,.3),'ixil':(flute,-12,.5),'dreg':(cello,-12,.3),'king':(organ,-12,.36),'sevrin':(cello,-12,.32)}
def cutto(sq,n):
    o=[]; t=0
    for a,d in sq:
        if t>=n-1e-6: break
        d=min(d,n-t); o.append((a,d)); t+=d
    return o
def quiet(k):
    c,m=TH[k]; b,n=BP[k]; bar=c[0][1]; nb=8 if k!='gorrum' else 6; n=bar*nb; c=cutto(c,n); m=cutto(m,n); ins,tr,g=LEAD[k]; s=Song(max(b*n*0+n/30*60,b*.42),n); sp=bar/ (6 if bar in (3,6) else 8 if bar==4 else 7 if bar==7 else 5)
    s.pad(strings,c,g=.13,tr=0,a=.8,r=1.4,rev=.7); s.pad(choir,c,g=.13,tr=12 if k!='gorrum' else 0,vow='u',a=.8,r=1.2,rev=.8); s.line(harp,arp(c,[0,2,3,4,5,4,3,2],sp),g=.32,pan=.3,rev=.7); s.line(ins,m,tr=tr,g=g,rev=.7,pan=-.1); s.line(sub,roots(c,0 if k not in('orm','gorrum') else 0),g=.16,rev=.2); return s,hall(4.4,3000,20)
def prologue():
    c=ch('F#3m D3M A2M E3M F#3m D3M B2m C#3M',4); m=TH['sevrin'][1]; m=cutto(m,32); s=Song(58,32); s.pad(strings,c,g=.16,a=.9,r=1.4,rev=.7); s.pad(choir,c,g=.15,tr=12,vow='u',a=.9,r=1.2,rev=.8); s.line(cello,m,tr=-12,g=.32,rev=.6); s.line(harp,arp(c,[0,2,3,4,5,4,3,2],.5),g=.3,pan=.35,rev=.7); s.hits(lambda v:bell(hz('F#3'),1,v,.6),'7.......',1,g=.4,rev=.8); s.hits(lambda v:taiko(v,46),'6.......4.......',1,g=.7,rev=.7); return s,hall(4.6,3000,21)
def epilogue():
    c=ch('D3M A2M B2m G2M D3M F#3m G3M A2M',4); m=seq('A4:2 D5:2 E5:1 F#5:1 A4:2 D5:3 F#5:1 B4:4 A4:2 D5:2 F#5:3 E5:1 D5:1 E5:1 G5:2 F#5:2 E5:2'); s=Song(84,32); s.line(flute,m,g=.5,rev=.5); s.line(strings,m,tr=-12,g=.4,pan=-.3); s.pad(strings,c,g=.17,tr=12); s.pad(choir,c,g=.15,tr=12); s.line(harp,arp(c,[0,2,3,4,5,4,3,2],.5),tr=0,g=.5,pan=.4,rev=.5); s.line(brass,roots(c,0),g=.3); s.line(sub,roots(c),g=.35,rev=.05); s.hits(taiko,'8...5.5.',.5,g=.5); s.hits(lambda v:bell(hz('D6'),1,v,2.),'5...',1,g=.2); s.hits(shak,'5353',.5,g=.5,pan=.5); return s,hall(3,5200,22)
def cans(): # a chapel, and then somehow an elevator
    c=ch('D3M7 B2m7 E3m7 A2 D3M7 B2m7 G3M7 A2'.replace('A2','A27'),4); c=[(n,4) for n in ([50,54,57,61],[47,50,54,57],[52,55,59,62],[45,49,52,55],[50,54,57,61],[47,50,54,57],[55,59,62,66],[45,49,52,55])]; m=seq('F#5:1.5 E5:.5 C#5:1 A4:1 B4:1.5 D5:.5 F#5:2 G5:1.5 F#5:.5 E5:1 B4:1 C#5:3 r:1 F#5:1.5 A5:.5 F#5:1 C#5:1 D5:1.5 B4:.5 A4:2 B4:1 D5:1 F#5:1 A5:1 G5:1 E5:1 C#5:2'); s=Song(112,32)
    for i,(n,d) in enumerate(c): [s.put(organ(hz(q+12),.32,.7,.2),i*4+b,.2,.3,.25) for b in (0,1.5,2.5,3.5) for q in n]; [s.put(pizz(hz(n[k]-12),.6,1),i*4+b,0,.9,.1) for b,k in ((0,0),(1.5,2),(2,2),(3.5,0))]
    s.line(mbox,m,g=.6,pan=-.1); s.hits(shak,'7355',.5,g=.8,pan=.4); s.hits(lambda v:tick(v,1700),'7..7..7...7.7...',.5,g=.45,pan=-.4); s.put(choir(hz('D4'),7*.5,.8,'a'),0,-.3,.5,.9); s.put(choir(hz('F#4'),7*.5,.8,'a'),0,.3,.5,.9); return s,hall(1.8,5200,23)
OUT='/home/claude/make/music/'
def render(j):
    k,kind=j; import soundfile as sf; s,ir=(S[k]() if kind=='war' else quiet(k) if kind=='lore' else {'prologue':prologue,'epilogue':epilogue,'cans':cans}[k]()); o=s.out(ir); lay=['a','b'] if kind=='war' else ['a']; 
    q=np.fft.rfftfreq(s.n,1/SR)+1e-9; lo=1/(1+(120/q)**2); hi=1/(1+(1700/q)**2); G=(10**(-6.5/20)+(1-10**(-6.5/20))*lo)*(1+.85*hi)/np.sqrt(1+(42/q)**6)   # less rumble, more presence: this plays on a phone
    o={l:np.fft.irfft(np.fft.rfft(o[l],axis=1)*G,n=s.n,axis=1) for l in lay}; tot=sum(o[l] for l in lay)
    R=lambda x:np.sqrt((x**2).mean()); g=(.155 if kind=='war' else .1)/R(tot); info={'dur':s.n/SR}
    for l in lay:
        y=o[l]*g; y=np.tanh(y*1.05)/1.05; n=k if kind!='lore' else k+'L'; n+={'a':'','b':'2'}[l]; sf.write(OUT+n+'.wav',y.T,SR); info[n]=(round(float(R(y)),3),round(float(abs(y).max()),2))
    return k+('L' if kind=='lore' else ''),info
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); J=[(k,'war') for k in S]+[(k,'lore') for k in TH]+[(k,'x') for k in('prologue','epilogue','cans')]; J=[j for j in J if not sys.argv[1:] or j[0] in sys.argv[1:]]
    with ProcessPoolExecutor(2) as ex: r=dict(ex.map(render,J))
    f=OUT+'info.json'; q=json.load(open(f)) if os.path.exists(f) else {}; q.update(r); json.dump(q,open(f,'w'))
    for k,v in r.items(): print(k,round(v['dur'],1),{a:b for a,b in v.items() if a!='dur'})
