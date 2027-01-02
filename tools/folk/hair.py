# hair.py : hair as sheets that follow the head, with a few loose locks over them.
# A sheet runs from the crown, the tie or the parting to the hairline or the
# ends, and its picture is drawn in the same direction, so strands never cross
# and the edge is made of single hairs.
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.ndimage import grey_dilation,gaussian_filter,gaussian_filter1d,grey_opening,map_coordinates
rnd=np.random.default_rng
def sm(x,a=0,b=1):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def L2(h):h=h.lstrip('#');return (np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]))**2.2
def nz(a):return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def noise(shape,sig,seed):a=gaussian_filter(rnd(seed).standard_normal(shape),sig,mode='wrap');return a/a.std()
AZ=np.array([0,20,40,52,62,70,76,84,89,96,104,112,124,140,160,180.])
LINE={'m':[24,25,26,21,5,-16,-25,-24,-9,-7,-8,-22,-37,-41,-43,-44.],'f':[26,26,24,17,1,-15,-20,-11,-7,-6,-8,-22,-38,-44,-47,-48.]}
class Head:
    def __init__(s,P,W,T,eyes,sex,st):
        s.P=P;s.st=st;h=P[W[:,5]>.6];ye=np.mean([e[1] for e in eyes]);up=h[h[:,1]>ye+.02]
        s.c=np.array([0,ye+.030,(up[:,2].min()+up[:,2].max())/2-.003]);s.H=np.array(st.get('hline',LINE[sex]),float)+np.interp(AZ,[0,30,60,80],[1,1,.4,0])*st.get('recede',0)
        s.bvh=BVHTree.FromPolygons([Vector(q) for q in P],[tuple(int(x) for x in q) for q in T])
        s.az=np.arange(-180,180,2.5);s.el=np.arange(-70,91,2.5);r=np.zeros((len(s.el),len(s.az)))
        for i,e in enumerate(s.el):
            for j,a in enumerate(s.az):r[i,j]=s.ray(s.dir(a,e))
        b=np.where(np.isnan(r),np.nanmedian(r),r);s.full=b
        # without the ears
        o=grey_opening(np.concatenate([b]*3,1),(1,25))[:,len(s.az):2*len(s.az)];low=(s.el<5)[:,None]&(np.abs(np.abs(s.az)-98)<30)[None];s.r0=gaussian_filter(np.where(low,o,b),(.9,.9),mode=('nearest','wrap'))
    def ray(s,d):
        q=s.bvh.ray_cast(Vector(s.c+d*.32),Vector(-d));return .32-q[3] if q[0] is not None and .32-q[3]>.05 else np.nan
    def dir(s,a,e):a,e=np.radians(a),np.radians(e);return np.stack([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)],-1)
    def ang(s,d):d=nz(d);return np.degrees(np.arctan2(d[...,0],d[...,2])),np.degrees(np.arcsin(np.clip(d[...,1],-1,1)))
    def rad(s,d,g=None):
        a,e=s.ang(d);return map_coordinates(s.r0 if g is None else g,[(e+70)/2.5,((a+180)/2.5)%len(s.az)],order=1,mode='grid-wrap')
    def above(s,P,d): # never under the skin, ears apart
        Q=P.copy()
        for i in np.ndindex(P.shape[:2]):
            a,e=s.ang(d[i]);r=s.ray(d[i])
            if not np.isnan(r) and not(abs(abs(a)-98)<26 and e<8):
                l=np.linalg.norm(P[i]-s.c)
                if l<r+.0016:Q[i]=s.c+d[i]*(r+.0016)
        return Q
    def line(s,d,extra=0): # degrees inside the hairline
        a,e=s.ang(d);return e-np.interp(np.abs(a),AZ,s.H-extra)+.8*np.sin(a*.19+1)+.5*np.sin(a*.43)
    def scalp(s,P):return s.line(P-s.c)
