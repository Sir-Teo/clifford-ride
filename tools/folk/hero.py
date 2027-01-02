# hero.py : one invented person: body, cloth, hair, face, pictures.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mh import *
from cloth import *
from folk import REF,between,CHILD
V2=ROOT+'/v2'
def warp2(P,W,J,sex):
    R=REF[sex].copy();k=R[7,1]/J[7,1];J=J*k;dz=R[7,2]-J[7,2]
    for b in(0,1,2,3,4,5,6,10):R[b]=J[b]+[0,0,dz]
    for b in(14,18):R[b,1]=J[b,1];R[b,2]=J[b,2]+dz
    for b in(16,17,20,21):R[b,1]=J[b,1]
    M=np.zeros((22,3,4))
    for b in range(22):
        A=np.eye(3)
        if b in CHILD and b not in(0,1,2,3,4,6,10,16,20):
            a=J[CHILD[b]]-J[b];c=R[CHILD[b]]-R[b];s=np.clip(np.linalg.norm(c)/np.linalg.norm(a),.75,1.3);u=a/np.linalg.norm(a);A=between(a,c)@(np.eye(3)+(s-1)*np.outer(u,u))
        elif b in(9,13):A=between(J[b]-J[b-1],R[b]-R[b-1])
        M[b,:,:3]=A;M[b,:,3]=R[b]-A@J[b]
    def go(P,W,D=None):
        B=np.einsum('nb,bij->nij',W,M)
        return np.einsum('nij,nj->ni',B[:,:,:3],(P if D is None else D)*k)+(0 if D is not None else B[:,:,3])
    return go,k,R
def stand_pose(sex):
    M=np.load(f'{ROOT}/raw/{sex}_idle_neutral_01.npz',allow_pickle=True)['M'];return M[len(M)//3].astype(float)
def person(c):
    clear();s=c['sex'];V=body('male' if s=='m' else 'female',c['age'],c.get('weight',.5),c.get('muscle',.5),c.get('height',.5),c.get('shape',{}));V=curl(V)
    u='expression/units/asian/'
    for n_,w_ in dict({'mouth-corner-puller':.30,'mouth-compression':.10,'eye-left-slit':.16,'eye-right-slit':.20,'eyebrows-left-extern-up':.20,'eyebrows-right-extern-up':.13,'eyebrows-left-inner-up':.24,'eyebrows-right-inner-up':.19,'mouth-elevation':0}|c.get('face',{})).items():
        i_,d_=target(u+n_);V[i_]+=d_*w_
    W=BW/np.maximum(BW.sum(1,keepdims=True),1e-9);J=joints(V)/10;F=[f for f,g in zip(BF,BG) if g=='body'];u=np.unique(np.concatenate([np.array(f) for f in F]));sole=V[u,1].min()/10;V=V/10;V[:,1]-=sole;J[:,1]-=sole
    go,k,R=warp2(V,W,J,s);P=go(V,W);return V,W,J,go,k,R,P
from scipy.spatial import cKDTree
import json,math
rnd=np.random.default_rng
def sm(x,a=0,b=1):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def L2(h):h=h.lstrip('#');return (np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]))**2.2
class Part:
    def __init__(s,**k):s.ao=True;s.mask=7;s.tile=None;s.NH=None;s.paint=None;s.dens=900;s.__dict__.update(k)
def tris(F):return np.array([(f[0],f[i],f[i+1]) for f in F for i in range(1,len(f)-1)])
def unwrap(P,F,lab):
    # one island per label, angle based, in metres
    o=mesh('u',P,F);me=o.data;me.uv_layers.new(name='u');bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table()
    for e in bm.edges:e.seam=len({lab[f.index] for f in e.link_faces})>1 or len(e.link_faces)<2
    bm.to_mesh(me);bm.free();active(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=0);bpy.ops.object.mode_set(mode='OBJECT')
    uv=np.empty(len(me.loops)*2);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);L=[list(p.loop_indices) for p in me.polygons]
    T,TU=[],[]
    for f,l in zip(F,L):
        for i in range(1,len(f)-1):T.append((f[0],f[i],f[i+1]));TU.append((l[0],l[i],l[i+1]))
    T,TU=np.array(T),np.array(TU);fl=np.concatenate([[x]*(len(f)-2) for x,f in zip(lab,F)]);bpy.data.objects.remove(o)
    key=np.column_stack([np.repeat(fl,3),T.ravel(),np.round(uv[TU.ravel()]*1e5)]).astype(np.int64);_,fi,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);uv=uv[TU.ravel()[fi]];TU=inv.reshape(-1,3)
    for k in np.unique(fl):
        q=fl==k;a=np.linalg.norm(np.cross(P[T[q][:,1]]-P[T[q][:,0]],P[T[q][:,2]]-P[T[q][:,0]]),axis=1).sum();e1,e2=uv[TU[q][:,1]]-uv[TU[q][:,0]],uv[TU[q][:,2]]-uv[TU[q][:,0]];u=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum();i=np.unique(TU[q]);uv[i]*=np.sqrt(a/max(u,1e-9))
        # turn each piece so that the cloth runs up the picture
        v=P[T[q].ravel()];w=uv[TU[q].ravel()];A=np.linalg.lstsq(np.column_stack([w,np.ones(len(w))]),v[:,1],rcond=None)[0][:2];n=np.hypot(*A)
        if n>1e-6:
            c,s_=A[1]/n,A[0]/n;uv[i]=uv[i]@np.array([[c,s_],[-s_,c]])
    return T,TU,uv,fl
# ---------- cloth patterns: uv in metres -> linear colour factor and relief in metres
def noise(shape,sig,seed):
    a=gaussian_filter(rnd(seed).standard_normal(shape),sig,mode='wrap');return a/a.std()
def fabric(c,U,V,seed):
    base=L2(c['col']);k=c.get('pattern','plain');n=np.zeros(U.shape);col=np.ones(U.shape+(3,))*base
    g=noise((512,512),1.1,seed);q=g[(V*900).astype(int)%512,(U*900).astype(int)%512];g2=noise((256,256),9,seed+1);q2=g2[(V*400).astype(int)%256,(U*400).astype(int)%256]
    amt=c.get('mel',.05);col*=(1+amt*q+.035*q2)[...,None]
    if k=='stripe':
        w=c.get('w',.022);m=((V/w)%1<c.get('duty',.4)) if c.get('dir','h')=='h' else ((U/w)%1<c.get('duty',.4));col=np.where(m[...,None],L2(c['col2'])*(1+amt*q)[...,None],col)
    elif k=='check':
        w=c.get('w',.03);a=sm(np.abs((U/w)%1-.5),.24,.27);b=sm(np.abs((V/w)%1-.5),.24,.27);t=(a+b)/2;col=col*(1-t[...,None])+L2(c['col2'])*t[...,None]
        if 'col3' in c:f=((np.abs((U/w)%1-.1)<.03)|(np.abs((V/w)%1-.1)<.03));col=np.where(f[...,None],L2(c['col3']),col)
    elif k=='floral': # a small print of blossoms and leaves, drawn here
        R=rnd(seed+5);S=.16;pts=R.random((34,2))*S;pc=[L2(x) for x in c['cols']]
        uu,vv=U%S,V%S
        for i,(x,y) in enumerate(pts):
            dx=(uu-x+S/2)%S-S/2;dy=(vv-y+S/2)%S-S/2;r=np.hypot(dx,dy);a=np.arctan2(dy,dx)+i;R0=(.007+.006*R.random());pet=R0*(.62+.38*np.abs(np.cos(a*2.5)));m=sm(pet-r,-.0006,.0006);cc=pc[i%len(pc)]*(.8+.4*R.random());sh=(1-.35*np.clip(1-r/R0,0,1))
            col=col*(1-m[...,None])+cc*sh[...,None]*m[...,None]
            if i%2:
                lx,ly=dx-R0*1.5,dy;m=sm(.0035-np.hypot(lx*.55,ly*1.4),-.0005,.0005);col=col*(1-m[...,None])+pc[-1]*m[...,None]
    if c.get('weave')=='denim':
        d=np.sin((U+V)*2*np.pi*520)*.5;w=noise((512,512),(7,.6),seed+3)[(V*1400).astype(int)%512,(U*1400).astype(int)%512];col*=(1+.13*w+.05*d)[...,None]
    return np.clip(col,0,.9),n
def line(d,at,w=.0007):return np.exp(-((d-at)/w)**2)
# ---------- hair
AZ=np.array([0,25,50,72,88,104,130,155,180.])
def head_frame(P,W,eyes):
    h=P[W[:,5]>.6];ye=np.mean([e[1] for e in eyes]);up=h[h[:,1]>ye+.02];return np.array([0,ye+.018,(up[:,2].min()+up[:,2].max())/2-.005])
def angles(P,c):
    d=P-c;r=np.linalg.norm(d,axis=1);return np.degrees(np.arctan2(d[:,0],d[:,2])),np.degrees(np.arcsin(np.clip(d[:,1]/np.maximum(r,1e-6),-1,1))),r
def scalp(P,c,st,soft=4.,jag=1.):
    az,el,_=angles(P,c);H=np.array(st.get('line',[34,32,24,8,-6,-4,-22,-32,-36]),float);h=np.interp(np.abs(az),AZ,H)-st.get('low',10. if st['style'] in('bob','long') else 6.5)*sm(np.abs(az),62,38)+jag*(1.3*np.sin(az*.21+1)+1.0*np.sin(az*.57)+.8*np.sin(az*1.31+2));return sm(el-h,-soft*.5,soft)
def strands(w,h,seed,st,dens=1.,curl=0,tip=.55):
    # lengths of hair on a card: root at the top, loose ends below
    S=3;W_,H_=w*S,h;a=np.zeros((H_,W_));l=np.zeros((H_,W_));R=rnd(seed);n=int(w*.62*dens);y=np.arange(H_);dark,light=L2(st['col']),L2(st.get('grey','#b9b6b0'));mix=st.get('mix',0);rgb=np.ones((H_,W_,3))*dark
    for i in np.argsort(R.random(n)):
        x0=(.06+.88*R.random())*W_;e=(tip+(1-tip)*R.random())*H_ if i%4 else H_*(.35+.5*R.random());amp=(.02+.05*R.random())*W_;ph=R.random()*6;dr=(R.random()-.5)*.22*W_;x=x0+dr*(y/H_)**2+amp*np.sin(y/H_*(2+R.random()*2)+ph)*(y/H_)+(curl*W_*.10*np.sin(y/H_*curl*9+ph*.3) if curl else 0);th=S*(.75+.7*R.random())*np.clip((e-y)/(H_*.16),0,1)**.6
        g_=R.random()<mix;c=(light*.55+dark*.45 if g_ and mix<.3 else light*.8 if g_ else dark)*(.62+.75*R.random());th=th*(.6 if g_ and mix<.3 else 1);xi=np.arange(W_)[None];m=np.clip((th*np.clip((y-H_*.42*((i*.618)%1)**1.5)/(H_*.07),0,1))[:,None]-np.abs(xi-x[:,None])+.5,0,1)*((y<e)&(y>H_*.42*((i*.618)%1)**1.5))[:,None]
        rgb=rgb*(1-m[...,None])+c*m[...,None];a=np.maximum(a,m)
    a=a.reshape(H_,w,S).mean(2);rgb=rgb.reshape(H_,w,S,3).mean(2);rgb*=(.55+.45*sm(np.arange(H_)/H_,0,.35))[:,None,None];
    # locks close up towards the root, and stay open at the ends
    if st.get('full'):y_=np.arange(H_)/H_;x_=np.abs((np.arange(w)+.5)/w*2-1);core=np.clip((1-x_)*7,0,1)[None]*sm(y_,.0,.04)[:,None]*(1-sm(y_,st['full'],st['full']+.22))[:,None];a=np.maximum(a,core)
    return rgb,np.clip(a*1.25,0,1)
