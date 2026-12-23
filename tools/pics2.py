from pics import *
@scene
def orm0(c,f):
    sky(c,'#2a2440','#5a3c58','#b86a4c','#e8a05a'); clouds(c,130,50,11,'#2c2240',4,.6,1.5); r=R(4); glow(c,980,420,360,'#ffbf6a',.5); ridge(c,430,60,'#6a4350',4,'#4a3040'); 
    grad(c,520,H,[(0,'#4e3a36'),(1,'#241a20')]); c.move_to(0,600); c.curve_to(300,520,600,590,820,540); c.line_to(880,560); c.curve_to(700,630,380,600,100,660); c.line_to(0,660); fill(c,'#a8764c')
    f.rectangle(770,270,330,290); fill(f,'#5b4030'); poly(f,[(735,285),(850,130),(1040,130),(1140,285)],'#33222a'); poly(f,[(735,285),(850,130),(865,130),(760,285)],'#c97a4a'); f.rectangle(1010,90,40,90); fill(f,'#3d2a2c')
    for x in (795,1015): f.rectangle(x,340,60,64); fill(f,'#ffd27a'); f.rectangle(x+28,340,4,64); fill(f,'#5b4030'); glow(f,x+30,372,70,'#ffc060',.5,C.OPERATOR_ATOP)
    f.rectangle(885,360,100,200); fill(f,'#ffe09a'); cape(f,935,560,178,'#4a3020','#8a5a30',-1,hood=False,wide=1.4); glow(c,935,470,360,'#ffb04e',.9); poly(f,[(885,560),(985,560),(1060,640),(760,640)],'#e8a458',.7)
    for i,(x,h) in enumerate(((60,120),(130,136),(205,118),(290,140),(375,128),(470,146),(570,150),(660,158))): (cape if i%2 else lambda c,x,y,h,k,m,s,**q:man(c,x,y,h,k,m,s,.05,(((-.1,.14),(-.02,.24)),((.12,.1),(.18,.2))),skirt=1))(f,x,622-(i%3)*8,h,'#241822','#ffb868',1)
@scene
def orm1(c,f):
    sky(c,'#191a2e','#33304c','#5a4a5c'); clouds(c,120,60,10,'#101122',9,.6,1.6); ridge(c,420,70,'#2e2c46',6,'#22203a')
    c.rectangle(150,60,900,560); fill(c,'#3f3a4a'); [(c.rectangle(150+i*75-(j%2)*37,60+j*42,72,39),fill(c,['#484254','#3a3546','#524a5a'][(i*7+j*3)%3])) for i in range(13) for j in range(14)]
    c.move_to(360,620); c.line_to(360,270); c.curve_to(360,90,840,90,840,270); c.line_to(840,620); fill(c,'#1b1720'); [(c.rectangle(376+i*58,170+abs(i-3.5)*22,50,470),fill(c,'#5d4632' if i%2 else '#6b523a')) for i in range(8)]; [(c.rectangle(360,y,480,20),fill(c,'#2b2730')) for y in (290,450)]; glow(c,600,620,430,'#ff9a48',.4)
    grad(c,585,H,[(0,'#2a2630'),(1,'#0f0d14')]); x=600; cape(f,x,632,400,'#54483a','#e8ae66',1,hood=False,wide=1.35); poly(f,[(x-34,280),(x-34,205),(x+34,205),(x+34,280)],'#4a4032'); poly(f,[(x-30,225),(x-96,150),(x-30,204)],'#d9c9a4'); poly(f,[(x+30,225),(x+96,150),(x+30,204)],'#d9c9a4'); f.rectangle(x-26,236,52,8); fill(f,'#ffb347'); glow(f,x,240,60,'#ffb347',.6,C.OPERATOR_ATOP)
    poly(f,[(x-22,340),(x+22,340),(x+18,600),(x,634),(x-18,600)],'#b9b2a3'); poly(f,[(x+4,340),(x+22,340),(x+18,600),(x+2,630)],'#e8e0cc'); f.rectangle(x-70,325,140,18); fill(f,'#d9a441'); f.rectangle(x-9,270,18,60); fill(f,'#5b3a22')
@scene
def brannoch0(c,f):
    sky(c,'#5a86b8','#a8c4d8','#ffe2b0','#f0b878'); clouds(c,120,45,12,'#fff6e4',4,.6,1.5); glow(c,600,240,520,'#fff0c4',.8); ridge(c,350,50,'#94a8b8',5,'#8898a8')
    for i in range(4): town(c,-20,1220,440+i*46,['#c9b8a8','#d8bfa0','#c8a88a','#b8906c'][i],['#8a6a70','#9a5a50','#a85a44','#8e4634'][i],i+3,'#fff0b0',.12,1.1+i*.2)
    c.rectangle(486,150,34,400); fill(c,'#8f7d6e'); c.rectangle(680,150,34,400); fill(c,'#b8a48e'); poly(c,[(450,165),(600,30),(750,165)],'#7a4a48'); poly(c,[(600,30),(750,165),(640,165)],'#a8655a')
    b=lambda c:(c.move_to(510,430),c.curve_to(545,380,530,200,600,190),c.curve_to(670,200,655,380,690,430),c.close_path()); b(f); fill(f,'#b07a2c'); f.save(); b(f); f.clip(); f.rectangle(618,180,80,260); fill(f,'#e8b858'); f.rectangle(500,300,200,10); fill(f,'#7d5218'); f.restore(); f.rectangle(502,424,196,16); fill(f,'#8f6220'); disc(f,600,448,17,'#5d3f14')
    for q in (170,240,310): c.arc(600,330,q,0,7); c.set_line_width(5); c.set_source_rgba(*h2('#fff3cc',.4)); c.stroke()
    man(f,395,634,150,'#e8e0dc','#fff',1,.02,(((-.1,.14),(-.08,.3)),((.13,.1),(.24,.12))),skirt=1.5,hat='hair',hatk='#5a3020'); man(f,470,634,158,'#33405e','#ffe6b0',-1,-.02,(((-.13,.1),(-.24,.12)),((.1,.14),(.08,.3))))
    r=R(5); [man(f,x,636,r.uniform(100,124),'#5a4450','#ffe6b0',1 if x<430 else -1,0,(((-.1,-.08),(-.14,-.24)),((.1,-.08),(.14,-.24))),skirt=i%2) for i,x in enumerate((90,150,215,280,790,850,915,980,1050,1110))]
