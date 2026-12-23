import cairocffi as C,numpy as np,cv2,ctypes,math,os,sys,zlib
from concurrent.futures import ProcessPoolExecutor
W,H=1200,640; pi=math.pi
lib=ctypes.CDLL('/home/claude/make/paint.so'); F=np.ctypeslib.ndpointer(np.float32,flags='C')
lib.paint.argtypes=[F,F,F,F,F,np.ctypeslib.ndpointer(np.uint8,flags='C'),ctypes.c_int,ctypes.c_int,ctypes.c_int,F,F,ctypes.c_uint]
def oil(rgb,mask,seed,fine=1.0):
    rgb=np.ascontiguousarray(rgb,np.float32); rad=np.array([20,9,4.5,2.3],np.float32)*fine; thr=np.array([0,.10,.11,.13],np.float32)
    bl=np.stack([cv2.GaussianBlur(rgb,(0,0),float(r)*.42) for r in rad]); g=cv2.GaussianBlur(cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY),(0,0),2)
    gx,gy=cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1); J=[cv2.GaussianBlur(a,(0,0),7) for a in (gx*gx,gy*gy,gx*gy)]
    r=np.random.default_rng(seed); flow=cv2.GaussianBlur(cv2.resize(r.normal(size=(9,16)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC),(0,0),20)*.55
    k=3e-5; a=.5*np.arctan2(2*J[2]+k*np.sin(2*flow+pi),J[0]-J[1]+k*np.cos(2*flow+pi))+pi/2
    out=np.ascontiguousarray(bl[0]*.9); h=np.zeros((H,W),np.float32); need=np.ascontiguousarray((cv2.dilate(mask,np.ones((25,25)))>0).astype(np.uint8))
    lib.paint(rgb,np.ascontiguousarray(bl),np.ascontiguousarray(a.astype(np.float32)),out,h,need,W,H,4,rad,thr,seed)
    h=cv2.GaussianBlur(h,(0,0),.7); l=(cv2.Sobel(h,5,1,0)*.6+cv2.Sobel(h,5,0,1)*.8)*-.045; yy,xx=np.mgrid[0:H,0:W]
    out=out*(1+np.clip(l,-.16,.2))[...,None]*(1+.018*np.sin(xx*2.1)*np.sin(yy*2.1))[...,None]
    return np.clip(out,0,1)
def surf(): s=C.ImageSurface(C.FORMAT_ARGB32,W,H); return s,C.Context(s)
def rgba(s):
    a=np.frombuffer(bytes(s.get_data()),np.uint8).reshape(H,W,4).astype(np.float32)/255; al=a[...,3]; rgb=a[...,2::-1]/np.maximum(al,1e-3)[...,None]; return rgb,al
def finish(name,bg,fg):
    sd=zlib.crc32(name.encode())%9999+1; B,_=rgba(bg); im=oil(B,np.ones((H,W),np.uint8),sd)
    cv2.imwrite(f'art/{name}.webp',(im[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,72])
    X,al=rgba(fg)
    if al.max()>0:
        m=(al>.5).astype(np.uint8); w=cv2.GaussianBlur(al,(0,0),14)[...,None]; fill=cv2.GaussianBlur(X*al[...,None],(0,0),14)/np.maximum(w,1e-3); X=np.where(al[...,None]>.35,X,fill)
        o=oil(X.astype(np.float32),m,sd+1,.62); r=np.random.default_rng(sd); n=[cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),2.2)*7 for _ in (0,1)]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
        a=cv2.remap(al,xx+n[0],yy+n[1],cv2.INTER_LINEAR); im2=np.dstack([o[...,::-1],a]); cv2.imwrite(f'art/{name}f.webp',(im2*255).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,74]); im=im*(1-a[...,None])+o*a[...,None]
    return cv2.resize((im[...,::-1]*255).astype(np.uint8),(600,320),interpolation=cv2.INTER_AREA)
# ---- drawing words
def h2(c,a=1): c=c.lstrip('#'); c=c if len(c)==6 else ''.join(q*2 for q in c); return (*[int(c[i:i+2],16)/255 for i in (0,2,4)],a)
def fill(c,k,a=1): c.set_source_rgba(*h2(k,a)); c.fill()
def grad(c,y0,y1,stops,x=0,w=W):
    g=C.LinearGradient(0,y0,0,y1); [g.add_color_stop_rgba(p,*h2(k)) for p,k in stops]; c.set_source(g); c.rectangle(x,y0,w,y1-y0+1); c.fill()