def groom(hd,c,st,N,width,seg,seed,lo=0):
    # hd: dict(P,F,bvh,W). Returns quads as strips: P,N,UV(tile 0..1),tri,W
    R=rnd(seed);P,T=hd['P'],hd['T'];m=scalp(P,c,st,3.);tm=m[T].mean(1);A=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1)*(tm>.35);ti=R.choice(len(T),size=N*12,p=A/A.sum());b=R.random((N*12,2));b[b.sum(1)>1]=1-b[b.sum(1)>1];q=P[T[ti,0]]*(1-b.sum(1))[:,None]+P[T[ti,1]]*b[:,:1]+P[T[ti,2]]*b[:,1:]
    # even spacing
    hl=scalp(q,c,st,26.,.4);gq=1+1.5*(1-hl)**2*(3 if st['style'] in('tail','bun') else 1)+(1.5*np.exp(-((q[:,0]-st.get('part',0))/.016)**2)*(q[:,1]>c[1]+.05) if st['style'] in('bob','long') else 0)+(1.3*np.exp(-(np.linalg.norm(q-c-np.array([.012,.085,-.055]),axis=1)/.034)**2) if st['style']=='crop' else 0);d=np.full(len(q),1e9);pick=[0]
    for _ in range(N-1):d=np.minimum(d,((q-q[pick[-1]])**2).sum(1));pick.append(int((d*gq*gq).argmax()))
    q=q[pick];hl=hl[pick];az,el,_=angles(q,c);k=st['style'];PP,NN,UU,TT=[],[],[],[];n=0;bvh=hd['bvh'];xp=st.get('part',.0)
    tie=c+np.array(st.get('tie',(0,.01,-.115)))
    def emit(path,w0,taper,var,nb=None):
        nonlocal n
        path=np.array(path);t=np.gradient(path,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True)
        o=path-c;o[:,1]*=.55;o/=np.linalg.norm(o,axis=1,keepdims=True)
        if nb is not None:o=nb
        s=np.cross(t,o);s/=np.maximum(np.linalg.norm(s,axis=1,keepdims=True),1e-6);m_=len(path);v=np.linspace(0,1,m_)
        for i in range(m_):
            w=w0*(1-taper*v[i]**2)*(.45+.55*min(1,i));a=path[i]-s[i]*w/2;b_=path[i]+s[i]*w/2;PP.extend([a,b_]);NN.extend([o[i]*.93-s[i]*.3,o[i]*.93+s[i]*.3]);UU.extend([(var,0.,v[i]),(var,1.,v[i])])
            if i<m_-1:z=n+i*2;TT.extend([(z,z+1,z+2),(z+1,z+3,z+2)])
        n+=2*m_
    order=np.argsort(el)
    for idx in order:
        p=q[idx].copy();h=bvh.find_nearest(Vector(p));nr=np.array(h[1]);a,e=az[idx],el[idx];r1=R.random();front=abs(a)<55 and e<st.get('fringe_el',58);L=st['len'];lay=R.random()
        top=sm(e,15,60)
        if k in('crop','back') and (top<.12 and R.random()<(.12 if abs(a)>115 else .5) or hl[idx]<.4 and top<.45 and abs(a)<115):continue
        if k=='crop':
            wh=c+np.array([.012,.085,-.055]);f=p-wh;f-=nr*(f@nr);f/=max(np.linalg.norm(f),1e-5);sw=np.array([st.get('sweep',.5),0,.25]);f=f+sw*top*.9*(1 if e<75 else .5)+np.array([0,-.5*(1-top),0]);L=st['side']+(st['len']-st['side'])*top;lift=st.get('lift',.30)*top+.10*(1-top)
            fz=sm(abs(a),75,45)*(1-sm(e,50,72)) if 0 else (1-sm(abs(a),45,75))*(1-sm(e,55,75))*top;f=f*(1-fz)+np.array([st.get('sweep',.5)*1.5,.55,-.2])*fz;f-=nr*(f@nr);lift+=.25*fz;L*=1-.35*fz
            if st.get('fringe') and fz>.3:f=np.array([st.get('sweep',.5)*.7,-.45,.75]);f-=nr*(f@nr);f/=max(np.linalg.norm(f),1e-5);lift=.42;L*=1.35
        elif k=='back':
            f=np.array([.25*np.sign(p[0]-xp),.05,-1.]);f=f if e>0 else np.array([0,-1,-.3]);L=st['side']+(st['len']-st['side'])*top;lift=.28*top+.1
        elif k in('bob','long'):
            sd=np.sign(p[0]-xp) or 1;f=np.array([sd*.9*sm(e,10,75)+sd*.05,-1+.7*sm(e,45,80),-.25 if abs(a)<70 else 0.]);f=f*(1-.8*sm(-abs(a),-48,-20)*(1-sm(e,55,75)))+np.array([sd,-.12,-.30])*.8*sm(-abs(a),-48,-20)*(1-sm(e,55,75));L=st['len']*(1.+.38*top) ;lift=.20*top+.06
            if st.get('fringe') and abs(a)<42 and e<66:f=np.array([p[0]*3,-1,.45]);L=.062+.045*top;lift=.35
        elif k=='perm':
            f=np.array([p[0]*6,-.4,.15 if abs(a)<60 else -.3]);L=st['len'];lift=.75
        else: # drawn back to a tie
            g=tie-p;f=g/np.linalg.norm(g);L=np.linalg.norm(g)*1.06;lift=.10+.12*top
        L*=.82+.36*r1;f=np.array(f,float);f-=nr*(f@nr)*.9;f/=max(np.linalg.norm(f),1e-5);lift*=(.35+.65*sm(np.linalg.norm(p-c-np.array([.012,.085,-.055])),.02,.06)) if k=='crop' else 1;dv=f+nr*lift*(.6+.8*lay);dv/=np.linalg.norm(dv);step=L/seg;path=[p-nr*.002-(f*.011*(1-.6*r1) if k in('tail','bun') else 0)];off=(st.get('vol',.0055 if k in('bob','long') else .008))*(.35+1.1*lay)*(.5+.5*top if k in('crop','back') else 1);ph=R.random()*6.28
        for i in range(seg):
            x=path[-1]+dv*step
            if k=='tail' or k=='bun':g=tie-x;dv=g/max(np.linalg.norm(g),1e-4)
            elif k in('bob','long'):dv=dv*np.array([.55,1,.55])+np.array([0,-1.,0])*st.get('grav',1.5)
            elif k=='perm':dv=dv+np.array([np.cos(ph+i*2.1)*.9,-.55,np.sin(ph+i*2.1)*.9])
            else:dv=dv+f*.55+np.array([0,-.42,0])*(1-top*.35)
            if k in('bob','long') and x[2]>c[2]+.02 and x[1]<c[1]+.055:
                # the face stays clear: locks part over the brow and hang at its sides
                sd=np.sign(p[0]-xp) or 1;lim=.040+.022*sm(c[1]+.055-x[1],0,.05);x[0]=sd*max(sd*x[0],lim)
            h=bvh.find_nearest(Vector(x));v=np.array(h[0]);nn=np.array(h[1]);dist=(x-v)@nn;want=off*min(1,(i+1)/2.)
            if dist<want:x=v+nn*want
            elif k in('bob','long') and dist>off+.004 and x[1]>c[1]-.075:x=v+nn*(off+.004)
            elif k in('tail','bun') and dist>off*1.6:x=v+nn*off*1.6
            if k in('bob','long') and x[1]<=c[1]-.06:
                q_=(x-c)*[1,0,1];l_=np.linalg.norm(q_);x=x-q_*max(0,1-(.088+.008*lay)/max(l_,1e-4))
            g=x-path[-1];g=g/max(np.linalg.norm(g),1e-5);dv=.5*dv/np.linalg.norm(dv)+.5*g;dv/=np.linalg.norm(dv);path.append(path[-1]+g*step if k not in('tail','bun') else x)
        if k in('bob','long') and st.get('under'): # ends turn in towards the neck
            e_=np.array([c[0],0,c[2]])-np.array(path)*np.array([1,0,1]);e_/=np.maximum(np.linalg.norm(e_,axis=1,keepdims=True),1e-4);path=np.array(path)+e_*(np.linspace(0,1,seg+1)**4*.03)[:,None]
        if k in('bob','long') and any((lambda h_,x_:h_[3]>.030 and x_[1]>c[1]-.07)(bvh.find_nearest(Vector(x_)),x_) for x_ in np.array(path)):continue
        emit(path,width*(.75+.5*R.random())*(.45+.55*hl[idx])*(.75 if k=='crop' and e<12 else 1),st.get('taper',.35),int(R.integers(0,3)))
    if k=='tail':
        M=max(6,int(N*.16));tl=st.get('tail',.27)
        for i in range(M):
            an=2*np.pi*i/M;rr=.012*np.sqrt(R.random());p=tie+np.array([np.cos(an)*rr,np.sin(an)*rr,-.006]);dv=np.array([np.cos(an)*.18,.12,-1.]);path=[p+[0,0,.012]];l=tl*(.8+.3*R.random());s_=max(3,seg+1)
            for j in range(s_):dv=dv/np.linalg.norm(dv)+np.array([0,-.95,.10]);dv/=np.linalg.norm(dv);path.append(path[-1]+dv*l/s_)
            path=np.array(path);o=path-path.mean(0);ax=tie+np.array([0,-.1,-.05]);nb=path*[1,0,1]-ax*[1,0,1]+np.array([np.cos(an)*.02,.006,-.012]);nb/=np.linalg.norm(nb,axis=1,keepdims=True);emit(path,width*1.15,.5,i%3,nb)
    if k=='bun':
        M=max(8,int(N*.14));r0=st.get('bun',.028);bc=tie+np.array([0,.004,-r0*.75])
        for i in range(M):
            ax=R.standard_normal(3)*[.35,.35,1];ax/=np.linalg.norm(ax);u=np.cross(ax,[0,1,.1]);u/=np.linalg.norm(u);v=np.cross(ax,u);a0=R.random()*6.28;s_=max(4,seg);path=np.array([bc+(u*np.cos(a0+t)+v*np.sin(a0+t))*r0*(.85+.2*R.random()) for t in np.linspace(0,2.6,s_+1)]);nb=path-bc;nb/=np.linalg.norm(nb,axis=1,keepdims=True);emit(path,width*1.2,.1,i%3,nb)
    PP=np.array(PP);NN=np.array(NN);NN/=np.linalg.norm(NN,axis=1,keepdims=True);return PP,NN,np.array(UU),np.array(TT)