@scene
def brannoch1(c,f):
    sky(c,'#1c2438','#3a4660','#5f6a80'); clouds(c,140,55,10,'#161c2e',5,.6,1.6); [town(c,-20,1220,440+i*50,['#3f4860','#363e54','#2c3346'][i],['#2c3348','#252b3e','#1c2132'][i],i+3,None,0,1.2+i*.2) for i in range(3)]; grad(c,545,H,[(0,'#4a5268'),(1,'#1f2434')])
    c.rectangle(300,120,30,440); fill(c,'#20263a'); c.rectangle(486,120,30,440); fill(c,'#20263a'); poly(c,[(270,132),(408,20),(546,132)],'#181d2c'); c.move_to(330,390); c.curve_to(362,345,350,175,408,165); c.curve_to(466,175,454,345,486,390); c.close_path(); fill(c,'#54503f'); c.rectangle(322,384,172,14); fill(c,'#3a3830'); glow(c,1080,420,300,'#c2a08a',.4)
    for i in range(11): x=560+i*58; y=606-i*11; h=118-i*8; (cape if i%3 else lambda c,x,y,h,k,m,s:man(c,x,y,h,k,m,s,.05,(((-.1,.14),(-.04,.28)),((.1,.14),(.06,.3))),(((-.08,.24),(-.13,.47)),((.08,.23),(.12,.47))),skirt=1))(f,x,y,h,'#141826','#8a93a8',1)
    cape(f,180,636,330,'#1c2436','#6f7c96',1,hood=False,wide=1.3); poly(f,[(122,372),(148,262),(212,262),(238,372)],'#8a6a30'); poly(f,[(190,262),(212,262),(238,372),(206,372)],'#c99a45'); f.rectangle(116,366,128,12); fill(f,'#6d5122'); glow(f,214,452,120,'#ff9a45',.9); disc(f,214,452,10,'#ffe9b8')
@scene
def ysgrim0(c,f):
    sky(c,'#16202e','#2c3e4e','#4f6a72'); clouds(c,130,60,14,'#0e1620',4,.7,1.7); r=R(3)
    for _ in range(300): x,y=r.uniform(0,W+80),r.uniform(0,470); c.set_line_width(1.5); c.move_to(x,y); c.line_to(x-14,y+42); c.set_source_rgba(*h2('#a8c4cc',.35)); c.stroke()
    ridge(c,360,60,'#2f4450',5,'#263a46'); grad(c,430,H,[(0,'#5a7f86'),(.4,'#2f5560'),(1,'#122a34')]); glow(c,640,350,360,'#b8dce0',.4)
    for i in range(15): x,y=r.uniform(60,1140),r.uniform(445,520); c.set_line_width(3); [ (c.move_to(x+z*4,y),c.curve_to(x+z*14,y-12,x+z*8,y-26,x+z*20,y-36),c.set_source_rgba(*h2('#1a2c36')),c.stroke()) for z in (-1,1)]; disc(c,x,y+2,7,'#1a2c36'); reflect(c,x,y+10,30,'#a8ced0',.4,16)
    stag(f,560,760,400,'#2a3f4a','#b9dadb',1,0,False); f.save(); f.set_operator(C.OPERATOR_CLEAR); f.rectangle(0,590,W,60); f.fill(); f.restore()
    r=R(8); [ (f.set_line_width(r.uniform(3,7)),f.move_to(x,y),f.curve_to(x+40,y-13,x+80,y+13,x+r.uniform(110,190),y),f.set_source_rgba(*h2(k)),f.stroke()) for x,y,k in [(r.uniform(-60,1100),r.uniform(520,632),r.choice(['#3f6a74','#79a6ac','#1d3d48','#cfe6e6'])) for _ in range(90)]]
@scene
def ysgrim1(c,f):
    sky(c,'#4a4a55','#8a7f78','#c9a884','#b08a68'); clouds(c,110,40,8,'#6a6260',4,.5,1.5); glow(c,860,330,330,'#ffe0b0',.6); disc(c,860,330,26,'#e8c49a'); ridge(c,400,30,'#8f7664',5,'#7d6656'); grad(c,430,H,[(0,'#a98a6c'),(1,'#5a4638')]); r=R(6)
    P=[(r.uniform(-50,1250),430+r.uniform(0,1)**1.6*215) for _ in range(150)]
    for x,y in P:
        z=(y-420)/220; c.set_line_width(1+4*z); c.move_to(x,y); a=r.uniform(0,6.3)
        for _ in range(3): x+=math.cos(a)*75*z; y+=math.sin(a)*20*z; c.line_to(x,y); a+=r.uniform(-1.3,1.3)
        c.set_source_rgba(*h2('#4a382e',.75)); c.stroke()
    poly(c,[(200,520),(420,515),(385,560),(240,562)],'#4a3628'); c.set_line_width(7); c.move_to(310,520); c.line_to(325,400); c.set_source_rgba(*h2('#4a3628')); c.stroke()
    stag(f,690,612,400,'#2d3f48','#ffdca8',1,-.03); f.save(); f.translate(690,614); f.scale(1,.12); f.arc(-10,0,210,0,7); f.restore(); fill(f,'#3a2c26',.55)