def sky(c,*ks): grad(c,0,H,[(i/(len(ks)-1),k) for i,k in enumerate(ks)])
def glow(c,x,y,r,k,a=.8,op=C.OPERATOR_SCREEN,sy=1):
    c.save(); c.translate(x,y); c.scale(1,sy); g=C.RadialGradient(0,0,0,0,0,r); [g.add_color_stop_rgba(p,*h2(k,a*(1-p)**1.8)) for p in (0,.12,.25,.4,.6,.8,1)]; c.set_operator(op); c.set_source(g); c.arc(0,0,r,0,7); c.fill(); c.restore()
def disc(c,x,y,r,k,a=1): c.arc(x,y,r,0,2*pi); fill(c,k,a)
def poly(c,p,k=None,a=1):
    c.move_to(*p[0]); [c.line_to(*q) for q in p[1:]]; c.close_path()
    if k: fill(c,k,a)
def ridge(c,y,amp,k,seed,k2=None,rough=.55,x0=0,x1=W,base=H,f=2.2):
    r=np.random.default_rng(seed); xs=np.linspace(x0,x1,160); v=np.zeros(160); A=1
    for o in range(6): n=int(f*2**o)+3; v+=A*np.interp(np.linspace(0,n-1.01,160),range(n),r.uniform(-1,1,n)); A*=rough
    p=[(x,y+amp*q*.6) for x,q in zip(xs,v)]; c.move_to(x0,base); [c.line_to(*q) for q in p]; c.line_to(x1,base); c.close_path()
    g=C.LinearGradient(0,y-amp,0,min(base,y+amp*2+170)); g.add_color_stop_rgba(0,*h2(k)); g.add_color_stop_rgba(1,*h2(k2 or k)); c.set_source(g); c.fill(); return lambda x:float(np.interp(x,[q[0] for q in p],[q[1] for q in p]))
def clouds(c,y,sp,n,k,seed,a=.5,s=1,x0=0,x1=W):
    r=np.random.default_rng(seed)
    for _ in range(n):
        x,Y,w=r.uniform(x0-50,x1+50),y+r.normal()*sp,r.uniform(60,190)*s
        for _ in range(6): c.save(); c.translate(x+r.normal()*w*.5,Y+r.normal()*w*.06); c.scale(1,.24); c.arc(0,0,w*r.uniform(.3,.6),0,7); c.restore(); fill(c,k,a*r.uniform(.3,.8))
def lit(c,path,base,rim=None,d=(3,1)):
    c.save(); path(c); c.set_source_rgba(*h2(rim or base)); c.fill_preserve(); c.clip(); c.translate(*d); path(c); c.set_source_rgba(*h2(base)); c.fill(); c.restore()
def cape(c,x,y,h,base,rim=None,side=1,hood=True,wide=1,ember=None,kneel=False,tilt=0):
    """A hooded, cloaked figure standing at (x,y)."""
    c.save(); c.translate(x,y); c.scale(h,h*(.68 if kneel else 1)); w=.17*wide*(1.35 if kneel else 1)
    def body(c): c.move_to(-w,0); c.curve_to(-w*.95,-.35,-.13,-.62,-.105,-.76); c.curve_to(-.09,-.8,.09,-.8,.105,-.76); c.curve_to(.13,-.62,w*.95,-.35,w*1.05,0); c.curve_to(w*.4,.025,-w*.4,.025,-w,0); c.close_path()
    def head(c):
        if hood: c.move_to(-.085+tilt,-.74); c.curve_to(-.12+tilt,-.93,-.05+tilt,-1.01,.02+tilt,-1.0); c.curve_to(.1+tilt,-.98,.1+tilt,-.84,.085+tilt,-.74); c.close_path()
        else: c.new_sub_path(); c.arc(tilt,-.87,.068,0,7)
    d=(-side*.022,.012); lit(c,body,base,rim,d); lit(c,head,base,rim,d); c.restore()
    if ember: ex,ey=x+side*h*.07,y-h*(.36 if kneel else .5); glow(c,ex,ey,h*.55,ember,.95); disc(c,ex,ey,h*.03,'#fff3cf')