from scipy.ndimage import distance_transform_edt
def skyline(boxes,AW,AH,s,pad=8):
    order=sorted(range(len(boxes)),key=lambda i:-boxes[i][1]);sky=[(0,0,AW)];out={}
    for i in order:
        w=int(np.ceil(boxes[i][0]*(s if boxes[i][2] else 1)))+pad;h=int(np.ceil(boxes[i][1]*(s if boxes[i][2] else 1)))+pad;best=None
        for n in range(len(sky)):
            x0=sky[n][0]
            if x0+w>AW:continue
            yy=0;m=n;rem=w
            while rem>0 and m<len(sky):yy=max(yy,sky[m][1]);rem-=sky[m][2];m+=1
            if yy+h<=AH and(best is None or yy+h<best[0]):best=(yy+h,x0,yy)
        if not best:return None
        t,x0,yy=best;out[i]=(x0+pad//2,yy+pad//2);new=[]
        for a,b_,c in sky:
            if a+c<=x0 or a>=x0+w:new.append((a,b_,c));continue
            if a<x0:new.append((a,b_,x0-a))
            if a+c>x0+w:new.append((x0+w,b_,a+c-x0-w))
        new.append((x0,t,w));sky=sorted(new)
    return out
def raster(ids,bar,T,XY,base):
    H,W=ids.shape
    for k,t in enumerate(T):
        a,b,c=XY[t[0]],XY[t[1]],XY[t[2]];x0,x1=int(max(0,min(a[0],b[0],c[0])-.5)),int(min(W-1,max(a[0],b[0],c[0])+.5));y0,y1=int(max(0,min(a[1],b[1],c[1])-.5)),int(min(H-1,max(a[1],b[1],c[1])+.5))
        d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-9 or x1<x0 or y1<y0:continue
        X=np.arange(x0,x1+1)[None]+.5;Y=np.arange(y0,y1+1)[:,None]+.5;v=((X-a[0])*(c[1]-a[1])-(Y-a[1])*(c[0]-a[0]))/d;w=((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/d;u=1-v-w;e=-.02;m=(u>=e)&(v>=e)&(w>=e)
        if not m.any():continue
        yy,xx=np.nonzero(m);ids[yy+y0,xx+x0]=base+k;bar[yy+y0,xx+x0]=np.column_stack([u[m],v[m],w[m]])
def at(img,uv): # bilinear, v up as in the source files
    h,w=img.shape[:2];x=np.clip(uv[:,0]*w-.5,0,w-1.001);y=np.clip((1-uv[:,1])*h-.5,0,h-1.001);i,j=x.astype(int),y.astype(int);f,g=(x-i)[:,None],(y-j)[:,None];return img[j,i]*(1-f)*(1-g)+img[j,i+1]*f*(1-g)+img[j+1,i]*(1-f)*g+img[j+1,i+1]*f*g
def uvislands(a):
    r=np.arange(a.TU.max()+1)
    def f(x):
        while r[x]!=x:r[x]=r[r[x]];x=r[x]
        return x
    for p,q,s in a.TU:p=f(p);r[f(q)]=p;r[f(s)]=p
    g=np.array([f(x) for x in a.TU[:,0]]);out=[]
    for k in np.unique(g):out.append(g==k)
    return out
def atlas(parts,AW,AH,save,bake=640):
    boxes,own=[],[]
    for pi,a in enumerate(parts):
        if a.tile is not None:boxes.append((a.tile[0].shape[1],a.tile[0].shape[0],False));own.append((pi,None,None,None,1));continue
        for sel in uvislands(a):
            u=a.uv[a.TU[sel]].reshape(-1,2);lo,hi=u.min(0),u.max(0);P=a.P[a.T[sel]];area=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1).sum();U=a.uv[a.TU[sel]];e1,e2=U[:,1]-U[:,0],U[:,2]-U[:,0];ua=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum();m=np.sqrt(area/max(ua,1e-12));d=a.dens(P) if callable(a.dens) else a.dens
            boxes.append(((hi[0]-lo[0])*m*d,(hi[1]-lo[1])*m*d,True));own.append((pi,sel,lo,m*d,d))
    a_,b_=.2,2.5
    for _ in range(16):
        s=(a_+b_)/2
        if skyline(boxes,AW,AH,s):a_=s
        else:b_=s
    s=a_;pl=skyline(boxes,AW,AH,s);ids=np.full((AH,AW),-1,int);bar=np.zeros((AH,AW,3));rgb=np.zeros((AH,AW,3));alpha=np.ones((AH,AW));hgt=np.zeros((AH,AW));nt=np.zeros((AH,AW,3));nt[...,2]=1;off=np.cumsum([0]+[len(a.T) for a in parts]);part=np.full((AH,AW),-1);tex=np.zeros((AH,AW))
    for a in parts:a.q=np.zeros((len(a.uv),2)) if a.tile is None else None
    for i,(pi,sel,lo,k,dn) in enumerate(own):
        a=parts[pi];x,y=pl[i]
        if a.tile is not None:
            t,al,tn=a.tile;h,w=al.shape;rgb[y:y+h,x:x+w]=t;alpha[y:y+h,x:x+w]=al;part[y:y+h,x:x+w]=pi
            if tn is not None:nt[y:y+h,x:x+w]=tn
            a.q=np.column_stack([x+.5+a.uv[:,0]*(w-1),y+.5+a.uv[:,1]*(h-1)]);continue
        H=(a.uv[a.TU[sel]][...,1].max()-lo[1])*k*s;u=np.unique(a.TU[sel]);a.q[u]=np.column_stack([x+(a.uv[u,0]-lo[0])*k*s,y+H-(a.uv[u,1]-lo[1])*k*s]);
        tid=np.where(sel)[0]
        x1,y1=int(x+(a.uv[a.TU[sel]][...,0].max()-lo[0])*k*s)+6,int(y+H)+6;x0,y0=max(0,x-4),max(0,y-4);x1,y1=min(AW,x1),min(AH,y1);I=np.full((y1-y0,x1-x0),-1);B=np.zeros(I.shape+(3,));raster(I,B,a.TU[sel],a.q-[x0,y0],0);ok=I>=0
        if not ok.any():continue
        d,(iy,ix)=distance_transform_edt(~ok,return_indices=True);m=(d<4.5);I,B=I[iy,ix],B[iy,ix];w=part[y0:y1,x0:x1];m&=(w<0)|ok;ids[y0:y1,x0:x1][m]=off[pi]+tid[I[m]];bar[y0:y1,x0:x1][m]=B[m];w[m]=pi;tex[y0:y1,x0:x1][m]=1/(dn*s)
    print('atlas scale',round(s,2),flush=True)
    for pi,a in enumerate(parts):
        if a.tile is not None:continue
        m=part==pi
        if not m.any():continue
        t=ids[m]-off[pi];b=bar[m];f=lambda v:(v[a.T[t]]*b[...,None]).sum(1);fu=lambda v:(v[a.TU[t]]*b[...,None]).sum(1);r=a.paint(f,fu,t,b);rgb[m]=r[0]
        if len(r)>1 and r[1] is not None:hgt[m]=r[1]
        if len(r)>2 and r[2] is not None:alpha[m]=r[2]
        # the true surface against the smoothed one the vertices carry
        N=f(a.N);N/=np.linalg.norm(N,axis=1,keepdims=True);Hn=f(a.NH) if a.NH is not None else N;Hn=Hn/np.maximum(np.linalg.norm(Hn,axis=1,keepdims=True),1e-9)
        q=a.q[a.TU];P=a.P[a.T];e1,e2=P[:,1]-P[:,0],P[:,2]-P[:,0];u1,u2=q[:,1]-q[:,0],q[:,2]-q[:,0];det=u1[:,0]*u2[:,1]-u1[:,1]*u2[:,0];det=np.where(np.abs(det)<1e-9,1e-9,det)[:,None];Tg=((e1*u2[:,1:]-e2*u1[:,1:])/det)[t];Bg=((e2*u1[:,:1]-e1*u2[:,:1])/det)[t]
        Tg-=N*(Tg*N).sum(1,keepdims=True);Bg-=N*(Bg*N).sum(1,keepdims=True);Tg/=np.maximum(np.linalg.norm(Tg,axis=1,keepdims=True),1e-9);Bg/=np.maximum(np.linalg.norm(Bg,axis=1,keepdims=True),1e-9);nt[m]=np.column_stack([(Hn*Tg).sum(1),(Hn*Bg).sum(1),np.maximum((Hn*N).sum(1),.15)])
    gy,gx=np.gradient(hgt);e=(ids>=0)&~(gaussian_filter((part<0).astype(float),1)>.3);tx=np.maximum(tex,1e-5);nt[...,0]-=np.where(e,np.clip(gx/tx,-1.2,1.2),0);nt[...,1]-=np.where(e,np.clip(gy/tx,-1.2,1.2),0);nt/=np.linalg.norm(nt,axis=2,keepdims=True)
    for a in parts:a.q=a.q/[AW,AH]
    # shade baked by rays over the whole dressed figure
    ao=np.ones((AH,AW))
    if bake:
        P,F,UVs=[],[],[];n=0
        for a in parts:
            if not a.ao:continue
            P.append(a.P);F.append(a.T+n);UVs.append(a.q[a.TU].reshape(-1,2));n+=len(a.P)
        o=mesh('ao',np.concatenate(P),np.concatenate(F));me=o.data;me.uv_layers.new(name='u');q=np.concatenate(UVs).copy();q[:,1]=1-q[:,1];me.uv_layers[0].data.foreach_set('uv',q.ravel().astype('f4'));me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));mt=bpy.data.materials.new('m');mt.use_nodes=True;me.materials.append(mt);im=bpy.data.images.new('ao',bake*AW//AH,bake,float_buffer=True);tn=mt.node_tree.nodes.new('ShaderNodeTexImage');tn.image=im;mt.node_tree.nodes.active=tn;s_=bpy.context.scene;s_.render.engine='CYCLES';s_.cycles.samples=20;s_.cycles.device='CPU';w=bpy.data.worlds.new('w');s_.world=w;w.light_settings.distance=.22;s_.render.bake.margin=4;active(o);bpy.ops.object.bake(type='AO');z=np.array(im.pixels[:],'f4').reshape(bake,-1,4)[::-1,:,0];z=gaussian_filter(z,1.5);ao=np.asarray(Image.fromarray(z).resize((AW,AH),Image.BICUBIC));bpy.data.objects.remove(o)
    return rgb,alpha,nt,np.clip(ao,0,1),part,s
def smoothN(P,F,it=22):return vnormals(smooth(P,F,it,.6),F)
def strip(rows,Ws,zone=1,closed=True):
    # rows of points round an edge -> skin of quads with metric uv
    R=np.array(rows);m,n=R.shape[:2];e=n if closed else n-1;P=R.reshape(-1,3);W=np.array(Ws).reshape(-1,22);T,TU,uv=[],[],[];k_=int(np.argmax([np.linalg.norm(np.diff(r,axis=0),axis=1).sum() for r in R]));s=np.r_[0,np.cumsum(np.linalg.norm(np.roll(R[k_],-1,0)-R[k_],axis=1))];v=np.r_[0,np.cumsum([np.linalg.norm(R[i+1]-R[i],axis=1).mean() for i in range(m-1)])]
    uv=np.array([(s[j],v[i]) for i in range(m) for j in range(n+1)])
    for i in range(m-1):
        for j in range(e):
            a,b=i*n+j,i*n+(j+1)%n;c=i*(n+1)+j;T+=[(a,b,b+n),(a,b+n,a+n)];TU+=[(c,c+1,c+n+2),(c,c+n+2,c+n+1)]
    return P,np.array(T),np.array(TU),uv,W
def facing(P,T,out):
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);return T if (c*out[T].mean(1)).sum()>0 else T[:,::-1]
SKINMIX={'m':('young_asian_male','middleage_asian_male','old_asian_male'),'f':('young_asian_female','middleage_asian_female','old_asian_female')}
def skin_image(c):
    a=c['age'];n=SKINMIX[c['sex']];o=lambda k:(np.asarray(Image.open(glob.glob(f'{S0}/skins/{k}/*.png')[0]).convert('RGB')).astype(float)/255)**2.2
    t=np.clip((a-25)/22,0,1);u=np.clip((a-52)/20,0,1);ims=[o(k) for k in n];ref=c.get('tone',[.50,.318,.208] if c['sex']=='m' else [.53,.35,.242]);out=0
    for im,w in zip(ims,((1-t),t*(1-u),t*u)):
        if w<=0:continue
        med=np.median(im[700:1300,300:900].reshape(-1,3),0);g=gaussian_filter(im,(24,24,0));d=im/np.maximum(g,1e-3);low=g/med;low=1+(low-1)*.85;out=out+w*low*d**1.08*np.array(ref)
    L=out@[.3,.59,.11];hp=gaussian_filter(L,.7)-gaussian_filter(L,7);return np.clip(out,0,1),hp