def picture(w,h,seed,st,sd=None,scale=None,tip=None,dens=1.,root=0):
    # strands down a picture w by h. sd: degrees inside the hairline per pixel. tip: ragged lower end as a share of h
    curl=st.get('curl',0);t=noise((h,w),(h*.10,.55),seed);m=noise((h,w),(h*.16,1.5),seed+1);k=noise((h,w),(h*.20,5.),seed+2);b=noise((h,w),(h*.28,16.),seed+3)
    if curl:
        y,x=np.mgrid[0:h,0:w].astype(float);ph=2.6*noise((h,w),(h*.06,w*.035),seed+6);wv=y/h*2*np.pi*6.5+ph;dx=curl*(8*np.sin(wv)+5*noise((h,w),(h*.05,w*.03),seed+8));t,m,k=[map_coordinates(q,[y+dx*.5,x+dx],order=1,mode='wrap') for q in(t,m,k)]
    lum=.45*t+.5*m+.45*k+.25*b+(curl*.95*np.cos(wv) if curl else 0);base=L2(st['col']);rgb=base*np.exp(st.get('con',.27)*lum)[...,None];mx=st.get('mix',0)
    if mx:
        lo=sm(mx,.2,.45);g=noise((h,w),(h*.25,.45+.35*lo),seed+4)+.8*lo*noise((h,w),(h*.3,14.),seed+9);q=np.quantile(g,1-mx);z_=.45+.85*lo;f=(.42+.58*lo)*sm(g,q-z_,q+z_)[...,None];rgb=rgb*(1-f)+L2(st.get('grey','#b9b6b0'))*np.clip(1+.13*lum,.6,1.35)[...,None]*f
    a=np.ones((h,w));e=noise((h,w),(h*.07,.9),seed+5);rk=(np.argsort(np.argsort(e.ravel()))/e.size).reshape(h,w)
    thin=st.get('thin',0)
    if sd is not None:
        cov=sm(sd+st.get('rag',1.3)*k,st.get('from',-5),st.get('edge',11))*(1-thin*.55);a=sm(rk-(1-cov),-.03,.10)*(cov>.005)
        rgb=rgb*(1+.35*(1-sm(sd,0,14)))[...,None]
    if tip:
        y=np.arange(h)[:,None]/h;cov=1-sm(y+.035*k+.02*b,1-tip,1.01);a=a*sm(rk-(1-cov),-.03,.10)
    g=np.gradient(gaussian_filter(lum,(1,.5)),axis=1);gy=-.10*curl*np.sin(wv) if curl else np.zeros((h,w));n=np.dstack([-g*.55,gy*4,np.ones((h,w))]);return np.clip(rgb,0,.85),np.clip(a,0,1),nz(n)
def locks(seed,st,w=64,h=224): # three loose locks side by side: few hairs, thin ends
    R=rnd(seed);A=[];C=[];curl=st.get('curl',0)
    for v in range(3):
        S=4;a=np.zeros((h,w*S));c=np.ones((h,w*S,3))*L2(st['col']);y=np.arange(h)/h
        for i in range(34 if v<2 else 22):
            u=R.normal()*.17;x0=.5+np.clip(u,-.36,.36);e=.55+.45*R.random();x=x0+(.5-x0)*.55*y**1.5+(.02+.03*R.random())*np.sin(y*(2+3*R.random())+R.random()*6)+curl*.10*np.sin(y*(9+i%4)+.4+v*2)*np.minimum(1,y*2);th=S*(.55+.5*R.random())*np.clip((e-y)/.35,0,1)**.7*np.clip(y/.10+.25,0,1)*(1.6 if curl else 1)
            m=np.clip(th[:,None]-np.abs(np.arange(w*S)[None]-x[:,None]*w*S)+.5,0,1)*(y<e)[:,None];mx=st.get('mix',0);g=np.clip(mx+.22*min(1,mx*3)*R.normal(),0,1);q=(L2(st.get('grey','#b9b6b0'))*g+L2(st['col'])*(1-g))*np.exp(.20*R.normal());c=c*(1-m[...,None])+q*m[...,None];a=np.maximum(a,m)
        A.append(a.reshape(h,w,S).mean(2));C.append(c.reshape(h,w,S,3).mean(2))
    a=np.clip(np.concatenate(A,1)*1.5,0,1);c=np.concatenate(C,1);l=gaussian_filter(np.log(c.mean(2)+1e-4),.7);n=np.dstack([-np.gradient(l,axis=1)*.6,0*a,1+0*a]);return c,a,nz(n)