def man(c,x,y,h,col,rim=None,side=1,lean=0,arms=(((-.1,.16),(-.08,.32)),((.1,.16),(.08,.32))),legs=(((-.05,.24),(-.08,.49)),((.05,.24),(.08,.49))),skirt=0,hat=None,thick=1,hatk=None):
    """A person with bendable limbs, feet near (x,y). Offsets are fractions of height."""
    def limbs(c):
        c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_join(C.LINE_JOIN_ROUND); sx,sy=lean,-.79
        for (k,f),w in zip(legs,(.085,.085)): c.set_line_width(w*thick); c.move_to(0,-.49); c.line_to(k[0],-.49+k[1]); c.line_to(f[0],-.49+f[1]); c.stroke()
        for (e,q),w in zip(arms,(.06,.06)): c.set_line_width(w*thick); c.move_to(sx,sy+.02); c.line_to(sx+e[0],sy+e[1]); c.line_to(sx+q[0],sy+q[1]); c.stroke()
        c.set_line_width(.1*thick); c.move_to(-.045,-.47); c.line_to(sx-.055,sy+.02); c.line_to(sx+.055,sy+.02); c.line_to(.045,-.47); c.close_path(); c.stroke_preserve(); c.fill()
        if skirt: c.move_to(-.07,-.52); c.line_to(.07,-.52); c.curve_to(.1,-.3,.12*skirt,-.1,.17*skirt,-.02); c.line_to(-.17*skirt,-.02); c.curve_to(-.12*skirt,-.1,-.1,-.3,-.07,-.52); c.fill()
        c.arc(sx*1.25,sy-.115,.066,0,7); c.fill()
    for k,o in (((rim or col),0),(col,1)):
        s,q=surf(); q.translate(x,y); q.scale(h,h); q.translate(-side*.02*o,.01*o); q.set_source_rgba(*h2(k)); limbs(q)
        if o:
            m,mq=surf(); mq.translate(x,y); mq.scale(h,h); limbs(mq); q=C.Context(s); q.set_operator(C.OPERATOR_DEST_IN); q.set_source_surface(m); q.paint()
        c.set_source_surface(s); c.paint()
    c.save(); c.translate(x+lean*h*1.25,y-.9*h); c.scale(h,h)
    if hat=='crown': poly(c,[(-.06,-.03),(-.075,-.12),(-.035,-.08),(0,-.14),(.035,-.08),(.075,-.12),(.06,-.03)],hatk or '#e8bd55')
    if hat=='feather': c.save(); c.scale(1,.28); c.arc(0,-.16,.15,0,7); c.restore(); fill(c,hatk or col); poly(c,[(-.06,-.04),(-.05,-.12),(.05,-.12),(.06,-.04)],hatk or col); c.set_line_width(.025); c.move_to(.04,-.09); c.curve_to(.1,-.24,.2,-.2,.24,-.12); c.set_source_rgba(*h2('#b8384a')); c.stroke()
    if hat=='hair': c.arc(-side*.01,0,.078,pi,2*pi); c.curve_to(.1,.12,.06,.2,.09,.26); c.line_to(-.09,.26); c.curve_to(-.05,.2,-.1,.1,-.078,0); fill(c,hatk or col)
    c.restore()
def house(c,x,y,w,h,k,roof,win=None,lit_=1,seed=0):
    r=np.random.default_rng(seed); c.rectangle(x,y-h,w,h); fill(c,k); poly(c,[(x-w*.1,y-h),(x+w/2,y-h-w*r.uniform(.5,.8)),(x+w*1.1,y-h)],roof)
    if win:
        for i in range(max(1,int(w/26))):
            for j in range(max(1,int(h/34))):
                if r.random()<lit_: X,Y=x+w*(.18+.62*i/max(1,int(w/26)-1) if w>=52 else .4),y-h*.8+j*30; c.rectangle(X,Y,w*.14 if w<52 else 9,13); fill(c,win); glow(c,X+4,Y+6,34,win,.5)