S0=ROOT+'/mhcc0';SX=ROOT+'/mhx'
import mhbuild as MB
def make(c):
    import time;t0=time.time();V,W,J,go,k,R,P=person(c);s=c['sex'];rs=c.get('seed',7);I=P
    bodyF=[(f,t) for f,t,g in zip(BF,BFT,BG) if g=='body'];N=np.zeros_like(P);tt=tris([f for f,_ in bodyF]);cr=np.cross(P[tt[:,1]]-P[tt[:,0]],P[tt[:,2]]-P[tt[:,0]])
    for i in range(3):np.add.at(N,tt[:,i],cr)
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12);VU=V*10
    base=(body('male' if s=='m' else 'female',c['age'],c.get('weight',.5),c.get('muscle',.5),c.get('height',.5),c.get('shape',{})));cb=curl(base);so=cb[np.unique(np.concatenate([np.array(f) for f,_ in bodyF])),1].min()
    def kit(kind,name):
        q,ot,of,oft,w,m=fit(MB.find(kind,name),cb,BW);q=q/10;q[:,1]-=so/10;im,nm=MB.tex(MB.find(kind,name),m['material']);T,TU=tri(of,oft);return go(q,w),T,TU,ot,w,(np.asarray(im.convert('RGBA')).astype(float)/255 if im else None),m,nm
    def sampled(img,src,fn=None):
        rgb=img.copy();rgb[...,:3]=rgb[...,:3]**2.2
        def paint(f,fu,t,b):
            q=at(rgb,fu(src));r=q[:,:3];al=q[:,3]
            if fn:r,al=fn(r,al,f)
            return r,None,al
        return paint
    parts=[]
    # ----- eyes
    ep,_,_,_,_,_,_,_=kit('eyes','low-poly');eyes=[]
    for sd in(1,-1):
        q=ep[ep[:,0]*sd>0];lo,hi=q.min(0),q.max(0);rr=(hi[:2]-lo[:2]).max()/2;eyes.append([(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,hi[2]-rr,rr])
    EP,EN,EU,ET=[],[],[],[];n=0;mx=math.radians(82);rg=[0,10,19,27,34,46,62,82];se=14
    for x,y,z,r in eyes:
        for i,th in enumerate(rg):
            a=math.radians(th);co=r*(1+.035*(1-sm(th,20,38)))
            for j in range(se if i else 1):
                ph=2*math.pi*j/se;d=np.array([math.sin(a)*math.cos(ph),math.sin(a)*math.sin(ph),math.cos(a)]);EP.append(np.array([x,y,z])+d*co-[0,0,.0006]);EN.append(d);q=a/mx*.5;EU.append((.5+q*math.cos(ph),.5-q*math.sin(ph)))
        for i in range(len(rg)-1):
            for j in range(se):
                j2=(j+1)%se;A=n+(0 if i==0 else 1+(i-1)*se+j);B=n+(0 if i==0 else 1+(i-1)*se+j2);C=n+1+i*se+j;D=n+1+i*se+j2;ET.append((A,C,D)); 
                if i:ET.append((A,D,B))
        n=len(EP)
    yy,xx=np.mgrid[0:144,0:144]/143.*2-1;r=np.hypot(xx,yy)*82;ph=np.arctan2(yy,xx);R_=rnd(rs+3);fi=noise((1,720),(0,1.2),rs)[0][((ph/np.pi+1)*359).astype(int)];scl=np.ones((144,144,3))*c.get('sclera',[.60,.545,.50]);scl*=(1-.20*sm(r,34,80))[...,None]*np.array([1,.93,.90])**(sm(r,38,76)[...,None]*1.6);ir=np.array(c.get('iris',[.062,.030,.015]));t=sm(r,7,26);iris=ir*(1.35-.65*t+.16*fi*sm(r,8,14))[...,None];iris*=(1-.72*sm(r,23.5,28))[...,None];iris*=(sm(r,8.2,10))[...,None];m=sm(r,27.5,30.5)[...,None];ey=iris*(1-m)+scl*m
    wE=np.zeros((len(EP),22));wE[:,5]=1;parts.append(Part(name='eyes',P=np.array(EP),N=np.array(EN),T=np.array(ET),uv=np.array(EU),W=wE,zone=5,tile=(ey,np.ones((144,144)),None)));parts[-1].TU=parts[-1].T
    # ----- who is covered by what
    used=sorted({i for f,_ in bodyF for i in f});mp={i:n for n,i in enumerate(used)};bF=[tuple(mp[i] for i in f) for f,_ in bodyF];bP,bW=P[used],W[used];shoe=None
    if c.get('shoes') and c['shoes'][0]!='slippers':
        sp,sT,sTU,suv,sw,sim,sm_,snm=kit('clothes',c['shoes'][0]);shoe=(sp,sT);NBODY[0]=len(bP);b=Body(np.r_[bP,sp],bF+[tuple(int(x)+len(bP) for x in q) for q in sT],np.r_[bW,sw],R,stand_pose(s));b.nb=len(bP)
    else:NBODY[0]=len(bP);b=Body(bP,bF,bW,R,stand_pose(s))
    bot,top=c['bottom'],dict(c['top']);top['neck']=(top['neck'][0]+.026,top['neck'][1]+.034) if s=='f' else top['neck'];tuck=top.get('tuck');gar={}
    def do_bottom(inner=None):
        o,i=make_bottom(b,bot);F=faces(o);P0=verts(o);w=weights(b,P0,F,False);tr_=b.trunk(1)
        if bot.get('skirt'):
            kx=np.clip(.5+P0[:,0]/.16,0,1);lw=w[:,LEG].sum(1);d=sm(i['crotch']-P0[:,1],-.03,.16)*.55;w[:,LEG]*=0;w[:,14]+=lw*0+d*kx;w[:,18]+=d*(1-kx);w[:,0]+=np.maximum(0,1-w.sum(1));w/=w.sum(1,keepdims=True)
        pin=np.clip((P0[:,1]-(i['waist']-.03))/.015,0,1);S=drop(b,o,w,dict(bend=.3,noarm=1)|bot.get('sim',{}),pin,inner);S=clear_of(S,F,b.S,tr_);gar['bot']=(P0,F,w,S,i);bpy.data.objects.remove(o)
    def do_top(inner=None):
        o,i=make_top(b,top);F=faces(o);P0=verts(o);w=weights(b,P0,F,True);ny0,ny1,nz0,nz1,nn=i['neck'];nd=-(P0-np.array([0,ny0,nz0]))@nn;pin=(1-sm(nd,.022,.05))*(w[:,ARM].sum(1)<.5)*(np.abs(P0[:,0])<.14);cc=dict(top.get('sim',{}))
        if tuck:
            wl=R[0,1]+bot.get('waist',.075);f=sm(wl+.10-P0[:,1],0,.1);q=P0.copy()
            for n in np.where((f>0)&(w[:,ARM].sum(1)<.3))[0]:
                h=b.bvh.find_nearest(Vector(P0[n]));q[n]=P0[n]*(1-f[n])+np.array(h[0]+h[1]*.004)*f[n]
            pin=np.maximum(pin,np.where(w[:,ARM].sum(1)<.3,sm(wl-.0-P0[:,1],0,.015),0));cc['pinto']=q
        elif top.get('hemband'):pass
        cc['noarm']=top.get('sleeve',.2)<.3;S=drop(b,o,w,cc,pin,inner);S=clear_of(S,F,b.S,b.trunk(cc['noarm']))
        if inner is not None:D=clear_of(S,F,inner[2],inner[1],.010)-S;D*=(1-sm(P0[:,1],i['hem']+.04,i['hem']+.10))[:,None];S=S+smooth(D,F,2,.5)
        gar['top']=(P0,F,w,S,i);bpy.data.objects.remove(o)
    import hashlib,pickle
    KEY=('col','col2','col3','cols','pattern','w','duty','dir','collar','button','pocket','yoke','yokey','yokearm','pipe','stripe','band','weave','fade','belt','crease','elastic','backpocket','mel','knit','hemw','collarpat','thick','type')
    sig=json.dumps([{q:c.get(q) for q in('sex','age','weight','muscle','height','shape')},[str(x) for x in (c.get('shoes') or [0])[:1]],{q:v for q,v in top.items() if q not in KEY},{q:v for q,v in bot.items() if q not in KEY}],sort_keys=True);cf=f"{V2}/t/sim_{hashlib.md5(sig.encode()).hexdigest()[:12]}.pkl"
    if c.get('simas'):cf=open(f"{V2}/t/simof_{c['simas']}").read()
    open(f"{V2}/t/simof_{c['id']}",'w').write(cf)
    if os.path.exists(cf):gar.update(pickle.load(open(cf,'rb')))
    elif tuck:
        do_top();g=gar['top'];do_bottom();g2=gar['bot'];S=clear_of(g2[3],g2[1],g[3],g[1],.004);gar['bot']=g2[:3]+(S,)+g2[4:]
    else:do_bottom();g=gar['bot'];do_top((g[0],[q for q in g[1] if g[0][q[0],1]<R[0,1]+top.get('hem',-.10)+.13],g[3]))
    if not os.path.exists(cf):pickle.dump(gar,open(cf,'wb'))
    # sleeves bunch up where the forearm was left out: calm them, and the cuff most
    g=gar['top'];e_=np.minimum(*[-(g[0]-e[1])@e[2] if k==0 else -(g[0]-e[1])@e[2] for k,e in enumerate(g[4]['ends'])]);e_=np.minimum(np.abs((g[0]-g[4]['ends'][0][1])@g[4]['ends'][0][2]),np.abs((g[0]-g[4]['ends'][1][1])@g[4]['ends'][1][2]));on=g[2][:,ARM].sum(1)>.6
    if s=='f' or top.get('sleeve',.2)<.3:
        S=smooth(g[3],g[1],5 if s=='f' else 2,.5,~on);S=smooth(S,g[1],7,.5,~(on&(e_<.045)));S=clear_of(S,g[1],b.S,b.trunk(0),.006);gar['top']=g[:3]+(S,)+g[4:]
    if not tuck:
        # room to walk in: the lower edge stands off the thighs
        g=gar['top'];gar['top']=g[:3]+(g[3]+vnormals(g[3],g[1])*(.009*sm(g[4]['hem']+.11-g[0][:,1],0,.09)*(g[2][:,ARM].sum(1)<.3))[:,None],)+g[4:]
    ti,bi=gar['top'][4],gar['bot'][4];y0,y1,z0,z1,nno=ti['neck'];nk=lambda p:(p-np.array([0,y0,z0]))@nno
    def along(p,sd):
        e=ti['ends'][0 if sd>0 else 1];return -(p-e[1])@e[2]
    wa=lambda w:w[:,ARM].sum(1)
    def covered(p,w,mar):
        ar=wa(w)>.5;sl=np.where(p[:,0]>0,along(p,1),along(p,-1))
        v=np.zeros(len(p),bool)
        if top.get('v'):v=(p[:,2]>ti['cen'][1])&(np.abs(p[:,0])<top.get('vw',.045)+.02)&(p[:,1]>y1-top['v']-.02)
        t=np.where(ar,sl>mar,(nk(p)<-mar)&(p[:,1]>ti['hem']+.07)&~v|((np.abs(p[:,0])>.11)&(p[:,1]<y0+.03)&(p[:,1]>y0-.15)&~v))
        lg=(w[:,LEG].sum(1)+w[:,0]>.5)&~ar;q=lg&(p[:,1]>bi['end']+mar)&(p[:,1]<bi['waist']+.02);return t|q
    cov=covered(P,W,.022);dele=sm_['delete'] if shoe is not None else set();bag=lambda q:(.74<q[0]<.94 and q[1]<.15) or (q[0]<.165 and .53<q[1]<.65) or (.25<q[0]<.45 and .16<q[1]<.37)
    keep=[(f,t) for f,t in bodyF if not bag(BT[t].mean(0)) and not all(cov[i] for i in f) and not all(i in dele for i in f) and not (shoe is not None and bi['end']<.12 and max(P[i][1] for i in f)<bi['end']+.05)]
    # ----- skin
    im,hp=skin_image(c);hc=head_frame(P[used],W[used],eyes);st=c['hair'];F_=[f for f,_ in keep];T,TU=tri(F_,[t for _,t in keep]);ue=np.unique(T);mp2=np.full(len(P),-1);mp2[ue]=np.arange(len(ue));A=Part(name='skin',zone=0,P=P[ue],N=N[ue],T=mp2[T],TU=TU,W=W[ue]);ut=np.unique(TU);m3=np.full(len(BT),-1);m3[ut]=np.arange(len(ut));A.TU=m3[TU];A.uv=BT[ut].copy();A.src=ue;src=A.uv.copy();hw=A.W[:,5]
    A.dens=lambda q:2500 if q.reshape(-1,3)[:,1].mean()>hc[1]-.19 else 1150
    bp,bT,bTU,buv,_,bim,_,_=kit('eyebrows',c.get('brow','eyebrow001'));bT_=BVHTree.FromPolygons([Vector(q) for q in bp],[tuple(int(x) for x in q) for q in bT]);BR=[]
    for sd in(1,-1):q=bp[bp[:,0]*sd>0];x=np.abs(q[:,0]);o_=np.polyfit(x,q[:,1],2);BR.append((x.min(),x.max(),o_,q[:,2].min()))
    nose=P[used][np.argmax(np.where(W[used][:,5]>.6,P[used][:,2],-1))];ear=[P[used][np.argmax(np.where((W[used][:,5]>.5)&(np.abs(P[used][:,1]-eyes[0][1])<.05),P[used][:,0]*q,-1))] for q in(1,-1)];mouth=np.array([0,nose[1]-.040,nose[2]-.012]);RS=rnd(rs);spots=[];hcol=L2(st['col']);mx_=st.get('mix',0);hcol=hcol*(1-mx_)+(L2(st['grey'])*.45 if 'grey' in st else hcol)*mx_
    face_=P[used][(W[used][:,5]>.8)&(P[used][:,2]>hc[2])]
    for _ in range(int(max(0,c['age']-50)*.9)):spots.append((face_[RS.integers(len(face_))]*1.,.0012+.003*RS.random()**2,.25+.35*RS.random()))
    moles=[(face_[RS.integers(len(face_))],.0009,.75) for _ in range(3)]
    browc=L2(c.get('browcol','#2a211c'));n1=noise((512,512),(1,1),rs+9)
    def paintskin(f,fu,t,b_):
        u=fu(src);p=f(A.P);r=at(im,u);h=at(hp[...,None],u)[:,0];hd=f(hw[:,None])[:,0]>.5;h=np.where(hd,np.clip(h,-.05,.05)*.0020,np.clip(h,-.05,.05)*.004)
        d=lambda q,sg:np.exp(-((p-q)**2).sum(1)/(2*sg*sg))
        red=.85*(d(ear[0],.022)+d(ear[1],.022))+.65*d(nose-[0,0,.004],.011)+.38*(d([eyes[0][0]+.008,nose[1]+.008,nose[2]-.03],.02)+d([eyes[1][0]-.008,nose[1]+.008,nose[2]-.03],.02))*c.get('flush',1)
        r=r*(1-red[:,None]*np.array([-.07,.17,.20]))
        r*=(1+.045*n1[(p[:,1]*2600).astype(int)%512,(np.arctan2(p[:,0],p[:,2]-hc[2])*260).astype(int)%512])[:,None] if 0 else 1
        if s=='m' and c['age']>17: # shaved beard
            bd=sm(nose[1]-.006-p[:,1],0,.022)*sm(p[:,1]-(nose[1]-.10),0,.05)*sm(p[:,2]-(hc[2]+.0),0,.05)*hd*(1-np.exp(-((p[:,0]/.026)**2+((p[:,1]-mouth[1])/.009)**2)));r=r*(1-bd[:,None]*np.array([.12,.09,.06])*c.get('beard',1))
        for q,sg,am in spots+moles:
            w=am*sm(sg*1.3-np.linalg.norm(p-q,axis=1),0,sg*.6)
            if w.max()>0:r=r*(1-w[:,None]*np.array([.38,.52,.6]))
        # brows, hair by hair
        x0=min(q[0] for q in BR);x1=max(q[1] for q in BR);yb=bp[:,1];ix=np.where(hd&(np.abs(p[:,0])>x0-.006)&(np.abs(p[:,0])<x1+.006)&(p[:,1]>yb.min()-.006)&(p[:,1]<yb.max()+.006)&(p[:,2]>bp[:,2].min()-.01))[0];w=np.zeros(len(p))
        for n_ in ix:
            o_,_,fi,dd=bT_.ray_cast(Vector((p[n_,0],p[n_,1],.5)),Vector((0,0,-1)))
            if o_ is None:continue
            a_,b2,c2=bp[bT[fi]][:,:2];v0,v1,v2=b2-a_,c2-a_,p[n_,:2]-a_;dt=v0[0]*v1[1]-v0[1]*v1[0];be=(v2[0]*v1[1]-v2[1]*v1[0])/dt;ga=(v0[0]*v2[1]-v0[1]*v2[0])/dt;uu=buv[bTU[fi]];w[n_]=at(bim[...,3:],(uu[0]*(1-be-ga)+uu[1]*be+uu[2]*ga)[None])[0,0]
        w=np.clip(w*c.get('browd',1.7 if s=='m' else 1.3),0,.92);r=r*(1-w[:,None])+browc*w[:,None];h=h+w*.0003
        # scalp under the hair, fading out at the hairline
        m=scalp(p,hc,st,11.,1.7)*hd;ns=n1[(p[:,0]*1900).astype(int)%512,(np.arctan2(p[:,1]-hc[1],p[:,2]-hc[2])*190).astype(int)%512];w=np.clip(m*1.7+.35*ns*m*(1-m)*4,0,1)*st.get('scalp',.93);r=r*(1-w[:,None])+hcol*((.20 if st['style']in('bob','long','perm') else .09)+.08*ns)[:,None]*w[:,None]
        sh=sm(scalp(p,hc,st,22.,.3),0,.6)*(1-m)*hd;r=r*(1-.20*sh*min(1,st.get('scalp',.93)+.1))[:,None]
        lp=np.exp(-((p[:,0]/.021)**2+((p[:,1]-mouth[1])/.0075)**2))*(p[:,2]>mouth[2]-.03)*c.get('lips',0);r=r*(1-lp[:,None]*np.array([.06,.36,.30]))
        return np.clip(r,.003,.9),h
    if top.get('v'):
        q=(A.P0 if hasattr(A,'P0') and A.P0 is not None else A.P);k_=sm(y1-top['v']+.012-q[:,1],0,.014)*(q[:,1]>y1-top['v']-.12)*(q[:,2]>ti['cen'][1])*(np.abs(q[:,0])<.11);A.P=A.P-A.N*(.007*k_)[:,None]
    A.paint=paintskin;parts.append(A)
    # ----- lashes
    lp_,lT,lTU,luv,lw,lim,_,_=kit('eyelashes',c.get('lash','eyelashes01'));q=lim.copy();q[...,:3]=.06;k_=lp_[:,1]>min(e[1] for e in eyes)-.0005;k_=k_[lT].all(1);lT,lTU=lT[k_],lTU[k_];L_=Part(name='lash',zone=6,P=lp_,N=np.tile([0,.2,.98],(len(lp_),1)),T=lT,TU=lTU,uv=luv,W=lw,ao=False,dens=2600,mask=3);L_.paint=sampled(q,luv,lambda r,al,f:(r*0+.012,al*c.get('lasha',.9)));parts.append(L_)
    # ----- cloth
    def cloth(name,g,cfg,zone,lab,dens):
        P0,F,w,S,i=g;Pr=b.unlbs(S,w);T,TU,uv,fl=unwrap(P0,F,lab(P0,F,w));a=Part(name=name,zone=zone,P=Pr,N=smoothN(Pr,F),NH=vnormals(Pr,F),T=T,TU=TU,uv=uv,W=w,P0=P0,F=F,S=S,dens=dens);a.cfg=cfg;return a
    def labt(P0,F,w):
        m=np.array([P0[list(f)].mean(0) for f in F]);ar=np.array([wa(w)[list(f)].mean() for f in F])>.52;sh=np.array([R[7],R[11]]);z=np.where(ar,sh[0,2]+(np.abs(m[:,0])-.21)/.2*.01,ti['cen'][1]);return (m[:,2]>z).astype(int)+2*ar*(1+(m[:,0]>0))
    def labb(P0,F,w):
        m=np.array([P0[list(f)].mean(0) for f in F]);z=np.interp(m[:,1],[R[16,1],R[15,1],R[14,1]],[R[16,2]+.01,R[15,2],bi['cen'][1]]);return (m[:,2]>z).astype(int)+2*(m[:,0]>0)*(0 if bot.get('skirt') else 1)
    TP=cloth('top',gar['top'],top,1,labt,880);BT_=cloth('bottom',gar['bot'],bot,2,labb,760);kind=top.get('type','tee');tw=wa(TP.W)[:,None]
    yc=y1-top.get('v',0)
    def painttop(f,fu,t,b_):
        p=f(TP.P0);u=fu(TP.uv);r,n_=fabric(top,u[:,0],u[:,1],rs);ar=f(tw)[:,0];h=.00003*n_*top.get('knit',1);sl=np.where(p[:,0]>0,along(p,1),along(p,-1));dh=np.where(ar>.5,sl,p[:,1]-ti['hem']);fr=(p[:,2]>ti['cen'][1])&(ar<.5);x=p[:,0]
        if top.get('yoke'):
            y=p[:,1]-(R[7,1]-top.get('yokey',.13))-np.abs(x)*.25;m=sm(y,-.001,.001)*np.where(ar>.5,top.get('yokearm',1),1);r=r*(1-m[:,None])+fabric(top|dict(col=top['yoke'],pattern='plain'),u[:,0],u[:,1],rs)[0]*m[:,None];e=line(y,0,.003);r=r*(1-e[:,None])+L2(top.get('pipe','#ffffff'))*e[:,None]
        if top.get('stripe'): # two stripes down the sleeve
            A_=np.where((x>0)[:,None],R[7],R[11]);B_=np.where((x>0)[:,None],R[9],R[13]);ax=(B_-A_)/np.linalg.norm(B_-A_,axis=1,keepdims=True);q=p-A_;q=q-ax*(q*ax).sum(1,keepdims=True);zz=q[:,2];m=((np.abs(zz-.010)<.005)|(np.abs(zz+.010)<.005))&(q[:,1]>0)&(ar>.45);r=np.where(m[:,None],L2(top['stripe']),r)
        hw_=top.get('hemw',.021);st_=line(dh,hw_,.0006)+.8*line(dh,hw_-.004,.0006)*(kind!='shirt');r=r*(1-.22*st_[:,None]);h+=.0005*sm(hw_-dh,-.0008,.0008)-.00025*st_
        if kind=='tee' or kind=='jacket':
            pass
        se=line(ar,.5,.035);r*=(1-.25*se)[:,None];h-=.0006*se
        if top.get('pocket') and True:
            X,Y=top['pocket'] if isinstance(top['pocket'],tuple) else (.088,R[7,1]-.175);dx,dy=np.abs(x-X)-.052,np.abs(p[:,1]-Y)-.062;q=np.maximum(dx,dy);ins=sm(-q,-.0006,.0006)*fr;h+=.0010*ins;e=(line(q,-.003,.0006)+line(p[:,1]-Y-.062,-.018,.0006)*(dx<0)*(q<0))*fr;r*=(1-.28*e)[:,None]
        bt=None
        if kind in('shirt','blouse','guard'):pl,bt=(-1,.02),np.arange(yc-.01,ti['hem']+.05,-.088)
        if kind=='polo':pl,bt=(yc-.065,.016),np.array([yc-.008,yc-.045])
        if bt is not None:
            m=sm(pl[1]-np.abs(x),-.0006,.0006)*(p[:,1]>pl[0])*fr*(p[:,1]<yc+.05);h+=.0011*m;e=(line(np.abs(x),pl[1]-.004,.0006)+.6*line(x,pl[1],.0008))*(p[:,1]>pl[0])*fr;r*=(1-.24*e)[:,None]
            for yb in bt:
                d_=np.hypot(x,p[:,1]-yb);m=sm(.0054-d_,-.0005,.0005)*fr;r=r*(1-m[:,None])+L2(top.get('button','#e8e4da'))*m[:,None]*(1-.5*(d_<.0016))[:,None];h+=.0012*m;e=line(d_,.0062,.0008)*fr;r*=(1-.35*e)[:,None]
        if kind=='jacket':
            m=(np.abs(x)<.0045)&fr;zg=np.sin(p[:,1]*2*np.pi/.0036)>0;r=np.where(m[:,None],np.where(zg[:,None],.30,.05),r);e=line(np.abs(x),.009,.002)*fr;r*=(1-.3*e)[:,None];h+=.0012*sm(.0075-np.abs(x),-.001,.001)*fr;wb=dh<.05;h+=wb*.0006*np.sin((x if 1 else 0)*2*np.pi/.005);q=line(np.abs(np.abs(x)-.10)+np.abs(p[:,1]-(ti['hem']+.17-(np.abs(x)-.10)*1.6))*.5,0,.0012)*(np.abs(p[:,1]-(ti['hem']+.17))<.07)*fr;r*=(1-.45*q)[:,None]
        if top.get('band'):
            y=p[:,1]-(R[7,1]-.23);m=sm(.024-np.abs(y),-.001,.001)*(ar<.5);r=r*(1-m[:,None])+L2(top['band'])*m[:,None]
        r*=(1-.25*sm(.004-dh,0,.003))[:,None];return np.clip(r,.002,.92),h
    TP.paint=painttop;wt=bi['waist']
    def paintbot(f,fu,t,b_):
        p=f(BT_.P0);u=fu(BT_.uv);r,n_=fabric(bot,u[:,0],u[:,1],rs+40);h=.00003*n_;d=wt-p[:,1];x=p[:,0];zc=bi['cen'][1];sg=np.where(x>0,1,-1);de=p[:,1]-bi['end'];fr=p[:,2]>zc
        cx=np.interp(p[:,1],[R[16,1],R[15,1],R[14,1]],[R[16,0],R[15,0],R[14,0]]);czz=np.interp(p[:,1],[R[16,1],R[15,1],R[14,1]],[R[16,2]+.01,R[15,2],zc]);lat=(np.abs(x)-cx)
        if bot.get('weave')=='denim':w=np.exp(-((lat/.05)**2+((p[:,1]-(R[15,1]+.17))/.15)**2))*.5+np.exp(-((lat/.05)**2+((p[:,1]-R[15,1])/.06)**2))*.35;r=r*(1+w*fr*bot.get('fade',.9))[:,None]
        if bot.get('stripe') and not bot.get('skirt'):
            q=(np.abs(p[:,2]-czz-.0)-.0);m=(((np.abs(p[:,2]-czz-.009)<.0045)|(np.abs(p[:,2]-czz+.009)<.0045)))&(lat>.01);r=np.where(m[:,None],L2(bot['stripe']),r)
        else:
            e=line(p[:,2]-czz,0,.0011)*(lat>0);r*=(1-.25*e)[:,None];h-=.0005*e
        e=line(d,.036,.0007)+.7*line(d,.004,.0007);r*=(1-.25*e)[:,None];h+=.0010*sm(.036-d,-.001,.001)
        if bot.get('elastic'):h+=.0011*np.sin(u[:,0]*2*np.pi/.0075)*(d<.036)
        if not bot.get('skirt'):
            e=line(x,0,.001)*(d<.17)*fr;r*=(1-.3*e)[:,None];h-=.0006*e
            q=(np.abs(x)-(.085+.055*np.clip((d-.04)/.14,0,1)));e=line(q,0,.0011)*(d>.036)*(d<.18)*fr;r*=(1-.4*e)[:,None];h-=.0007*e
            if bot.get('backpocket'):
                X,Y=.085,wt-.14;q=np.maximum(np.abs(np.abs(x)-X)-.058,np.abs(p[:,1]-Y)-.068);e=(line(q,-.003,.0006)+.8*line(q,-.008,.0006))*(~fr);r*=(1-.3*e)[:,None];h+=.0009*sm(-q,-.0006,.0006)*(~fr)
            if bot.get('crease'):h+=.0016*np.exp(-np.abs(lat)/.004)*(d>.12)
        if bot.get('belt'):
            m=sm(.032-np.abs(d-.019)*2+.0,-.001,.001)*(d<.037);r=r*(1-m[:,None])+L2(bot['belt'])*m[:,None];k_=(np.abs(x)<.022)&fr&(np.abs(d-.019)<.017);ko=k_&~((np.abs(x)<.014)&(np.abs(d-.019)<.010));r=np.where(ko[:,None],.42,r);h+=.002*m
        e=line(de,.024,.0007);r*=(1-.22*e)[:,None];h+=.0006*sm(.024-de,-.001,.001);r*=(1-.3*sm(.004-de,0,.003))[:,None];return np.clip(r,.002,.92),h
    BT_.paint=paintbot
    # drop trousers hidden under a loose top, and the tucked part of a shirt
    def trim(a,bad):
        k_=~bad[a.T].all(1);a.T,a.TU=a.T[k_],a.TU[k_]
    if tuck:
        trim(TP,(TP.P0[:,1]<wt-.022)&(wa(TP.W)<.3));TP.P=TP.P-TP.N*(.013*sm(wt+.010-TP.P0[:,1],0,.020)*(wa(TP.W)<.3))[:,None]
    else:
        # what the shirt hides is cut away, and the edge that stays is drawn in
        trim(BT_,BT_.P0[:,1]>ti['hem']+.036);BT_.P=BT_.P-BT_.N*(.009*sm(BT_.P0[:,1]-ti['hem'],-.035,.004))[:,None]
    parts+=[TP,BT_]
    # ----- edges with thickness: every opening rolls inwards
    def roll(a,skip=()):
        for l in boundary(a.F):
            if len(l)<12:continue
            p=a.S[l];n_=vnormals(a.S,a.F)[l];c_=p.mean(0);y=a.P0[l][:,1].mean()
            if any(abs(y-q)<.03 for q in skip) or a is TP and y>R[7,1]-.06 and abs(a.P0[l][:,0].mean())<.05:continue
            # direction into the cloth, away from the edge
            inn=np.zeros_like(p);nb={}
            for f in a.F:
                for i in f:nb.setdefault(i,set()).update(f)
            for i,v in enumerate(l):q=[x for x in nb[v] if x not in l] or list(nb[v]);inn[i]=a.S[q].mean(0)-a.S[v]
            inn/=np.maximum(np.linalg.norm(inn,axis=1,keepdims=True),1e-6);inn=gaussian_filter1d(inn,2,axis=0,mode='wrap');n2=gaussian_filter1d(n_,2,axis=0,mode='wrap');ax_=np.linalg.svd(p-c_,full_matrices=False)[2][2];ax_=ax_*np.sign((inn@ax_).mean() or 1);ra=p-c_;ra=ra-np.outer(ra@ax_,ax_);ra/=np.maximum(np.linalg.norm(ra,axis=1,keepdims=True),1e-5)
            # a crumpled edge has no steady direction of its own: turn in along the opening instead
            inn=.35*inn+.65*ax_;inn/=np.linalg.norm(inn,axis=1,keepdims=True);n2=gaussian_filter1d(.3*n2+.7*ra,2,axis=0,mode='wrap');n2/=np.linalg.norm(n2,axis=1,keepdims=True)
            th=a.cfg.get('thick',.0022);rows=[p,p-n2*th-inn*.0006,p-n2*th*2.4+inn*.013];w=a.W[l];S_=np.array(rows).reshape(-1,3);P_,T_,TU_,uv_,W_=strip(rows,[w]*3);Pr=b.unlbs(S_,W_);N_=np.concatenate([vnormals(a.P,a.F)[l],-inn,-n2]);q=Part(name=a.name+'-hem',zone=a.zone,P=Pr,N=N_/np.linalg.norm(N_,axis=1,keepdims=True),T=facing(Pr,T_,N_),TU=None,uv=uv_,W=W_,dens=300,mask=3,ao=False)
            q.TU=TU_ if (q.T==T_).all() else TU_[:,::-1];col=L2(a.cfg['col'])
            q.paint=(lambda P_=uv_,col=col:lambda f,fu,t,b_:(np.outer(1-.72*sm(fu(P_)[:,1],.001,.012),col),None))();parts.append(q)
    wtop=bi['waist'];roll(TP,(ti['hem'],) if tuck else ());roll(BT_,(wtop,))
    # ----- collars
    nl=[l for l in boundary(TP.F) if len(l)>12 and TP.P0[l][:,1].mean()>R[7,1]];
    if nl:
        l=max(nl,key=len);p=TP.S[l];w=TP.W[l];NL=72
        # once round the edge by length, from the front centre towards +x
        ft=np.where(TP.P0[l][:,2]>TP.P0[l][:,2].mean(),np.abs(TP.P0[l][:,0]),9);o_=np.roll(np.arange(len(l)),-int(ft.argmin()));p,w=p[o_],w[o_]
        if p[len(p)//4,0]<0:p,w=np.r_[p[:1],p[:0:-1]],np.r_[w[:1],w[:0:-1]]
        sl_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[p,p[:1]],axis=0),axis=1))];per=sl_[-1];rs_=lambda v,n_:np.column_stack([np.interp(np.arange(n_)/n_*per,sl_,np.r_[v[:,i],v[:1,i]]) for i in range(v.shape[1])]);pf=gaussian_filter1d(rs_(p,720),9,axis=0,mode='wrap');wf=rs_(w,720);g=np.arange(NL)/NL*2*np.pi;p2,w2=pf[::10],wf[::10]
        ax=p2.mean(0);neckc=b.lbs(np.array([[0,R[4,1]-.01,(z0+z1)/2]]),np.eye(22)[[4]])[0];out=p2-[ax[0],0,ax[2]];out[:,1]=0;out/=np.linalg.norm(out,axis=1,keepdims=True);up=np.array([0,1.,0]);wn=w2*.55;wn[:,4]+=.45;tb=BVHTree.FromPolygons([Vector(q) for q in TP.S],TP.F);bb=BVHTree.FromPolygons([Vector(q) for q in b.S],b.F)
        def hug(q,gap,tree=tb,sgn=1):
            q=q.copy()
            for i in range(len(q)):
                h=tree.find_nearest(Vector(q[i]))
                if h[0] is None or h[3]>.05:continue
                d=(Vector(q[i])-h[0]).dot(h[1])
                if d<gap:q[i]=np.array(h[0]+h[1]*gap)
            return q
        col=top.get('collar',top['col']);vi=p2[:,1].max()
        if kind in('tee',):
            rib=.019;rows=[p2+out*.0016-up*.004,p2+out*.0024+up*.0,p2-out*.0035+up*rib*.75,p2-out*.0065+up*rib*.7,p2-out*.005-up*.012];ws=[w2,w2,.85*w2+.15*wn,.85*w2+.15*wn,w2];op=False
        elif kind=='jacket':
            hh=.05;rows=[p2+out*.0016-up*.004,p2+out*.002+up*.001,p2-out*.004+up*hh*.6,p2-out*.007+up*hh,p2-out*.010+up*hh*.97,p2-out*.008-up*.01];rows=[rows[0],rows[1]]+[hug(q,.005,bb) for q in rows[2:5]]+[rows[5]];ws=[w2,w2,.6*w2+.4*wn,wn,wn,w2];op=False
        else:
            # a stand and a leaf that folds over it and opens at the front
            op=True;gf=np.arange(720)/720*2*np.pi;lim=top.get('gap',.10)
            if top.get('v'):lim=max(lim,gf[np.argmax(pf[:,1]>pf[0,1]+(pf[:360,1].max()-pf[0,1])*.35)])
            NL=64;gg=np.linspace(lim,2*np.pi-lim,NL);ipp=lambda v:np.column_stack([np.interp(gg,np.r_[gf,2*np.pi],np.r_[v[:,i],v[:1,i]]) for i in range(v.shape[1])]);p2,w2=ipp(pf),ipp(wf);wn=w2*.55;wn[:,4]+=.45;out=p2-[ax[0],0,ax[2]];out[:,1]=0;out/=np.linalg.norm(out,axis=1,keepdims=True)
            fa=np.minimum(gg-lim,2*np.pi-lim-gg)/(np.pi-lim);fr_=1-sm(fa,0,.34);side=np.where(gg<np.pi,1,-1);hh=.026-.007*fr_;ln=.032+.010*fr_
            st1=hug(p2+up*hh[:,None]-out*.004,.005,bb);f1=st1+out*.0045+up*.0022;l1=f1+out*.0085-up*(ln*.45)[:,None];fwd=np.column_stack([side*.002*fr_,0*gg,.006*fr_]);l2=f1+out*.0135-up*ln[:,None]+fwd;l1,l2=hug(l1,.0065),hug(l2,.0065);l3=l2-out*.0018+up*.001;rows=[p2+out*.0008-up*.003,st1,f1,l1,l2,l3,hug(l1-out*.0022,.0018)];ws=[w2,wn,wn,.5*wn+.5*w2,w2,w2,w2]
        S_=np.array(rows).reshape(-1,3);P_,T_,TU_,uv_,W_=strip(rows,ws,closed=not op);W_/=W_.sum(1,keepdims=True)
        Pr=b.unlbs(S_,W_);N_=vnormals(Pr,[tuple(q) for q in T_]);o3=np.tile(out,(len(rows),1))+[0,.35,0];sgn=np.sign((N_*o3).sum(1).sum()) or 1
        if sgn<0:T_,TU_=T_[:,::-1],TU_[:,::-1];N_=-N_
        q=Part(name='collar',zone=1,P=Pr,N=N_,T=T_,TU=TU_,uv=uv_,W=W_,dens=1100);cu=uv_;vmax=uv_[:,1].max()
        def paintcol(f,fu,t,b_):
            u=fu(cu);r,n_=fabric(top|dict(col=col)|({} if top.get('collarpat') else dict(pattern='plain' if top.get('collar') else top.get('pattern','plain'))),u[:,0],u[:,1],rs+1);h=.00003*n_
            if kind in('tee',):h+=.0006*np.sin(u[:,0]*2*np.pi/.0030)
            if kind=='jacket':
                x=f(Pr)[:,0];m=(np.abs(x)<.0045)&(f(Pr)[:,2]>0);r=np.where(m[:,None],.12,r);e=line(u[:,1],.045,.0015);r=r*(1-e[:,None])+L2(top.get('pipe','#ffffff'))*e[:,None]
            return np.clip(r,.002,.92),h
        q.paint=paintcol;parts.append(q)
    # ----- shoes
    if shoe is not None:
        sh=sim;o_=c['shoes'][1] if len(c['shoes'])>1 else {}
        if o_.get('dye'):q=(MB.dye(Image.fromarray((sim*255).astype('uint8')),o_['dye'],o_.get('amt',1),o_.get('contrast',1)));sh=np.asarray(q).astype(float)/255
        sh=sh.copy();sh[...,3]=1;nS=np.zeros_like(sp);cr=np.cross(sp[sT[:,1]]-sp[sT[:,0]],sp[sT[:,2]]-sp[sT[:,0]])
        for i in range(3):np.add.at(nS,sT[:,i],cr)
        nS/=np.maximum(np.linalg.norm(nS,axis=1,keepdims=True),1e-12);a=Part(name='shoes',zone=3,P=sp,N=nS,T=sT,TU=sTU,uv=suv,W=sw,dens=950);so_=o_.get('sole');a.paint=sampled(sh,suv,(lambda r,al,f:(np.where((f(sp)[:,1]<.022)[:,None],L2(so_),r),al)) if so_ else None);trimm=(sp[:,1]>bi['end']+.045);k_=~trimm[sT].all(1) if bi['end']<.2 else np.ones(len(sT),bool);a.T,a.TU=sT[k_],sTU[k_];parts.append(a)
    elif c.get('shoes'):
        # 拖鞋: a sole and one band
        slip=L2(c['shoes'][1]['col']);
        for sd,fb in((1,(16,17)),(-1,(20,21))):
            q=P[used];i=(W[used][:,fb].sum(1)>.5)&(q[:,1]<.07);h=q[i];cz=(h[:,2].min()+h[:,2].max())/2;cx=h[:,0].mean();Lz=h[:,2].max()-h[:,2].min();n_=40;tt_=np.linspace(0,2*np.pi,n_,endpoint=False);rad=np.array([max(((h[:,0]-cx)*np.cos(a)+(h[:,2]-cz)*np.sin(a)).max(),.02) for a in tt_]);dx=np.cos(tt_);dz=np.sin(tt_);ox=np.array([ (h[np.argmax((h[:,0]-cx)*np.cos(a)+(h[:,2]-cz)*np.sin(a))]-[cx,0,cz])[[0,2]] for a in tt_]);ox=gaussian_filter1d(ox,1.2,axis=0,mode='wrap')*1.05
            ring=lambda y,k_:np.column_stack([cx+ox[:,0]*k_,np.full(n_,y),cz+ox[:,1]*k_]);rows=[ring(-.014,.0),ring(-.014,.97),ring(-.008,1.02),ring(.002,1.02),ring(.004,.98),ring(.001,0.)];w=np.zeros((n_,22));w[:,fb[0]]=1-sm(ox[:,1],.02,.08);w[:,fb[1]]=sm(ox[:,1],.02,.08);P_,T_,TU_,uv_,W_=strip(rows,[w]*6);N_=vnormals(P_,[tuple(x) for x in T_]);out=P_-[cx,-.005,cz];
            if (N_*out).sum()<0:T_,TU_=T_[:,::-1],TU_[:,::-1];N_=-N_
            a=Part(name='sole',zone=3,P=P_,N=N_,T=T_,TU=TU_,uv=uv_,W=W_,dens=500,paint=lambda f,fu,t,b_:(np.ones((len(t),3))*slip*.8,None));parts.append(a)
            # the band follows the foot
            zs=np.linspace(cz+Lz*.08,cz+Lz*.27,5);rows=[]
            for z in zs:
                sl=h[np.abs(h[:,2]-z)<.014];xm=(sl[:,0].min()+sl[:,0].max())/2;hw_=(sl[:,0].max()-sl[:,0].min())/2+.004;tp=sl[:,1].max()+.005;a_=np.linspace(0,np.pi,13);rows.append(np.column_stack([xm+hw_*np.cos(a_)*(1+.05*np.sin(a_)),-.004+(tp+.004)*np.sin(a_)**.55,np.full(13,z)]))
            w=np.zeros((13,22));w[:,fb[0]]=.6;w[:,fb[1]]=.4;P_,T_,TU_,uv_,W_=strip(rows,[w]*5,closed=False);N_=vnormals(P_,[tuple(x) for x in T_])
            if N_[:,1].sum()<0:T_,TU_=T_[:,::-1],TU_[:,::-1];N_=-N_
            parts.append(Part(name='band',zone=3,P=P_,N=N_,T=T_,TU=TU_,uv=uv_,W=W_,dens=600,paint=lambda f,fu,t,b_:(np.ones((len(t),3))*slip,None)))
    # ----- glasses
    if c.get('glasses'):
        gp,gT,gTU,guv,gw,gim,_,_=kit('clothes',c['glasses']);nG=vnormals(gp,[tuple(x) for x in gT]);g_=gim.copy();g_[...,3]=np.where(g_[...,3]<.84,0,1);a=Part(name='glasses',zone=7,P=gp,N=nG,T=gT,TU=gTU,uv=guv,W=gw,ao=False,dens=1100,mask=3);a.paint=sampled(g_,guv,(lambda r,al,f:(r*0+L2(c['frame']),al)) if c.get('frame') else None);parts.append(a)
    # ----- hair
    hv=[f for f,_ in bodyF if W[list(f),5].mean()+W[list(f),4].mean()>.35];hT=tris(hv);hd=dict(P=P,T=hT,bvh=BVHTree.FromPolygons([Vector(q) for q in P],[tuple(int(x) for x in q) for q in hT]));tw_,th_=72,300;tiles=[strands(tw_,th_,rs+i,st,dens=[1.15,.95,.8][i]*st.get('dens',1),curl=st.get('curl',0),tip=[.75,.6,.45][i]) for i in range(3)];tr=np.concatenate([x[0] for x in tiles],1);ta=np.concatenate([x[1] for x in tiles],1);xx=np.linspace(-1,1,tw_);tn=np.zeros((th_,tw_*3,3));lum=gaussian_filter(tr.mean(2)/max(tr.mean(),1e-4),.6);gx=np.gradient(lum,axis=1);tn[...,0]=-gx*.9;tn[...,2]=1;tn/=np.linalg.norm(tn,axis=2,keepdims=True)
    HU=[]
    for mk,NN,wd,sg in((1,st.get('n',230),st.get('w',.014),st.get('seg',3)),(2,int(st.get('n',230)*.34),st.get('w',.014)*1.75,max(2,st.get('seg',3)-1)),(4,int(st.get('n',230)*.13),st.get('w',.014)*2.9,max(2,st.get('seg',3)-2))):
        hp_,hn,hu,ht=groom(hd,hc,st,NN,wd,sg,rs+mk);uv=np.column_stack([(hu[:,0]+.02+.96*hu[:,1])/3,hu[:,2]]);w=np.zeros((len(hp_),22));dn=sm(R[4,1]+.02-hp_[:,1],-.05,.12)*.6;w[:,5]=1-dn;w[:,4]=dn*.5;w[:,3]=dn*.5;HU.append((mk,hp_,hn,uv,ht,w))
    q=HU;n=np.cumsum([0]+[len(x[1]) for x in q]);H_=Part(name='hair',zone=4,P=np.concatenate([x[1] for x in q]),N=np.concatenate([x[2] for x in q]),uv=np.concatenate([x[3] for x in q]),T=np.concatenate([x[4]+n[i] for i,x in enumerate(q)]),W=np.concatenate([x[5] for x in q]),ao=False,tile=(tr,ta,tn));H_.TU=H_.T;H_.mask=np.concatenate([np.full(len(x[1]),x[0]) for x in q]);parts.append(H_)
    if c.get('hat'):
        h=c['hat'];hh=P[used][(W[used][:,5]>.7)&(P[used][:,1]>hc[1]+.035)];zc=(hh[:,2].min()+hh[:,2].max())/2;rx,rz=np.abs(hh[:,0]).max()+.010,(hh[:,2].max()-hh[:,2].min())/2+.010;ty=hh[:,1].max();by=hc[1]+.038;br=h.get('brim',.06);n_=40;tt_=np.linspace(0,2*np.pi,n_,endpoint=False)
        ring=lambda e,y,tl=0:np.column_stack([np.cos(tt_)*(rx+e),y+tl*np.sin(tt_),zc+np.sin(tt_)*(rz+e)])
        rows=[ring(br,by-.022*br/.06,-.012),ring(br*.5,by-.006*br/.06,-.008),ring(.0,by,-.006),ring(-.002,by+.045),ring(-.010,ty+.0),ring(-.028,ty+.013),ring(-.060,ty+.018),ring(-rx+.004,ty+.019)]
        w=np.zeros((n_,22));w[:,5]=1;P_,T_,TU_,uv_,W_=strip(rows,[w]*8);N_=vnormals(P_,[tuple(x) for x in T_]);
        if N_[-n_:,1].sum()<0:T_,TU_=T_[:,::-1],TU_[:,::-1];N_=-N_
        a=Part(name='hat',zone=1 if 0 else 2 if 0 else 7,P=P_,N=N_,T=T_,TU=TU_,uv=uv_,W=W_,dens=700)
        def painthat(f,fu,t,b_):
            u=fu(uv_);r,n2=fabric(h,u[:,0],u[:,1],rs+77);hgt=.00004*n2
            if h.get('straw'):q=np.sin(u[:,1]*2*np.pi/.006)*np.sin(u[:,0]*2*np.pi/.008);r=r*(1+.22*q)[:,None];hgt=hgt+.0007*q
            if h.get('ribbon'):m=sm(.012-np.abs(f(P_)[:,1]-by-.014),-.001,.001);r=r*(1-m[:,None])+L2(h['ribbon'])*m[:,None]
            return np.clip(r,0,.9),hgt
        a.paint=painthat;parts.append(a)
    print('geometry',round(time.time()-t0),'s',{a.name:len(a.T) for a in parts},flush=True)
    SZ=c.get('size',2048);rgb,al,nt,ao,part,sc=atlas(parts,SZ,SZ,None,bake=c.get('bake',768))
    k_=np.ones((SZ,SZ));names=[a.name for a in parts]
    for i,a in enumerate(parts):
        m=part==i
        if a.name=='eyes':continue
        k_[m]=1-{'skin':.55,'shoes':.5}.get(a.name,.46)*(1-ao[m]) if a.ao else 1
    shade=np.stack([k_**(.82 if 0 else 1),k_,k_],2);sk=part==names.index('skin');shade[sk]=np.stack([k_[sk]**.72,k_[sk]**1.08,k_[sk]**1.14],1);rgb=rgb*shade
    # lids shade the eyes from above
    i=names.index('eyes');e=parts[i];yy,xx=np.nonzero(part==i);yy0=yy.min();h=yy.max()-yy0+1;rgb[yy,xx]*=(.50+.50*sm((yy-yy0)/h,.26,.52))[:,None]
    rgb[part<0]=.02;al[part<0]=0 if 0 else 1
    im8=np.dstack([np.clip(rgb,0,1)**(1/2.2),al]);Image.fromarray((im8*255+.5).astype('uint8')).save(f"{V2}/out/{c['id']}.png");Image.fromarray(((nt*.5+.5)*255+.5).astype('uint8')).save(f"{V2}/out/{c['id']}_n.png")
    # ----- one mesh
    o=dict(p=[],n=[],uv=[],w=[],zone=[],mask=[],tri=[],src=[]);base_=0
    for a in parts:
        T,TU=a.T,a.TU;key,inv=np.unique(np.column_stack([T.ravel(),TU.ravel()]),axis=0,return_inverse=True);inv=inv.ravel();o['p'].append(a.P[key[:,0]]);o['n'].append(a.N[key[:,0]]);o['uv'].append(a.q[key[:,1]]);o['w'].append(a.W[key[:,0]]);o['zone'].append(np.full(len(key),a.zone));o['mask'].append(a.mask[key[:,0]] if isinstance(a.mask,np.ndarray) else np.full(len(key),a.mask));o['src'].append(a.src[key[:,0]] if a.name=='skin' else np.full(len(key),-1));o['tri'].append(inv.reshape(-1,3)+base_);base_+=len(key)
    o={k2:np.concatenate(v) for k2,v in o.items()}
    z=o['zone'];sk=o['src']>=0;ms=scalp(o['p'],hc,st,7.,1.);z[sk&(ms>.75)&(o['p'][:,1]>R[4,1]+.03)&(st.get('scalp',.93)>.6)]=4
    def morph(items):
        M=np.zeros((NB,3))
        for n_,w_ in items:i_,d=target(n_);M[i_]+=d*w_/10
        return go(None,W,M)
    u='expression/units/asian/';mo=dict(blink=morph([(u+'eye-left-closure',1),(u+'eye-right-closure',1)]),aa=morph([(u+'mouth-open',.45)]))
    for n_,M in mo.items():
        m=np.zeros_like(o['p']);m[sk]=M[o['src'][sk]]
        if n_=='blink':
            la=z==6;act=np.where(np.linalg.norm(M,axis=1)>1e-5)[0];dd,ii=cKDTree(P[act]).query(o['p'][la]);m[la]=M[act[ii]]
        o['m_'+n_]=m
    j=np.argsort(-o['w'],1)[:,:4];w=np.take_along_axis(o['w'],j,1);w/=w.sum(1,keepdims=True)
    # an older back
    if c.get('stoop'):
        for q in('p',):
            y=o[q][:,1];arm=(w*((j>=6)&(j<=13))).sum(1);f=np.clip((y-R[1,1])/(R[4,1]-R[1,1]),0,1)**1.6*(1-arm*.4);o[q][:,2]+=f*c['stoop'];o[q][:,1]-=f*c['stoop']*.35
        for e in eyes:e[2]+=c['stoop'];e[1]-=c['stoop']*.35
    np.savez(f"{V2}/out/{c['id']}.npz",p=o['p'],n=o['n'],uv=o['uv'],zone=z,mask=o['mask'],tri=o['tri'],j=j,w=w,eyes=np.array(eyes),joints=R,m_blink=o['m_blink'],m_aa=o['m_aa'],M=b.M)
    print(c['id'],'done',round(time.time()-t0),'s verts',len(o['p']),'tris',len(o['tri']),flush=True)
if __name__=='__main__':
    from cast import CAST
    for c in CAST:
        if len(sys.argv)<2 or c['id'] in sys.argv[1:]:make(c)