@scene
def vessa0(c,f):
    sky(c,'#7a9a6a','#b9c890','#f0e0a8'); glow(c,820,200,420,'#fff3c0',.8); 
    for i in range(16): tree(c,40+i*78,430,300,'#7f9468',i+3,3)
    clouds(c,150,40,16,'#a9bd7a',4,.45,1.2); grad(c,420,H,[(0,'#8a9a56'),(1,'#46552c')]); r=R(4)
    for i in range(16): x,y=r.uniform(40,1160),r.uniform(450,560); tree(c,x,y,60+(y-440)*.5,'#4a5a2c',i,2); [disc(c,x+r.normal()*9,y-34-(y-440)*.2+r.normal()*8,5,'#9fc056') for _ in range(7)]
    x=470; lit(f,lambda c:(c.move_to(x-120,632),c.curve_to(x-150,520,x-90,420,x-18,400),c.curve_to(x+40,392,x+70,440,x+86,500),c.curve_to(x+110,560,x+110,600,x+130,632),c.close_path()),'#2f5a44','#cfe39a',(-7,3)); disc(f,x+34,360,40,'#d8b088'); f.arc(x+24,352,45,pi*.75,pi*1.95); f.curve_to(x+20,360,x-20,430,x-46,470); f.curve_to(x-60,430,x-40,380,x-14,380); fill(f,'#8f3a20')
    f.set_line_cap(C.LINE_CAP_ROUND); f.set_line_width(26); f.move_to(x+40,440); f.line_to(x+130,510); f.line_to(x+205,570); f.set_source_rgba(*h2('#3f7257')); f.stroke(); disc(f,x+210,574,15,'#d8b088'); tree(f,x+262,632,120,'#4a5a2c',4,2); [disc(f,x+262+a,572+b,9,'#b4d463') for a,b in ((-14,0),(10,-14),(20,6),(-4,-22))]
    for i,(a,b,q) in enumerate(((760,600,.2),(815,618,-.2),(880,598,.1),(700,622,-.1))): f.save(); f.translate(a,b); f.rotate(q); f.rectangle(-26,-15,52,30); fill(f,'#f4e8cc'); poly(f,[(-26,-15),(0,5),(26,-15)],'#d9c49a'); disc(f,0,3,5,'#a8323a'); f.restore()
@scene
def vessa1(c,f):
    sky(c,'#0f1c1e','#1d3634','#35544a'); glow(c,300,240,300,'#8fc0a0',.45); [tree(c,20+i*88,560,520,'#12262a',i+20,4) for i in range(15)]; grad(c,540,H,[(0,'#1c302c'),(1,'#0a1414')]); r=R(4)
    for z in range(7):
        y=80+z*85; f.set_line_width(11); f.move_to(-20 if z%2 else 1220,y); f.curve_to(*( (120,y+90,200,y-60,300-z*10,y+40) if z%2 else (1100,y+90,1000,y-60,900+z*10,y+40))); f.set_source_rgba(*h2('#0b1718')); f.stroke()
    x=600; cape(f,x,650,520,'#1f4233','#ffb06a',1,wide=1.1); f.save(); f.arc(x+8,176,31,0,7); fill(f,'#c99a76'); f.arc(x-3,172,36,pi*.6,pi*1.75); f.close_path(); fill(f,'#12261f'); f.restore(); disc(f,x+2,176,3.4,'#2a1a12'); disc(f,x+22,176,3.4,'#2a1a12')
    f.set_line_cap(C.LINE_CAP_ROUND); f.set_line_width(28); [ (f.move_to(x+z*56,290),f.line_to(x+z*88,390),f.line_to(x+z*52,425),f.set_source_rgba(*h2(k)),f.stroke()) for z,k in ((-1,'#1b3a2d'),(1,'#3f6e52'))]
    f.save(); f.translate(x-52,412); f.rotate(-.12); f.rectangle(-46,-30,80,58); fill(f,'#f0dfba'); [ (f.rectangle(-38,-20+i*11,60-i%2*14,3),fill(f,'#8a7050')) for i in range(4)]; f.restore(); glow(f,x+56,405,170,'#ff9a45',.95,C.OPERATOR_ATOP); disc(f,x+56,405,14,'#fff0c4'); glow(c,x+56,405,330,'#ff8a3a',.6)
@scene
def aun0(c,f):
    sky(c,'#5a3a68','#b0606a','#f0a868','#ffd08a'); glow(c,780,280,500,'#ffe0a0',.9); disc(c,780,280,150,'#ffcf78'); clouds(c,180,60,10,'#8a4a6a',5,.5,1.4); ridge(c,470,40,'#7a4a68',5,'#5a3656')
    for q,k in ((205,'#6b3f5a'),(258,'#59344e')): c.arc(780,280,q,0,7); c.set_line_width(12); c.set_source_rgba(*h2(k)); c.stroke()
    for i in range(12): a=i*pi/6; c.set_line_width(9); c.move_to(780+math.cos(a)*214,280+math.sin(a)*214); c.line_to(780+math.cos(a)*250,280+math.sin(a)*250); c.set_source_rgba(*h2('#4a2a44')); c.stroke()
    for a,l,w in ((-pi/2-.1,190,12),(-pi/2-.75,130,16)): c.set_line_width(w); c.move_to(780,280); c.line_to(780+math.cos(a)*l,280+math.sin(a)*l); c.set_source_rgba(*h2('#3a2038')); c.stroke()
    disc(c,780,280,18,'#3a2038'); f.rectangle(0,560,W,80); fill(f,'#2a1830'); [(f.rectangle(i*150,520,18,50),fill(f,'#2a1830')) for i in range(9)]; f.rectangle(0,512,W,12); fill(f,'#3f2440'); cape(f,330,590,390,'#3b2f58','#ffcf8a',1,hood=False); poly(f,[(296,275),(364,275),(330,236)],'#c9964a'); poly(f,[(296,206),(364,206),(330,246)],'#e5b85c')
    f.set_line_width(20); f.set_line_cap(C.LINE_CAP_ROUND); f.move_to(372,330); f.line_to(430,390); f.line_to(412,440); f.set_source_rgba(*h2('#4d3f70')); f.stroke(); disc(f,410,455,24,'#e5b85c'); disc(f,410,455,17,'#fff3d4'); f.set_line_width(3); f.move_to(410,455); f.line_to(410,442); f.set_source_rgba(*h2('#3a2038')); f.stroke()