def tree(c,x,y,h,k,seed,n=3,rim=None):
    r=np.random.default_rng(seed)
    def br(x,y,a,l,w,d):
        x2,y2=x+math.cos(a)*l,y+math.sin(a)*l; c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_width(w); c.move_to(x,y); m=r.normal()*l*.12; c.curve_to(x+(x2-x)*.3+m,y+(y2-y)*.3,x+(x2-x)*.6-m,y+(y2-y)*.6,x2,y2); c.set_source_rgba(*h2(k)); c.stroke()
        if d: [br(x+(x2-x)*q,y+(y2-y)*q,a+r.uniform(.3,.85)*z,l*r.uniform(.5,.72),w*.55,d-1) for q,z in ((.55,-1),(.75,1),(1,-.6),(1,.6))]
    br(x,y,-pi/2+r.normal()*.06,h*.45,h*.045,n)
def stag(c,x,y,h,k,rim=None,face=1,head=0,legs=True,ant=1):
    """Standing stag, feet at (x,y)."""
    def p(c):
        c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_join(C.LINE_JOIN_ROUND)
        c.move_to(-.42,-.62); c.curve_to(-.3,-.7,.05,-.66,.16,-.68); c.curve_to(.24,-.74,.27,-.86,.31,-.95-head); c.curve_to(.36,-1.0-head,.42,-.97-head,.56,-.86-head); c.curve_to(.57,-.82-head,.52,-.81-head,.43,-.83-head); c.curve_to(.4,-.74,.37,-.6,.27,-.46); c.curve_to(.1,-.38,-.15,-.44,-.3,-.4); c.curve_to(-.44,-.42,-.47,-.55,-.42,-.62); c.close_path(); c.fill()
        if legs:
            for X,b,w in ((-.36,-.05,.06),(-.26,.03,.055),(.16,-.02,.05),(.24,.05,.05)): c.set_line_width(w); c.move_to(X,-.48); c.line_to(X+b,-.26); c.set_line_width(w*.62); c.line_to(X+b*.4,-.01); c.stroke()
        c.set_line_width(.022)
        if ant:
            for z in (0,.05): 
                c.move_to(.33+z,-.96-head); c.curve_to(.18+z,-1.1-head,.16+z*2.4,-1.3-head,.3+z*2.6,-1.46-head); c.stroke()
                for a,b in ((.23,-1.12),(.19,-1.24),(.24,-1.36)): c.move_to(a+z*1.6,b-head); c.line_to(a+.14+z*2,b-.1-head); c.stroke()
        c.move_to(.3,-.94-head); c.line_to(.21,-.99-head); c.line_to(.31,-.9-head); c.fill()
    for o,kk in ((0,rim or k),(1,k)):
        s,q=surf(); q.translate(x,y); q.scale(h*face,h); q.translate(0,.018*o); q.set_source_rgba(*h2(kk)); p(q)
        if o: m,mq=surf(); mq.translate(x,y); mq.scale(h*face,h); p(mq); q=C.Context(s); q.set_operator(C.OPERATOR_DEST_IN); q.set_source_surface(m); q.paint()
        c.set_source_surface(s); c.paint()
def flame(c,x,y,h,seed=1,ks=('#c2401c','#f08a2c','#ffd873','#fffbe0')):
    r=np.random.default_rng(seed); glow(c,x,y-h*.45,h*1.7,ks[1],.75)
    for i,k in enumerate(ks):
        s=1-i*.23
        for j in range(5 if i<3 else 2):
            X,hh=x+(j-2)*h*.115*s*(1 if i<3 else .6),h*s*(1-abs(j-2)*.2)*r.uniform(.8,1.1); w=h*.17*s; b=r.normal()*h*.1
            c.move_to(X-w,y); c.curve_to(X-w*1.5,y-hh*.4,X+b,y-hh*.55,X+b*.7,y-hh); c.curve_to(X+w*.4+b*.5,y-hh*.6,X+w*1.6,y-hh*.35,X+w,y); c.close_path(); fill(c,k,.85)