class Out:
    def __init__(s):s.q=[];s.tiles=[]
    def tile(s,t):s.tiles.append(t);return len(s.tiles)-1
    def grid(s,mask,tile,P,N,U,wrap=False,flip=False):
        m,n=P.shape[:2];i=np.arange(m*n).reshape(m,n);a,b,c,d=i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1];T=np.concatenate([np.stack([a,b,c],-1).reshape(-1,3),np.stack([a,c,d],-1).reshape(-1,3)]);f=np.cross(P.reshape(-1,3)[T[:,1]]-P.reshape(-1,3)[T[:,0]],P.reshape(-1,3)[T[:,2]]-P.reshape(-1,3)[T[:,0]]);bad=np.linalg.norm(f,axis=1)<1e-9;T,f=T[~bad],f[~bad]
        if (f*N.reshape(-1,3)[T].mean(1)).sum()<0:T=T[:,::-1]
        s.q.append((mask,tile,P.reshape(-1,3),nz(N).reshape(-1,3),U.reshape(-1,2),T))
def gridnormal(P,out,wrap):
    a=np.gradient(np.concatenate([P[:,-3:-1],P,P[:,1:3]],1) if wrap else P,axis=1);a=a[:,2:-2] if wrap else a;n=nz(np.cross(a,np.gradient(P,axis=0)));n*=np.sign((n*out).sum(-1,keepdims=True)+1e-9);return n
LV=((1,1.),(2,.5),(4,.3))
def radial(o,hd,st,seed,pole,th,NU=56,NV=13,fringe=None,swirl=0,TW=640,TH_=300,past=6.,lump=0.,lumps=(1.6,1.0)):
    # sheet from a pole to the hairline. th(d,sd,t): thickness in metres
    p=nz(np.array(pole,float));a1=nz(np.cross([0,1,0] if abs(p[1])<.9 else [0,0,1],p));a2=np.cross(p,a1)
    def point(f,q):return np.cos(q)[...,None]*p+np.sin(q)[...,None]*(np.cos(f)[...,None]*a1+np.sin(f)[...,None]*a2)
    fr=fringe or (lambda a:0*a);nf=180;F=np.linspace(0,2*np.pi,nf,endpoint=False);Q=np.radians(np.arange(4,176,1.5));D=point(F[:,None]+swirl*Q[None],Q[None]+0*F[:,None]);a,_=hd.ang(D);sd=hd.line(D)+fr(a);ins=sd>-past;run=np.array([[i[k:k+9].any() for k in range(len(Q))] for i in ins]);qm=np.array([Q[np.argmin(r)] if not r.all() else Q[-1] for r in run]);qm=gaussian_filter1d(np.minimum(qm,np.median(qm)*1.9),3,mode='wrap')
    lu=noise((40,80),lumps,seed+11)
    def surf(u,v):
        f=u*2*np.pi;q=np.interp(u*nf,np.arange(nf+1),np.r_[qm,qm[0]])*v;d=point(f+swirl*q,q);a,_=hd.ang(d);s=hd.line(d)+fr(a);t=th(d,s,v)+lump*map_coordinates(lu,[np.clip(v,0,1)*34+2,(u%1)*80],order=1,mode='grid-wrap')*sm(s,2,20)*sm(v,0,.25);return hd.c+d*(hd.rad(d)+np.maximum(t,.0012))[...,None],d,s
    u=(np.arange(TW)+.5)/TW;v=(np.arange(TH_)+.5)/TH_;_,_,s=surf(np.repeat(u[None],TH_,0),np.repeat(v[:,None],TW,1));tl=o.tile(picture(TW,TH_,seed,st,s))
    for mask,k in LV:
        nu,nv=max(10,round(NU*k)),max(5,round(NV*k));g=np.linspace(0,1,nu+1);h=np.linspace(0.012,1,nv);P,d,sdv=surf(np.repeat(g[None],nv,0),np.repeat(h[:,None],nu+1,1));P=hd.above(P,d);P[0]=P[0].mean(0);N=gridnormal(P,d,True);N[0]=d[0];N=nz(N*.7+d*.3);o.grid(mask,tl,P,N,np.stack(np.broadcast_arrays(g[None],h[:,None]),-1))
    return surf,qm