@scene
def aun1(c,f):
    sky(c,'#15142e','#2b2858','#564a86'); r=R(4); [disc(c,r.uniform(0,W),r.uniform(0,330),r.uniform(.8,2),'#e0dcff',.7) for _ in range(80)]
    for i in range(9): c.save(); c.translate(130+i*125,180+80*math.sin(i*1.9)); c.rotate(i*.7); q=26+(i*17)%34; c.arc(0,0,q,0,7); c.set_line_width(5); c.set_source_rgba(*h2('#8a7cc0',.6)); c.stroke(); c.move_to(0,0); c.line_to(0,-q*.7); c.move_to(0,0); c.line_to(q*.5,0); c.stroke(); c.restore()
    glow(c,420,330,380,'#7fa0ff',.5)
    for i in range(9): c.rectangle(i*140-40,640-i*38,1300,40); fill(c,['#33305a','#2a274e'][i%2]); c.rectangle(i*140-40,640-i*38,1300,6); fill(c,'#7a70b0')
    s,q=surf(); cape(q,395,560,330,'#6f95ec','#cfe0ff',1,hood=False); poly(q,[(366,292),(424,292),(395,258)],'#a8c4ff'); poly(q,[(366,234),(424,234),(395,266)],'#cfe0ff'); q.set_line_width(17); q.set_line_cap(C.LINE_CAP_ROUND); q.move_to(432,350); q.line_to(500,372); q.line_to(575,352); q.set_source_rgba(*h2('#8fb0ff')); q.stroke(); c.set_source_surface(s); c.paint_with_alpha(.72)
    cape(f,770,505,350,'#2c2650','#b9a8f0',-1,hood=False,tilt=.02); poly(f,[(742,220),(804,220),(773,184)],'#c9964a'); poly(f,[(742,158),(804,158),(773,192)],'#e5b85c')
@scene
def gorrum0(c,f):
    sky(c,'#3a1820','#8a2f28','#e0692f','#ffb050'); clouds(c,140,60,14,'#2a1018',4,.7,1.7); glow(c,600,470,600,'#ff7a30',.8)
    x=640; b=lambda c:(c.move_to(x-330,640),c.line_to(x-300,330),c.line_to(x-250,200),c.line_to(x-120,150),c.line_to(x-75,60),c.line_to(x+10,25),c.line_to(x+85,70),c.line_to(x+130,150),c.line_to(x+260,210),c.line_to(x+320,360),c.line_to(x+310,640),c.close_path()); lit(c,b,'#4a2f30','#e08048',(10,8))
    for a,k in ((((x-120,150),(x-40,170),(x-90,330),(x-220,300)),'#5e3c36'),(((x+40,170),(x+130,150),(x+230,260),(x+90,320)),'#3a2428'),(((x-60,330),(x+70,330),(x+40,520),(x-40,520)),'#2f1c22'),(((x-330,640),(x-300,330),(x-215,310),(x-190,640)),'#6a4238'),(((x+190,640),(x+215,320),(x+320,360),(x+310,640)),'#33202a')): poly(c,a,k)
    [ (poly(c,[(x+z*26-18,98),(x+z*26+18,94),(x+z*26+12,112),(x+z*26-14,112)],'#ffe08a'),glow(c,x+z*26,102,70,'#ffb030',.9)) for z in (-1,1)]
    town(f,-20,470,620,'#1f0f16','#14090f',5,'#ffb04a',.4,1.3); town(f,820,1220,622,'#1f0f16','#14090f',9,'#ffb04a',.4,1.3); r=R(6)
    [ (f.save(),f.translate(r.uniform(430,860),r.uniform(470,630)),f.rotate(r.uniform(0,3)),f.rectangle(-20,-14,r.uniform(24,58),r.uniform(18,40)),fill(f,'#2a141a'),f.restore()) for _ in range(34)]
    for i in range(9): X=60+i*50 if i<5 else 860+(i-5)*78; man(f,X,636,72,'#0e060a','#ff9a4a',1 if X>600 else -1,.1*(1 if X>600 else -1),(((-.13,-.08),(-.2,-.22)),((.13,-.08),(.2,-.22))),(((-.12,.18),(-.22,.36)),((.13,.2),(.12,.47))))
@scene
def gorrum1(c,f):
    sky(c,'#8aa8a8','#c9d0a8','#f0dca0'); clouds(c,130,45,10,'#fff6dc',4,.6,1.5); glow(c,300,200,400,'#fff3c4',.7); ridge(c,410,50,'#9aa878',5,'#7f9460'); grad(c,480,H,[(0,'#7f9a4c'),(1,'#3f5a2a')]); x=690
    b=lambda c:(c.move_to(x-360,620),c.curve_to(x-370,500,x-300,430,x-240,400),c.curve_to(x-220,300,x-150,240,x-70,250),c.curve_to(x-90,170,x+30,140,x+60,220),c.curve_to(x+170,230,x+260,330,x+280,440),c.curve_to(x+360,500,x+370,560,x+370,620),c.close_path()); lit(f,b,'#6f7462','#f4e8b0',(9,8))
    poly(f,[(x-70,250),(x+60,220),(x+80,330),(x-40,350)],'#7f8470'); [disc(f,x+q,268,7,'#3a3a30') for q in (-32,20)]; poly(f,[(x-240,400),(x-130,420),(x-120,610),(x-250,612)],'#5c614f'); poly(f,[(x+150,420),(x+280,440),(x+270,612),(x+140,612)],'#565b4a'); r=R(3)
    f.save(); b(f); f.clip(); [disc(f,r.uniform(x-360,x+370),r.uniform(230,620)*.5+190+r.uniform(0,120),r.uniform(12,38),r.choice(['#6f9440','#87aa4e','#567a34']),.85) for _ in range(70)]; [disc(f,r.uniform(x-340,x+350),r.uniform(400,615),r.uniform(3,6),r.choice(['#fff','#ffe27a','#f09ab0'])) for _ in range(90)]; f.restore(); disc(f,x-32,268,8,'#2f2f28'); disc(f,x+22,266,8,'#2f2f28')
    tree(f,x+170,300,150,'#5a4630',6,3); [disc(f,x+170+r.normal()*36,205+r.normal()*24,18,'#7fae4a',.9) for _ in range(20)]; f.save(); f.translate(x-150,262); f.scale(1,.45); disc(f,0,0,46,'#7a5a34'); f.restore(); [ (disc(f,x-150+q,242,12,'#e8c25a'),poly(f,[(x-140+q,238),(x-126+q,242),(x-140+q,247)],'#d8702a'),disc(f,x-147+q,239,2.4,'#222')) for q in (-22,2,26)]
    for i in range(9): X,Y,q=140+i*105,110+50*math.sin(i*2.3),10+i%3*4; c.set_line_width(4); c.move_to(X-q*2,Y-q*.6); c.curve_to(X-q,Y-q*1.3,X-q*.3,Y-q*.5,X,Y); c.curve_to(X+q*.3,Y-q*.5,X+q,Y-q*1.3,X+q*2,Y-q*.6); c.set_source_rgba(*h2('#3a4038')); c.stroke()