def can(c,x,y,h,rot=0):
    c.save(); c.translate(x,y); c.rotate(rot); c.scale(h,h); c.rectangle(-.28,-.5,.56,1); fill(c,'#12c4e8'); poly(c,[(-.28,.2),(.28,-.02),(.28,.24),(-.28,.44)],'#ff2f92'); c.rectangle(-.28,-.42,.12,.84); fill(c,'#9df0ff',.7); poly(c,[(-.28,-.42),(-.2,-.54),(.2,-.54),(.28,-.42)],'#e9eef0'); poly(c,[(-.28,.42),(-.2,.54),(.2,.54),(.28,.42)],'#aab4b8'); c.restore()
def knight(c,x,y,h,back=True,rim='#ffd9a0',drink=False,side=1,hold=True):
    """Arny. Plume, dented plate, red cape."""
    s=lambda p:[(x+a*h*side,y+b*h) for a,b in p]
    for z in (-1,1): poly(c,s([(z*.03,-.5),(z*.15,-.48),(z*.14,-.02),(z*.19,0),(z*.03,0)]),'#6d747c'); poly(c,s([(z*.12,-.46),(z*.15,-.48),(z*.14,-.02),(z*.115,-.02)]),rim if z*side>0 else '#8b939b')
    if not back: poly(c,s([(-.2,-.78),(.2,-.78),(.25,-.1),(-.25,-.1)]),'#7c1f24')
    poly(c,s([(-.15,-.8),(.15,-.8),(.12,-.46),(-.12,-.46)]),'#969ea6'); poly(c,s([(.06,-.8),(.15,-.8),(.12,-.46),(.05,-.46)]),'#c4c9cd'); poly(c,s([(-.13,-.52),(.13,-.52),(.12,-.46),(-.12,-.46)]),'#5b3a22')
    c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_join(C.LINE_JOIN_ROUND); c.set_line_width(.085*h); c.set_source_rgba(*h2('#7f878f')); hx,hy=((.17,-1.0) if drink else (.33,-.72))
    c.move_to(x-.17*h*side,y-.75*h); c.line_to(x-.24*h*side,y-.55*h); c.line_to(x-.2*h*side,y-.38*h); c.stroke(); c.move_to(x+.17*h*side,y-.75*h); c.line_to(x+(.33 if drink else .27)*h*side,y-(.78 if drink else .58)*h); c.line_to(x+hx*h*side,y+hy*h); c.stroke()
    if back: poly(c,s([(-.17,-.8),(.17,-.8),(.24,-.08),(.1,-.13),(0,-.07),(-.12,-.12),(-.26,-.06)]),'#9c2a2c'); poly(c,s([(.08,-.8),(.17,-.8),(.24,-.08),(.13,-.12)]),'#d8584a'); poly(c,s([(-.06,-.75),(-.02,-.75),(-.06,-.1),(-.11,-.1)]),'#741c20')
    for z in (-1,1): c.arc(x+z*.17*h,y-.77*h,.07*h,0,7); fill(c,'#aab1b7' if z*side<0 else '#d5d9dc')
    c.save(); c.translate(x,y-.92*h); c.scale(h*side,h); c.move_to(-.095,.07); c.curve_to(-.12,-.12,-.05,-.15,0,-.15); c.curve_to(.05,-.15,.12,-.12,.095,.07); c.close_path(); fill(c,'#a5adb4'); poly(c,[(.03,-.14),(.105,-.06),(.095,.07),(.04,.07)],'#dfe3e5')
    if not back: c.rectangle(-.08,-.045,.16,.03); fill(c,'#14161a'); c.rectangle(-.05,.01,.1,.035); fill(c,'#3a3f45')
    c.move_to(-.02,-.13); c.curve_to(-.04,-.3,-.2,-.32,-.25,-.18); c.curve_to(-.17,-.22,-.08,-.18,.02,-.13); fill(c,'#c2332f'); c.restore()
    if hold: can(c,x+hx*h*side,y+(hy-.05)*h,.17*h,(-1.9 if drink else .1)*side); glow(c,x+hx*h*side,y+hy*h,.3*h,'#3fd8ff',.45)
SC={}
def scene(f): SC[f.__name__]=f; return f
def reflect(c,x,y,h,k,a=.5,w=60):
    for i in range(int(h/9)): c.rectangle(x-w*(.4+.6*((i*7)%5)/5),y+i*9,w*(.8+1.2*((i*3)%4)/4),3.4); fill(c,k,a*(1-i*9/h))