def over(o,tl,surf,R,N,seg,L,wd,lift,where,rev=False,masks=(1,),off=.0015,sway=.10,cap=None):
    # loose locks that follow a sheet along its strands. where(d,s,v): chance. L, lift may be functions of (d,s,v)
    n=0;tries=0
    while n<N and tries<N*60:
        tries+=1;u,v=R.random(),np.sqrt(R.random());p,d,s=surf(np.array([u]),np.array([v]));p,d,s=p[0],d[0],s[0]
        if R.random()>where(d,s,v):continue
        l=(L(d,s,v) if callable(L) else L)*(.7+.6*R.random());li=(lift(d,s,v) if callable(lift) else lift)*(.5+R.random());e=.01;q=surf(np.array([u]),np.array([v+e]))[0][0];pv=np.linalg.norm(q-p)/e;dv=l/max(pv,.02)*(-1 if rev else 1);du=(R.random()-.5)*sway*l/.03*.12
        t=np.linspace(0,1,seg+1);vv=v+dv*t;uu=u+du*t**1.5;keep=vv<=1.12
        q,dd,_=surf(uu,np.clip(vv,0.01,1.0));ex=np.maximum(vv-1,0)*pv;q=q+np.array([0,-1,0])*ex[:,None]*.9;path=q+dd*(off+li*t**1.6)[:,None]
        tn=nz(np.gradient(path,axis=0));sv=nz(np.cross(tn,dd));w=wd*(.7+.6*R.random());wt=w*(.75+.25*np.sin(np.pi*np.minimum(1,t*1.6)))*(1-.45*t**2);P=np.stack([path-sv*wt[:,None]/2,path+sv*wt[:,None]/2],1);NN=np.stack([dd-sv*.25,dd+sv*.25],1);k=int(R.integers(0,3));U=np.stack([np.stack([np.full(seg+1,(k+.04)/3),t],-1),np.stack([np.full(seg+1,(k+.96)/3),t],-1)],1)
        for m in masks:
            if m==1 or n%3==0:o.grid(m,tl,P,NN,U)
        n+=1
def curtain(o,hd,st,seed,body,L,R):
    # hair parted over the crown that hangs beside the face and down the back
    px=st.get('part',.02);th=st.get('th',.012);tl=o.tile(picture(st.get('tw',360),st.get('tl',400),seed,st,None,tip=st.get('tip',.16)));fe=st.get('face',57);inn=st.get('inn',.016)
    tree=body;lu=noise((40,60),(6.,1.2),seed+2)
    def surf(side,lay):
        def f(s,t):
            s=np.clip(s,0,1);t=np.maximum(t,0)
            b=np.radians(25+(162-25)*s**.85);r0=np.stack([0*b,np.sin(b),np.cos(b)],-1);rr=hd.rad(r0);r0=nz(r0*rr[...,None]+np.array([px,0,0])*(1-s[...,None])+np.array([side*.0008,0,0]));az=fe+(180-fe)*s**.95;d1=hd.dir(side*az,0*az-10);t0=.46;q=np.clip(t/t0,0,1);om=np.arccos(np.clip((r0*d1).sum(-1),-1,1))[...,None];d=(np.sin((1-q[...,None])*om)*r0+np.sin(q[...,None]*om)*d1)/np.maximum(np.sin(om),1e-4)
            clear=np.maximum(hd.rad(d)+th*(.05+.95*sm(q,0,.34)**.7)+.0012,hd.rad(d,hd.soft)*sm(q,.10,.40)+.005*sm(q,.10,.40));pt=hd.c+d*(clear-lay*.006*sm(q,.1,.5))[...,None]
            g=np.clip((t-t0)/(1-t0),0,1);ln=(L*(1-.10*lay)*(1-.13*st.get('layer',0)*(1-s)))[...,None] if np.ndim(L) else L*(1-.10*lay)*(1-.13*st.get('layer',0)*(1-s));dn=g*ln;hz=pt-hd.c;hz[...,1]=0;u=nz(hz);pt=pt+np.array([0,-1,0])*dn[...,None]-u*(inn*g**2.2+.004*g)[...,None]
            w=map_coordinates(lu,[t*38,(s*.96+(.5 if side>0 else 0))*59],order=1,mode='grid-wrap');return pt+u*(.0022*w*sm(t,.15,.6))[...,None],u
        return f
    S={}
    for side in(1,-1):
        for lay in(0,1):
            f=surf(side,lay)
            for mask,k in LV:
                if lay and mask==4:continue
                nu,nv=max(5,round(st.get('nu',18)*k)),max(6,round(st.get('nv',17)*k));s=np.linspace(0,1,nu+1);t=np.linspace(0,1,nv);ss,tt=np.broadcast_arrays(s[None],t[:,None]);P,u=f(ss+0.,tt+0.);P=clearance(P,tree,.007-.004*lay,hd.c[1]-.075)
                N=gridnormal(P,P-hd.c,False);up=sm(tt,.0,.2)[...,None];N=nz(N*up+nz(P-hd.c)*(1-up)*1.+u*.15);us=(.02+.96*ss) if lay==0 else (.98-.96*ss);o.grid(mask,tl,P,N,np.stack([us,tt],-1))
            S[(side,lay)]=f
    return S,tl