def wings(c,x,y,s,k='#b48fb8',k2='#8c7596',e='#f0e2c4',flap=1):
    for z in (-1,1):
        c.move_to(x,y); c.curve_to(x+z*s*.3,y-s*.8*flap,x+z*s*1.05,y-s*.95*flap,x+z*s*1.1,y-s*.45*flap); c.curve_to(x+z*s*1.05,y-s*.02,x+z*s*.5,y+s*.12,x,y+s*.08); fill(c,k); c.move_to(x,y); c.curve_to(x+z*s*.5,y+s*.05,x+z*s*.85,y+s*.35,x+z*s*.6,y+s*.72); c.curve_to(x+z*s*.35,y+s*.75,x+z*s*.08,y+s*.4,x,y+s*.12); fill(c,k2)
        disc(c,x+z*s*.68,y-s*.46*flap,s*.17,e); disc(c,x+z*s*.68,y-s*.46*flap,s*.085,'#2a1838'); disc(c,x+z*s*.46,y+s*.42,s*.09,e); c.set_line_width(s*.02); [ (c.move_to(x,y),c.line_to(x+z*s*a,y+s*b),c.set_source_rgba(*h2('#5d4468')),c.stroke()) for a,b in ((.98,-.6*flap),(1.04,-.25*flap),(.6,.6))]
@scene
def morwen0(c,f):
    sky(c,'#1c1a40','#3f3470','#8a5a90','#c98aa0'); disc(c,860,170,92,'#fff0dc'); glow(c,860,170,380,'#ffe6e0',.7); disc(c,835,155,16,'#eadac8'); disc(c,885,195,22,'#eadac8'); r=R(5); [disc(c,r.uniform(0,W),r.uniform(0,260),r.uniform(.8,2.2),'#fff',.8) for _ in range(100)]; clouds(c,300,30,9,'#6a4a80',4,.5,1.4)
    [town(c,-20,1220,470+i*56,['#5a4a78','#463a62','#352c4e'][i],['#40345e','#322850','#241d3c'][i],i+12,'#ffd58a',.45,1.1+i*.25) for i in range(3)]; grad(c,582,H,[(0,'#2a2144'),(1,'#15102a')])
    wings(f,420,300,250); cape(f,420,440,270,'#d9c9b2','#fff6e0',1,hood=False); disc(f,420,205,30,'#efe4d2'); [ (f.set_line_width(5),f.move_to(420+z*8,180),f.curve_to(420+z*16,140,420+z*40,130,420+z*52,142),f.set_source_rgba(*h2('#f0e2c4')),f.stroke()) for z in (-1,1)]; [disc(f,420+q,206,4,'#2a1838') for q in (-10,10)]
    for i in range(26): X=560+i*20+r.normal()*10; Y=330+60*math.sin(i*.45)+r.normal()*16; disc(c,X,Y,3,'#ffe6b0'); glow(c,X,Y,26,'#ffd9a0',.7)
@scene
def morwen1(c,f):
    sky(c,'#0c0c1e','#191834','#2a2548'); clouds(c,150,60,9,'#0a0a18',5,.6,1.6); [town(c,-20,1220,480+i*60,['#1c1a34','#161428','#100e1e'][i],['#141228','#0f0d1e','#0a0914'][i],i+12,None,0,1.2+i*.3) for i in range(3)]; grad(c,598,H,[(0,'#0c0a18'),(1,'#07060f')])
    f.rectangle(500,250,230,400); fill(f,'#1a1730'); poly(f,[(470,262),(615,110),(760,262)],'#100e20'); f.rectangle(572,320,86,120); fill(f,'#ffd98a'); f.rectangle(612,320,6,120); fill(f,'#3a2a34'); f.rectangle(572,376,86,6); fill(f,'#3a2a34'); f.rectangle(562,440,106,12); fill(f,'#3a3050'); glow(f,615,380,170,'#ffbf60',.7,C.OPERATOR_ATOP); glow(c,615,380,420,'#ffb858',.7)
    c.set_line_width(3); c.save(); c.translate(615,330); c.scale(1,.42); c.arc(0,0,350,0,7); c.restore(); c.set_source_rgba(*h2('#c0a0d0',.35)); c.stroke(); wings(f,900,260,120,'#8f70a0','#6a5478'); cape(f,900,335,130,'#a89a90','#ffd9a0',-1,hood=False); r=R(5); [disc(c,r.uniform(430,820),r.uniform(180,560),2.4,'#ffdf9a',.8) for _ in range(40)]
def duel(c,x,y,h,k,m,side,arm,leg,sword,lean=0,hat=None):
    man(c,x,y,h,k,m,side,lean,arm,leg,0,hat,1.1); (a,b),(p,q)=sword; c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_width(5); c.move_to(x+a*h,y+b*h); c.line_to(x+p*h,y+q*h); c.set_source_rgba(*h2('#46506e')); c.stroke()
@scene
def halvard0(c,f):
    sky(c,'#6a7ab0','#e0a0a0','#ffd0a0','#ffe6b8'); glow(c,600,330,560,'#fff2cc',.95); disc(c,600,330,80,'#fffbe8'); clouds(c,130,40,11,'#d88a94',4,.5,1.5); ridge(c,400,40,'#b88a90',5,'#a07884'); grad(c,470,H,[(0,'#c9a88a'),(1,'#6a4e50')]); c.rectangle(0,440,W,14); fill(c,'#8a6a70'); [(c.rectangle(20+i*60,452,14,60),fill(c,'#8a6a70')) for i in range(20)]
    duel(f,430,622,370,'#1f2f52','#fff0c8',1,(((-.12,-.02),(-.2,-.16)),((.15,-.03),(.26,-.09))),(((-.1,.22),(-.22,.47)),((.14,.18),(.2,.49))),((.31,-.89),(.52,-1.17)),.05,'feather'); duel(f,770,622,370,'#6a2430','#fff0c8',-1,(((-.15,-.03),(-.26,-.09)),((.12,-.02),(.2,-.16))),(((-.14,.18),(-.2,.49)),((.1,.22),(.22,.47))),((-.31,-.89),(-.5,-1.17)),-.05,'hair'); glow(f,600,205,70,'#ffffff',.9,C.OPERATOR_OVER); [poly(f,[(600,205),(600+math.cos(a)*46,205+math.sin(a)*46),(600+math.cos(a+.12)*16,205+math.sin(a+.12)*16)],'#fff') for a in np.arange(0,6.2,.78)]