def clearance(P,tree,gap,ymax):
    if tree is None:return P
    Q=P.reshape(-1,3).copy()
    for _ in range(2):
        for i,p in enumerate(Q):
            if p[1]>ymax:continue
            h=tree.find_nearest(Vector(p))
            if h[0] is None or h[3]>.06:continue
            d=(Vector(p)-h[0]).dot(h[1])
            if d<gap:n=np.array(h[1]);Q[i]=np.array(h[0])+n*gap
    Q=Q.reshape(P.shape);M=(P[...,1:]!=Q[...,1:]).any(-1)
    if M.any():Q=np.where(sm(gaussian_filter(M.astype(float),(1.,1.)),.02,.3)[...,None]>0,gaussian_filter(Q,(.7,.7,0),mode='nearest'),Q)
    return Q
def tube(o,st,seed,path,rad,NU=9,tip=.45,flat=1.,TW=200,TH_=360):
    tl=o.tile(picture(TW,TH_,seed,st,None,tip=tip));path=np.array(path);m=len(path);T=nz(np.gradient(path,axis=0));s=nz(np.cross(T,[0,0,1.]));b=np.cross(s,T)
    for mask,k in LV:
        nu=max(5,round(NU*k));iv=np.unique(np.linspace(0,m-1,max(4,round(m*max(k,.5)))).astype(int));a=np.linspace(0,2*np.pi,nu+1);c=np.cos(a)[None,:,None]*s[iv][:,None]+np.sin(a)[None,:,None]*b[iv][:,None]*flat;P=path[iv][:,None]+c*rad[iv][:,None,None];N=nz(c);o.grid(mask,tl,P,N,np.stack(np.broadcast_arrays((a/(2*np.pi))[None]*.98+.01,(iv/(m-1))[:,None]),-1))
    return tl
def ball(o,tl,c,r,ax,NU=12,NV=7,sq=.8):
    ax=nz(np.array(ax,float));a1=nz(np.cross([0,1,0],ax));a2=np.cross(ax,a1)
    for mask,k in LV:
        nu,nv=max(6,round(NU*k)),max(4,round(NV*k));a=np.linspace(0,2*np.pi,nu+1);q=np.linspace(0.05,np.pi*.92,nv);d=np.cos(q)[:,None,None]*ax*sq+np.sin(q)[:,None,None]*(np.cos(a)[None,:,None]*a1+np.sin(a)[None,:,None]*a2);P=c+d*r;P=P+nz(d)*(.0012*np.sin(a*5)[None,:,None]);N=nz(d);u=np.broadcast_to(a[None]/(2*np.pi),P.shape[:2]);v=np.broadcast_to(q[:,None]/np.pi,P.shape[:2]);o.grid(mask,tl,P,N,np.stack([(v*.7+.1),(u*1.0)*.5+.1],-1)) # strands wind round the knot