@scene
def halvard1(c,f):
    sky(c,'#12131f','#262638','#4a3a46'); clouds(c,150,55,10,'#0c0d16',4,.6,1.6); disc(c,600,300,70,'#1a1720'); c.arc(600,300,72,0,7); c.set_line_width(5); c.set_source_rgba(*h2('#c2553a')); c.stroke(); glow(c,600,300,240,'#c2553a',.45); ridge(c,410,40,'#1e1e2e',5,'#181826'); grad(c,470,H,[(0,'#3a3440'),(1,'#100e16')]); c.rectangle(0,440,W,14); fill(c,'#15151f'); [(c.rectangle(20+i*60,452,14,60),fill(c,'#15151f')) for i in range(20)]
    man(f,420,628,360,'#1c2a48','#d08068',1,.2,(((.06,.16),(.2,.3)),((.14,.14),(.26,.27))),(((.16,.16),(.1,.47)),((-.06,.3),(-.26,.47))),0,'feather',1.1)
    f.save(); f.translate(660,612); f.set_line_cap(C.LINE_CAP_ROUND); [ (f.set_line_width(w),f.move_to(*a),f.line_to(*b),f.set_source_rgba(*h2(k)),f.stroke()) for a,b,w,k in (((-60,-14),(80,-10),46,'#5a2430'),((80,-10),(190,2),30,'#33202a'),((80,-4),(185,18),28,'#2a1a24'),((-40,4),(20,22),18,'#6a2c38'))]; disc(f,-100,-14,25,'#c9a084'); f.arc(-106,-20,27,pi*.6,pi*1.9); f.close_path(); fill(f,'#3a2018'); f.restore()
    f.set_line_width(5); f.move_to(840,628); f.line_to(1040,596); f.set_source_rgba(*h2('#cfd6e0')); f.stroke(); f.move_to(855,612); f.line_to(862,640); f.stroke()
def web(c,x,y,r0,k,a,n=14,w=2.2):
    c.set_line_width(w); c.set_source_rgba(*h2(k,a)); A=[i*2*pi/n+.1*math.sin(i*5) for i in range(n)]
    for t in A: c.move_to(x,y); c.line_to(x+math.cos(t)*r0,y+math.sin(t)*r0); c.stroke()
    for j in range(1,9):
        q=r0*(j/8.6)**1.2
        for i in range(n): t,u=A[i],A[(i+1)%n]+(2*pi if i==n-1 else 0); m=(t+u)/2; c.move_to(x+math.cos(t)*q,y+math.sin(t)*q); c.curve_to(x+math.cos(m)*q*.86,y+math.sin(m)*q*.86,x+math.cos(m)*q*.86,y+math.sin(m)*q*.86,x+math.cos(u)*q,y+math.sin(u)*q); c.stroke()
def spider(c,x,y,s,k='#2a2231',k2='#453a4d'):
    c.set_line_join(C.LINE_JOIN_ROUND); c.set_line_cap(C.LINE_CAP_ROUND)
    for z in (-1,1):
        for i in range(4): a=(-.75+i*.42); X,Y=x+z*s*(.75+.1*(i%3)),y+s*a*.75-s*.35; c.set_line_width(s*.055); c.move_to(x+z*s*.12,y); c.line_to(X,Y); c.line_to(x+z*s*(1.0+.12*(i%2)),y+s*(.05+.27*i)); c.set_source_rgba(*h2(k)); c.stroke()
    c.save(); c.translate(x,y-s*.34); c.scale(1,1.12); disc(c,0,0,s*.4,k2); c.restore(); [disc(c,x+a*s,y-s*.42+b*s,s*.05,'#e2d6c6') for a,b in ((0,-.2),(-.12,0),(.12,0),(0,.16))]; disc(c,x,y+s*.06,s*.22,k); c.save(); c.translate(x,y+s*.13); c.scale(1,1.25); disc(c,0,0,s*.12,'#e2d6c6'); c.restore(); [disc(c,x+a*s,y+b*s,s*.022,'#d8304a') for a,b in ((-.06,.08),(.06,.08),(-.035,.13),(.035,.13),(-.07,.02),(.07,.02))]
@scene
def ixil0(c,f):
    sky(c,'#241c30','#54405e','#a87880'); r=R(4); glow(c,600,250,420,'#e8b8a8',.45); ridge(c,300,40,'#6a5068',4,'#4a3a52'); grad(c,360,H,[(0,'#54445c'),(1,'#1e1826')])
    pts=[]
    for i in range(9):
        x0=600; a=-1.35+i*.34; p=[(x0,235)]; 
        for q in range(1,8): p.append((x0+math.sin(a)*q*105+r.normal()*13,235+q*52+r.normal()*7))
        c.set_line_width(5); c.move_to(*p[0]); [c.line_to(*z) for z in p[1:]]; c.set_source_rgba(*h2('#f0e4e0',.85)); c.stroke(); pts+=p[2:]
    for x,y in pts:
        if r.random()<.6 and 0<x<W: s=(y-200)/9; disc(c,x,y-s*.6,s*.13,'#ffe9b0'); glow(c,x,y-s*.6,s*1.8,'#ffc060',.8); cape(c,x-s*.3,y+4,s*1.3,'#1d1624','#ffc070',1)
    spider(f,600,180,190); 
    for x,h,s in ((130,130,1),(1070,136,-1),(250,110,1),(960,116,-1)): man(f,x,630,h,'#17111e','#ffc070',s,.03,(((-.1,.14),(-.06,.28)),((.14,.02),(.24,-.04))),skirt=1); X=x+(.27*h if s>0 else .27*h); disc(f,X,630-.8*h,8,'#ffedb8'); glow(f,X,630-.8*h,40,'#ffc060',.8)
@scene
def ixil1(c,f):
    sky(c,'#0c0a12','#1b1624','#2a2232'); glow(c,760,400,480,'#ff9f4a',.6); web(c,600,300,820,'#d8ccd8',.6,16,2.6); web(c,600,300,820,'#ffcf9a',.25,16,1.2)
    r=R(4); [ (c.set_line_width(1.6),c.move_to(x,0),c.line_to(x,y),c.set_source_rgba(*h2('#cfc4d0',.6)),c.stroke(),c.rectangle(x-9,y,18,13),fill(c,'#8a7a84')) for x,y in [(r.uniform(30,1170),r.uniform(60,250)) for _ in range(18)]]
    spider(f,430,330,270); f.set_line_width(3); f.move_to(800,0); f.line_to(800,330); f.set_source_rgba(*h2('#e8dce4')); f.stroke(); f.rectangle(776,330,48,8); fill(f,'#5a4238'); f.rectangle(780,338,40,58); fill(f,'#ffe2a0'); f.rectangle(776,396,48,9); fill(f,'#5a4238'); glow(f,800,366,150,'#ffb450',.9); disc(f,800,370,9,'#fffbe8')
@scene
def dreg0(c,f):
    sky(c,'#141c20','#22302f','#2c3c38'); [(c.rectangle(i*80-(j%2)*40,j*46,77,43),fill(c,['#2c3a3a','#33423f','#26322f'][(i*5+j*7)%3])) for i in range(17) for j in range(12)]; grad(c,520,H,[(0,'#3a4642'),(1,'#111816')])
    for i in range(4):
        x=130+i*240; c.move_to(x-66,530); c.line_to(x-66,270); c.curve_to(x-66,170,x+66,170,x+66,270); c.line_to(x+66,530); fill(c,'#0c1212'); poly(c,[(x+66,240),(x+128,270),(x+128,560),(x+66,530)],'#1a2220'); [(c.set_line_width(6),c.move_to(x+66+q*12,246+q*6),c.line_to(x+66+q*12,532+q*6),c.set_source_rgba(*h2('#7a5a40')),c.stroke()) for q in range(6)]
    c.move_to(1040,560); c.line_to(1040,180); c.curve_to(1040,60,1240,60,1240,180); c.line_to(1240,560); fill(c,'#050808'); f.rectangle(1,1,1,1); fill(f,'#000',.02)
    for i,(x,h) in enumerate(((330,210),(450,190),(560,216),(680,196),(790,214),(900,200),(1010,206))): man(f,x,620-(i%2)*14,h,'#141b1a','#ffb468',-1,.09,(((-.13,.08),(-.05,.2)),((.14,.06),(.2,-.08))),(((-.05,.24),(-.24,.36)),((.15,.16),(.14,.44))),skirt=(i%3==1)*.9)
    cape(f,140,634,330,'#3a4442','#ffb468',1,hood=False,wide=1.35); f.set_line_width(5); f.arc(238,455,24,0,7); f.set_source_rgba(*h2('#c9a05a')); f.stroke(); [(f.move_to(238+q*9-9,478),f.line_to(238+q*12-12,516),f.stroke()) for q in range(3)]; glow(f,250,360,130,'#ffb050',.8); disc(f,250,360,11,'#fff0c0'); f.set_line_width(20); f.move_to(185,390); f.line_to(238,440); f.set_source_rgba(*h2('#59655f')); f.stroke()
@scene
def dreg1(c,f):
    sky(c,'#0c1214','#182224','#1e2a2a'); [(c.rectangle(i*80-(j%2)*40,j*46,77,43),fill(c,['#1c2828','#212e2d','#182222'][(i*5+j*7)%3])) for i in range(17) for j in range(12)]; grad(c,540,H,[(0,'#2a3634'),(1,'#0a0f0e')])
    c.move_to(830,560); c.line_to(830,200); c.curve_to(830,80,1050,80,1050,200); c.line_to(1050,560); fill(c,'#d8ecdc'); glow(c,940,330,440,'#cfeee0',.7); ridge(c,470,14,'#8fb0a0',4,'#7a9a88',x0=832,x1=1048,base=560); poly(c,[(830,560),(1050,560),(900,640),(380,640)],'#b8d8c8',.4); poly(c,[(1050,150),(1140,190),(1140,600),(1050,560)],'#4a382c')
    cape(f,420,640,430,'#2c3634','#d8f0e0',1,hood=False,wide=1.4,kneel=True); disc(f,420,400,46,'#59665f'); f.rectangle(368,428,104,24); fill(f,'#8d5a34'); f.rectangle(440,428,32,24); fill(f,'#d89a64')
    for a,b in (((0,120),(380,440)),((0,420),(370,450)),((470,440),(700,636))):
        n=int(math.hypot(b[0]-a[0],b[1]-a[1])/24)
        for i in range(n): t=i/n; X,Y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+50*math.sin(t*pi); f.save(); f.translate(X,Y); f.rotate(math.atan2(b[1]-a[1]+50*pi*math.cos(t*pi),b[0]-a[0])); f.scale(1,.55 if i%2 else .25); f.arc(0,0,15,0,7); f.restore(); f.set_line_width(5.5); f.set_source_rgba(*h2('#b9764a' if i%2 else '#7d4c2e')); f.stroke()