def build(c,hd,body,rs):
    st=hd.st;o=Out();R=rnd(rs);k=st['style'];hd.soft=gaussian_filter(np.maximum(hd.full,grey_dilation(np.concatenate([hd.full]*3,1),(9,7))[:,len(hd.az):2*len(hd.az)]*(hd.el[:,None]<12)),(1.6,2.0),mode=('nearest','wrap'));kt=o.tile(locks(rs+50,st));top=lambda d:sm(nz(d)[...,1],.15,.80)
    if k in('tail','bun'):st=hd.st=dict(rag=.5,edge=17)|{'from':-7}|st
    if k in('crop','back'):
        ln,sd_=st.get('len',.02),st.get('side',.006);fr=st.get('fringe',0);fa=(lambda a:fr*(1-sm(np.abs(a),34,62))) if fr else None;q=st.get('quiff',0)
        def th(d,s,v):
            a,e=hd.ang(d);t=sd_*sm(s,-1,22)+(ln-sd_)*top(d)*sm(s,2,15 if not q else 9);f=(1-sm(np.abs(a),40,70))*sm(e,15,35);t=t+f*(.004*sm(s,-6,6) if fr else 0)+q*f*np.exp(-((s-9)/11)**2)
            if 'sidepart' in st:x=d[...,0]*.1-st['sidepart'];t=t*(1-.55*np.exp(-(x/.006)**2)*sm(d[...,2],-.5,.1)*top(d))
            return t
        pole=st.get('whorl',(.14,.80,-.58));surf,qm=radial(o,hd,st,rs,pole,th,fringe=fa,swirl=st.get('swirl',.22),lump=st.get('lump',.0016),NU=st.get('NU',56))
        n=st.get('n',230);over(o,kt,surf,R,n,3,lambda d,s,v:.018+(.026 if not fr else .030)*top(d),st.get('w',.012),lambda d,s,v:(.0015+.0045*top(d))*st.get('lift',1),lambda d,s,v:(s>6)*(.12+.88*top(d))*sm(s,4,18),rev=False,masks=(1,2))
        # the front edge and the crown are never quite even
        if fr:over(o,kt,surf,R,46,3,.030,.010,.0035,lambda d,s,v:float(d[2]>.35 and 0<s<16),masks=(1,2))
        if q:over(o,kt,surf,R,60,3,.040,.014,.005,lambda d,s,v:float(d[2]>.3 and 1<s<12),rev=True,masks=(1,2))
    elif k in('tail','bun'):
        tie=hd.c+np.array(st.get('tie',(0,.01,-.115)));d=tie-hd.c;vol=st.get('th',.008)
        def th(d_,s,v):return vol*sm(s,-2,16)*(.75+.45*top(d_))+.004*(1-sm(v,0,.12))
        fr=st.get('fringe',0);surf,qm=radial(o,hd,st,rs,d,th,swirl=0,lump=.0010,lumps=(5.,.9),NU=60,NV=12);over(o,kt,surf,R,70,4,.05,.010,.0012,lambda d_,s,v:float(s>8 and v>.2),rev=True,masks=(1,))
        over(o,kt,surf,R,12,3,.016,.005,.0008,lambda d_,s,v:float(2<s<9),masks=(1,)) # short hairs at the edge
        rr=hd.rad(nz(d)[None])[0];b=hd.c+nz(d)*(rr+.010)
        if k=='tail':
            l=st.get('tail',.25);t=np.linspace(0,1,10);ang=np.radians(12+70*sm(t,0,.45));st_=l/9;pth=[b-nz(d)*.006]
            for a in ang[:-1]:pth.append(pth[-1]+np.array([0,-np.sin(a),-np.cos(a)])*st_)
            pth=np.array(pth);rad=st.get('fat',.019)*np.interp(t,[0,.06,.25,.6,1],[.55,.62,1.,.95,.45]);pc=clearance(pth[:,None],body,.016,hd.c[1]-.08)[:,0];pth=gaussian_filter1d(pc,1,axis=0,mode='nearest');tube(o,st,rs+7,pth,rad)
            e=np.array([0,0,1.]);tl2=None;ti=np.linspace(0,2*np.pi,7);ax=nz(pth[2]-pth[0]);e1=nz(np.cross(ax,[1,0,0]));e2=np.cross(ax,e1);P=pth[1]+np.stack([(np.cos(ti)[:,None]*e1+np.sin(ti)[:,None]*e2)*(rad[1]+.0035)+ax*z for z in(-.005,.006)]);o.band=(P,c.get('band','#3b2c35'))
        else:
            r=st.get('bun',.028);tl=o.tile(picture(240,240,rs+9,st,None));ball(o,tl,b+nz(d)*r*.55,r,d);ball(o,tl,b+nz(d)*r*.3+np.array([.003,-.004,0]),r*.94,d+np.array([.03,.02,0]))
    elif k=='perm':
        f=st.get('len',.026)
        def th(d,s,v):a,e=hd.ang(d);return f*(.45+.55*top(d))*sm(s,-4,16)*(1-.25*(np.abs(np.abs(a)-95)<20)*(e<5))
        surf,qm=radial(o,hd,st,rs,(.05,.97,-.24),th,NU=72,NV=16,swirl=.5,lump=st.get('lump',.0034),lumps=(1.2,1.0),past=6,fringe=lambda a:6*(1-sm(np.abs(a),30,60))+11*np.exp(-((np.abs(a)-70)/13)**2)+11*np.exp(-((np.abs(a)-128)/22)**2)+6*sm(np.abs(a),140,170));over(o,kt,surf,R,st.get('n',110),4,.026,.014,.0035,lambda d,s,v:float(s>-1),masks=(1,2),sway=.7)
    else:
        S,tl=curtain(o,hd,st,rs,body,st.get('drop',.10),R)
        # single locks over the sheets, most at the front edge and the ends
        for side in(1,-1):
            f=S[(side,0)]
            for i in range(st.get('n',34)):
                s=R.random()**(1.6 if i%2 else 1);t0=.12+.55*R.random();L_=.25+.2*R.random();t=np.linspace(t0,min(1.03,t0+L_),5);p,u=f(np.full(5,s)+.02*np.linspace(0,1,5)*R.normal(),t);p=clearance(p[:,None],body,.008,hd.c[1]-.08)[:,0];ou=nz(p-hd.c);ou[:,1]*=.3;ou=nz(ou);p=p+ou*(.0012+.0022*R.random()*np.linspace(0,1,5)[:,None]);tn=nz(np.gradient(p,axis=0));sv=nz(np.cross(tn,ou));w=.012*(.7+.6*R.random())*(1-.4*np.linspace(0,1,5)**2);k_=int(R.integers(0,3));tt=np.linspace(0,1,5);o.grid(1,kt,np.stack([p-sv*w[:,None]/2,p+sv*w[:,None]/2],1),np.stack([ou-sv*.25,ou+sv*.25],1),np.stack([np.stack([0*tt+(k_+.04)/3,tt],-1),np.stack([0*tt+(k_+.96)/3,tt],-1)],1))
    if st.get('bangs'):
        # a light fringe over the brow
        tb=o.tile(picture(260,160,rs+21,st|dict(thin=.2),None,tip=.45));g=st['bangs']
        for mask,kk in LV:
            nu,nv=max(4,round(14*kk)),max(4,round(7*kk));x=np.linspace(-1,1,nu+1);t=np.linspace(0,1,nv);xx,tt=np.broadcast_arrays(x[None],t[:,None]);az=xx*(30+18*tt);el=62-(62-g)*tt-6*np.abs(xx)*tt;d=hd.dir(az,el);P=hd.c+d*(hd.rad(d)+.010+.004*np.sin(np.pi*tt))[...,None];N=gridnormal(P,d,False);o.grid(mask,tb,P,N,np.stack([(xx+1)/2*.96+.02,tt],-1))
    return o