@scene
def king0(c,f):
    sky(c,'#5a3a6a','#a06a80','#e8b088'); [ (c.move_to(x-70,430),c.line_to(x-70,170),c.curve_to(x-70,20,x+70,20,x+70,170),c.line_to(x+70,430),fill(c,k)) for x,k in ((140,'#f0c898'),(370,'#ffd9a0'),(830,'#ffd9a0'),(1060,'#f0c898'))]; c.move_to(480,430); c.line_to(480,150); c.curve_to(480,-60,720,-60,720,150); c.line_to(720,430); fill(c,'#ffe6b0'); glow(c,600,130,300,'#fff2c8',.9); disc(c,600,128,64,'#ff9a4a'); c.save(); c.arc(600,128,64,0,7); c.clip(); disc(c,634,104,62,'#7a3438'); c.restore(); c.arc(600,128,66,0,7); c.set_line_width(7); c.set_source_rgba(*h2('#fff0b8')); c.stroke()
    [(c.rectangle(x,0,36,440),fill(c,'#6a4668')) for x in (238,456,708,926)]; grad(c,430,H,[(0,'#8a4a5a'),(1,'#3a1c30')]); poly(c,[(520,430),(680,430),(860,640),(340,640)],'#b83a4a'); r=R(3)
    [man(c,x,500,120,'#4a2a48','#ffd9a0',1 if x<600 else -1,0,skirt=i%2) for i,x in enumerate((50,110,170,230,290,900,960,1020,1080,1150))]
    x=600; man(f,x,600,360,'#d8475a','#ffe6b0',1,-.04,(((-.15,.0),(-.28,-.12)),((.15,.0),(.28,-.1))),skirt=1.5,hat='crown'); s=C.ImageSurface; X,Y=x-.05*360,600-.905*360; disc(f,X,Y,23,'#e8b48e'); f.arc(X,Y-11,25,pi*.98,pi*2.02); f.close_path(); fill(f,'#7a2a1c'); f.arc(X+3,Y+6,9,0,pi); f.close_path(); fill(f,'#7a1c24'); [ (f.arc(X+q,Y-3,4,pi,2*pi),f.set_line_width(2.4),f.set_source_rgba(*h2('#3a1a18')),f.stroke()) for q in (-8,10)]; poly(f,[(X-24,Y-20),(X-28,Y-54),(X-12,Y-36),(X,Y-62),(X+12,Y-36),(X+28,Y-54),(X+24,Y-20)],'#f0c558')
    cape(f,900,636,400,'#3a2648','#ffd9a0',-1,hood=False,wide=1.25,tilt=-.02); poly(f,[(866,276),(860,236),(878,256),(892,226),(906,256),(924,236),(918,276)],'#e0b04a')
@scene
def king1(c,f):
    sky(c,'#120d20','#251a3c','#3a2a54'); [(c.rectangle(80+i*170,0,40,520),fill(c,'#0d0918')) for i in range(7)]; glow(c,600,200,420,'#8a68d0',.5); poly(c,[(470,480),(490,90),(545,130),(600,30),(655,130),(710,90),(730,480)],'#1a1228'); poly(c,[(600,30),(655,130),(710,90),(730,480),(680,480)],'#33244e'); grad(c,480,H,[(0,'#33264c'),(1,'#0c0816')])
    cape(c,600,500,330,'#5a3f86','#d8c0ff',1,hood=False,wide=1.4); poly(c,[(566,210),(556,158),(580,184),(600,142),(620,184),(644,158),(634,210)],'#e0b04a'); disc(c,600,232,24,'#050308'); glow(c,636,340,170,'#ff9a45',.9); disc(c,636,340,10,'#fff2c8')
    for i in range(11): a=pi*(.06+.88*i/10); X,Y=600-math.cos(a)*510,560+math.sin(a)*76; cape(f,X,Y,150+math.sin(a)*56,'#0c0916','#ff9a50',1 if X<600 else -1,ember='#ff8f3a',kneel=False)
@scene
def sevrin0(c,f):
    sky(c,'#1a1024','#4a1e34','#8f3a40'); clouds(c,170,60,12,'#140c1c',4,.65,1.6); disc(c,820,220,96,'#241420'); c.arc(820,220,98,0,7); c.set_line_width(7); c.set_source_rgba(*h2('#ff7a48')); c.stroke(); glow(c,820,220,330,'#ff6a3a',.5); ridge(c,440,70,'#4a2238',5,'#32182c'); ridge(c,510,40,'#2c1428',9,'#180c18')
    f.rectangle(0,560,560,90); fill(f,'#4a2a44'); [(f.rectangle(i*90,520,52,46),fill(f,'#4a2a44')) for i in range(7)]; f.rectangle(0,556,560,8); fill(f,'#a8483c'); x=330; man(f,x,566,370,'#a82c44','#ff9a6a',1,.02,(((-.08,.16),(.0,.24)),((.1,.16),(.02,.24))),skirt=1.6,hat='hair',hatk='#e8dccb'); poly(f,[(x-20,206),(x-26,170),(x-8,190),(x+10,160),(x+24,190),(x+42,172),(x+38,206)],'#ff8a4a')
    f.set_line_width(11); f.move_to(x-10,240); f.curve_to(x-60,300,x-90,300,x-130,340); f.set_source_rgba(*h2('#e8dccb')); f.stroke()
@scene
def sevrin1(c,f):
    sky(c,'#0c1024','#1c2044','#4a3a62','#d08058'); r=R(5); [disc(c,r.uniform(0,W),r.uniform(0,300),r.uniform(.8,2.2),'#fff',.8) for _ in range(110)]; glow(c,1040,520,460,'#ffb060',.75); ridge(c,520,40,'#2c2444',5,'#1a1630'); clouds(c,440,20,7,'#7a4a64',6,.5,1.4)
    lit(f,lambda c:(c.move_to(330,640),c.line_to(380,330),c.line_to(660,330),c.line_to(710,640),c.close_path()),'#1c1830','#c07a5a',(-6,0)); f.rectangle(352,306,336,34); fill(f,'#262040'); [(f.rectangle(352+i*72,276,44,34),fill(f,'#262040')) for i in range(5)]
    x=520; man(f,x,308,250,'#a82c44','#ffd09a',1,.02,(((-.08,.14),(-.02,.24)),((.12,-.08),(.17,-.25))),skirt=1.5,hat='hair',hatk='#e8dccb'); X,Y=x+.19*250,308-1.1*250; glow(f,X,Y,150,'#ffa850',.95); disc(f,X,Y,11,'#fffbe0'); glow(c,X,Y,420,'#ff9a45',.7)
if __name__=='__main__':
    ns=sys.argv[1:] or list(SC); import time; t=time.time()
    def go(n): a,c=surf(); b,f=surf(); SC[n](c,f); return n,finish(n,a,b)
    with ProcessPoolExecutor(2) as ex: res=dict(ex.map(go,ns))
    for k in range(0,len(ns),12):
        q=ns[k:k+12]; S=np.zeros((-(-len(q)//3)*320,1800,3),np.uint8)
        for i,n in enumerate(q): S[i//3*320:i//3*320+320,i%3*600:i%3*600+600]=res[n]
        cv2.imwrite(f'sheet{k//12}.jpg',S)
    print(len(ns),'paintings',round(time.time()-t),'s')
