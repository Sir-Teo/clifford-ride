import sys;sys.path.insert(0,os.environ['FOLK_WORK']+'/tool')
from fk import *
import json,gzip,style
from scipy.signal import savgol_filter
OLD,H=old();ROW=7.5 # rows a second in the sampled clips
def nrm(v):return v/np.linalg.norm(v,axis=-1,keepdims=True)
def frame(a,n):
    a=nrm(a);n=nrm(n-np.sum(n*a,-1,keepdims=True)*a);return np.stack([a,n,np.cross(a,n)],-1)
def slerpM(A,B,w):
    p,q=quat(A),quat(B);s=np.sign((p*q).sum(-1,keepdims=True));s[s==0]=1;r=p*(1-w)+q*s*w;return mat(r/np.linalg.norm(r,axis=-1,keepdims=True))
def rot(ax,a):
    ax=np.array(ax,float);a=np.asarray(a,float);q=np.zeros(a.shape+(4,));q[...,:3]=ax*np.sin(a/2)[...,None];q[...,3]=np.cos(a/2);return mat(q)
class Body:
    def __init__(s,sex):
        s.x=sex;s.J=np.load(f'{ROOT}/mesh/'+('Male_Adult_01' if sex=='m' else 'Female_Adult_02')+'.npz')['joints']
        s.D0,s.r0=split(OLD[sex],s.J);s.clips={};s.D=[s.D0];s.R=[s.r0];s.n=190
        for k,(a,n) in H['clips'].items():s.clips[k]=[a,n,H['dur'].get(k,0)]
        # hinges of elbow and knee in the bind pose, from real motion
        s.hinge={}
        for u,src in((7,(66,146)),(11,(66,146)),(14,(0,24)),(18,(0,24))):
            rel=np.einsum('fba,fbc->fac',s.D0[src[0]:src[1],u],s.D0[src[0]:src[1],u+1]);q=quat(rel);ax=q[:,:3]*np.sign(q[:,3:]);s.hinge[u]=nrm((ax*np.linalg.norm(ax,axis=1,keepdims=True)).sum(0))
    def get(s,n):
        M=np.load(f'{ROOT}/raw/{s.x}_{n}.npz',allow_pickle=True)['M'];return split(M,s.J)
    def add(s,name,D,r,sec,loop=True):
        import os
        fz=D[:,5]@np.array([0,0,1.]);pit=np.arcsin(np.clip(-fz[:,1],-1,1))
        # Recorded sets hold the head differently. People look ahead, the very old a little down.
        if not any(q in name for q in('read','text','photo','drink','dance','taichi','swing','stretch')):
            D=D.copy();m=pit.mean();want=np.radians(13 if name=='old' else 4)+(pit-m)*.7;g=want-pit
            for j_,q in((4,.45),(5,1)):D[:,j_]=D[:,j_]@rot((1,0,0),g*q)
            fz=D[:,5]@np.array([0,0,1.]);pit=np.arcsin(np.clip(-fz[:,1],-1,1))
        if os.environ.get('PITCH'):print(s.x,name,'head down, degrees',np.round(np.degrees([pit.mean(),pit.max()]),1))
        # close the loop over its last rows, then store one row more than the count
        D,r=D.copy(),r.copy()
        if loop:
            k=min(8,len(D)//4)
            for i in range(k):
                w=(i+1)/k;w=w*w*(3-2*w);j=len(D)-k+i;D[j]=slerpM(D[j][None],D[0][None],w)[0];r[j]=r[j]*(1-w)+r[0]*w
        s.clips[name]=[s.n,len(D)-1,round(sec,3)];s.D.append(D);s.R.append(r);s.n+=len(D)
    def take(s,name,clip,t0=0,sec=None):
        D,r=s.get(clip);a=int(t0*ROW);b=len(D) if sec is None else min(len(D),a+int(sec*ROW)+1);r=r.copy();r[:,[0,2]]-=r[a:b,[0,2]].mean(0)*.6;s.add(name,D[a:b],r[a:b],(b-a-1)/ROW)
    def walk(s,name,clip):
        D,r=s.get(clip);n=len(D)-1;t=np.linspace(0,n,25);i=np.minimum(t.astype(int),n-1);w=(t-i)
        r=r.copy();r[:,2]-=np.linspace(0,r[-1,2]-r[0,2],n+1);r[:,0]-=r[:,0].mean()
        R=r[i]*(1-w[:,None])+r[i+1]*w[:,None];Q=np.stack([slerpM(D[i[k]][None],D[i[k]+1][None],w[k])[0] for k in range(25)]);Q[24],R[24]=Q[0],R[0];s.add(name,Q,R,n/30,False)
    def last(s,name):
        a,n,_=s.clips[name];D=np.concatenate(s.D);r=np.concatenate(s.R);return D[a:a+n+1].copy(),r[a:a+n+1].copy()
    def arms(s,base,over,name,sides='LR',head=0,sway=.12,still=False,lean=0):
        # the legs and trunk of one clip with the arms of another, carried on the chest
        D,r=s.last(base);U,_=s.last(over);n=len(D);f=(np.linspace(0,len(U)-1,n) if not still else np.zeros(n)).astype(int);U=U[f]
        if still:U=np.repeat(s.last(over)[0][len(s.last(over)[0])//2][None],n,0)
        C=np.einsum('fab,fcb->fac',D[:,3],U[:,3]);j=[]
        if 'L' in sides:j+=[6,7,8,9]
        if 'R' in sides:j+=[10,11,12,13]
        for k in j:D[:,k]=slerpM(np.einsum('fab,fbc->fac',C,U[:,k]),D[:,k],sway)
        if head:
            for k in(4,5):D[:,k]=slerpM(D[:,k],np.einsum('fab,fbc->fac',C,U[:,k]),head)
        s.add(name,D,r,s.clips[base][2] or 1.2,False);return D,r
    def reach(s,D,P,u,target,pole):
        # two-bone solution: shoulder or hip u, hinge u+1, end u+2
        a=np.linalg.norm(s.J[u+1]-s.J[u]);b=np.linalg.norm(s.J[u+2]-s.J[u+1]);v=target-P;d=np.clip(np.linalg.norm(v,axis=-1),abs(a-b)+.01,(a+b)*.995);v=nrm(v)
        c=(a*a+d*d-b*b)/(2*d);h=np.sqrt(np.maximum(a*a-c*c,0));p=nrm(pole-np.sum(pole*v,-1,keepdims=True)*v);K=P+v*c[:,None]+p*h[:,None];E=P+v*d[:,None]
        A,B=K-P,E-K;n=np.cross(A,B);n=nrm(n+1e-9*p);hb=s.hinge[u];k0=s.J[u+1]-s.J[u];k1=s.J[u+2]-s.J[u+1]
        ref=np.cross(k0,k1);F0=frame(np.broadcast_to(k0,A.shape),np.broadcast_to(hb,A.shape));F1=frame(np.broadcast_to(k1,A.shape),np.broadcast_to(hb,A.shape))
        D[:,u]=np.einsum('fab,fcb->fac',frame(A,n),F0);D[:,u+1]=np.einsum('fab,fcb->fac',frame(B,n),F1)
        return E
    def hold(s,base,name,L=None,R=None,tl=0,tr=0,follow=.8,head=None,rows=None,rep=1):
        # hands brought to a place in front of the chest, which they then keep as the chest moves
        D,r=s.last(base);n=len(D);M,P=fk(D,r,s.J);sc=1 if s.x=='m' else .955;c=P[:,3];cm=c[:-1].mean(0)
        for side,u,t,tw in((1,7,L,tl),(-1,11,R,tr)):
            if t is None:continue
            w=np.array(t)*sc+[0,0,cm[2]]+(c-cm)*follow;pole=np.repeat(np.array([[side*.55,-.8,-.25]]),n,0);s.reach(D,P[:,u],u,w,pole);ax=nrm(s.J[u+2]-s.J[u+1]);D[:,u+2]=D[:,u+1]@rot(ax,np.full(n,tw))
        if head is not None:
            for j,q in((4,.5),(5,1)):D[:,j]=D[:,j]@rot((1,0,0),np.full(n,head*q))
        s.add(name,D,r,s.clips[base][2] or 1.2,False)
    def calm(s,name,k,far=.34):
        # talking hands stay near the body: part of the way back to hanging arms, and more when they reach out
        a,n,_=s.clips[name];i,m,_=s.clips['stand'];D=np.concatenate(s.D);r=np.concatenate(s.R);rel=lambda A:np.einsum('fba,fjbc->fjac',A[:,3],A[:,6:14]);rest=rel(D[i:i+m+1]);rest=rest[(np.linspace(0,m,n+1)).astype(int)];W=D[a:a+n+1].copy();own=rel(W);_,P=fk(W,r[a:a+n+1],s.J);C=W[:,3]
        for side,(u,h) in((0,(7,9)),(4,(11,13))):
            v=np.einsum('fba,fb->fa',C,P[:,h]-P[:,u]);out=np.hypot(v[:,0],v[:,2]);q=np.clip((out-far)/.22,0,1);w=k+(.92-k)*q*q*(3-2*q);w=np.convolve(np.r_[w[-9:-1],w,w[1:9]],np.hanning(17)/np.hanning(17).sum(),'same')[8:-8]
            for j in range(4):W[:,6+side+j]=np.einsum('fab,fbc->fac',C,slerpM(own[:,side+j],rest[:,side+j],(w*(.9 if j==3 else 1))[:,None]))
        _,Q=fk(W,r[a:a+n+1],s.J);o=lambda P:[round(float(np.hypot(*(P[:,h]-P[:,u])[:,[0,2]].T).max()),2) for u,h in((7,9),(11,13))];print('calm',s.x,name,o(P),'->',o(Q));D[a:a+n+1]=W;s.D=[D];s.R=[r]
    def synth(s,name,sec,rows,fn):
        t=np.linspace(0,1,rows+1);g=fn(t,s);n=rows+1;k=s.J[9,0]/.6;sc=1 if s.x=='m' else .955
        D=np.repeat(np.eye(3)[None,None],n,0).repeat(22,1);r=np.stack([g['x'],s.J[0,1]-g['drop'],g.get('z',0*t)],-1)
        yaw,bend,lean=g.get('yaw',0*t),g.get('bend',0*t),g.get('side',0*t);rest=s.last('idle')[0][0]
        for j,q in((0,.25),(1,.4),(2,.7),(3,1)):D[:,j]=rot((0,1,0),yaw*q)@rot((1,0,0),bend*q)@rot((0,0,1),lean*q)
        hy=g.get('head',yaw);D[:,4]=rot((0,1,0),(yaw+hy)/2)@rot((1,0,0),bend*.5);D[:,5]=rot((0,1,0),hy)@rot((1,0,0),g.get('nod',0*t))
        for j in(6,10):D[:,j]=D[:,3]@rest[j]
        M,P=fk(D,r,s.J)
        for side,u in((1,7),(-1,11)):
            h=g['L' if side>0 else 'R']*sc;w=np.einsum('fab,fb->fa',rot((0,1,0),yaw),h)+np.stack([r[:,0],0*t,r[:,2]],-1)
            pole=np.einsum('fab,b->fa',rot((0,1,0),yaw),np.array([side*.8,-.7,-.25]));s.reach(D,P[:,u],u,w,pole)
            tw=g.get('palmL' if side>0 else 'palmR',0*t);ax=nrm(s.J[u+2]-s.J[u+1]);D[:,u+2]=D[:,u+1]@rot(ax,tw)
        M,P=fk(D,r,s.J)
        for side,u,key in((1,14,'FL'),(-1,18,'FR')):
            f=g[key];a=s.J[u+2].copy();tg=np.stack([f[:,0],a[1]+f[:,1],a[2]+f[:,2]],-1);s.reach(D,P[:,u],u,tg,np.repeat(np.array([[side*.22,0,1.]]),n,0))
            toe=rot((1,0,0),f[:,1]*1.6)@rot((0,1,0),np.full(n,side*.15));D[:,u+2]=toe;D[:,u+3]=toe
        s.add(name,D,r,sec,False)
T=2*np.pi
def sm(t,pts):
    # cyclic smooth curve through (time,value)
    from scipy.interpolate import PchipInterpolator
    p=np.array(pts,float);a=np.concatenate([p[-2:]-[1,0],p,p[:2]+[1,0]]) if p[0,0]>0 or p[-1,0]<1 else p
    if p[0,0]==0 and p[-1,0]==1:return PchipInterpolator(p[:,0],p[:,1])(t)
    return PchipInterpolator(a[:,0],a[:,1])(t)
def taichi(t,s):
    # slow cloud hands, weight passing from leg to leg
    a=T*t;c,sn=np.cos(a),np.sin(a);x=.13*sn;L=np.stack([.12+.30*np.sin(a),1.12-.20*np.cos(a),.42+0*t],-1);R=np.stack([-.12+.30*np.sin(a),1.12+.20*np.cos(a),.42+0*t],-1)
    return dict(x=x,drop=.10+.015*np.cos(2*a),yaw=.42*sn,head=.55*sn,bend=.03+0*t,L=L,R=R,palmL=-.5*np.cos(a),palmR=-.5*np.cos(a),FL=np.stack([.27+0*t,0*t,0*t],-1),FR=np.stack([-.27+0*t,0*t,0*t],-1),nod=.05+0*t)
def square(t,s):
    # sixteen counts: step together, step together; arms open, cross, lift and clap
    b=t*16;fx=sm(t,[(0,0),(1/16,.26),(3/16,.26),(4/16,.52),(5/16,.52),(8/16,.52),(9/16,.26),(11/16,.26),(12/16,0),(1,0)])
    def foot(lead,base):
        o=[];q=.26
        keys=([(0,0),(1,q),(2,q),(3,2*q),(4,2*q),(8,2*q),(9,2*q),(10,q),(11,q),(12,0),(16,0)] if lead else [(0,0),(1,0),(2,q),(3,q),(4,2*q),(8,2*q),(9,q),(10,q),(11,0),(12,0),(16,0)])
        k=np.array(keys,float);x=np.interp(b,k[:,0],k[:,1]);up=np.zeros_like(b)
        for(i,(p,v)) in enumerate(keys[:-1]):
            p2,v2=keys[i+1]
            if v2!=v:m=(b>=p)&(b<=p2);u=(b[m]-p)/(p2-p);up[m]=.07*np.sin(np.pi*u);x[m]=v+(v2-v)*(u*u*(3-2*u))
        for p in((5,6) if lead else(6,7)),((13,14) if lead else(14,15)):
            m=(b>=p[0])&(b<=p[1]);up[m]=.06*np.sin(np.pi*(b[m]-p[0]))
        return np.stack([base+x-.26,up,0*t],-1)
    FL,FR=foot(True,.10),foot(False,-.10);x=(FL[:,0]+FR[:,0])/2;x=np.convolve(np.concatenate([x[-7:-1],x,x[1:7]]),np.hanning(7)/np.hanning(7).sum(),'same')[6:-6]
    beat=np.sin(np.pi*b)**2;y=lambda *v:sm(t,[(i/16,q) for i,q in enumerate(v)]+[(1,v[0])])
    Lx=y(.34,.6,.34,.12,.34,.5,.14,.06,.34,.6,.34,.12,.34,.5,.14,.06);Ly=y(1.0,1.42,1.0,1.2,1.0,1.75,1.45,1.3,1.0,1.42,1.0,1.2,1.0,1.75,1.45,1.3);Lz=y(.2,.18,.25,.42,.2,.12,.38,.42,.2,.18,.25,.42,.2,.12,.38,.42)
    return dict(x=x,drop=.045-.03*beat,yaw=.16*np.sin(T*t*2),bend=.03+0*t,side=.06*np.sin(T*t*4),L=np.stack([Lx,Ly,Lz],-1),R=np.stack([-Lx,Ly,Lz],-1),FL=FL,FR=FR,head=.1*np.sin(T*t*2))
def swing(t,s):
    # a retired person's warm-up: both arms swing ahead to shoulder height and back
    a=T*t*4;u=.5-.5*np.cos(a);y=.86+.5*u**1.2;z=-.18+.72*u;q=dict(x=0*t,drop=.02+.03*u,yaw=0*t,bend=.06*(1-u),L=np.stack([.24+0*t,y,z],-1),R=np.stack([-.24+0*t,y,z],-1),FL=np.stack([.16+0*t,0*t,0*t],-1),FR=np.stack([-.16+0*t,0*t,0*t],-1));return q
def build(x):
    s=Body(x);f=x=='f'
    s.walk('stroll','walk_stroll_01');s.walk('slow','walk_slow_01');s.walk('brisk','walk_neutral')
    s.take('stand','idle_neutral_03',0,13.3 if f else 16);s.take('shift','idle_move_leg_01' if f else 'idle_look_around_01');s.take('look','idle_look_around_01')
    s.take('talk2','gestic_talk_relaxed_01',2,14);s.take('listen','gestic_listen_relaxed_01',3,12);s.take('nod','gestic_listen_accept_01')
    s.take('call','cell_phone_talk_01',3,12);s.take('sit','sit_chair_idle_neutral_01',0,12);s.take('sitlook','sit_chair_idle_look_around')
    s.hold('stand','umbrella',R=(-.17,1.17,.27));s.take('bag','hold_bag_idle'+('_01' if f else ''),2,10);s.hold('stand','pram',L=(.17,1.0,.36),R=(-.17,1.0,.36),tl=-1.2,tr=1.2);s.take('drink','drink_drinking',0,12)
    s.hold('stand','read',L=(.2,1.2,.33),R=(-.2,1.2,.33),head=.32);s.take('photo','take_picture');s.take('stretch','idle_stretch_arms_01');s.take('shake','idle_shake_arms_01');s.take('clap','claphands_01',0,7)
    s.synth('dance',8,96,square);s.synth('taichi',12,72,taichi);s.synth('swing',6,48,swing)
    s.arms('sit','phone','sittext',sides='R',head=.8,sway=0);s.arms('sit','talk','sittalk',head=.5,sway=0)
    s.hold('stand','dog',R=(-.2,.95,.26))
    for b,p in(('walk',''),('slow','slow')):
        s.hold(b,p+'walkdog',R=(-.2,.95,.26),follow=.3)
        s.hold(b,p+'walkumbrella',R=(-.17,1.17,.27));s.arms(b,'bag',p+'walkbag',sway=.55,still=True);s.hold(b,p+'walkpram',L=(.17,1.0,.36),R=(-.17,1.0,.36),tl=-1.2,tr=1.2,follow=.25)
    s.arms('walk','phone','walktext',head=.7,sway=.04,still=True);s.arms('walk','call','walkcall',sides='R',sway=.05,still=True)
    for n,q,sec in(('old','Old_FW',None),('heavy','Heavyset_FW',None),('pockets','HandsInPockets_FW',None),('behind','ArmsBehindBack_FW',None),('pocketstand','HandsInPockets_ID',12),('behindstand','ArmsBehindBack_ID',12)):style.add(s,slerpM,n,q,sec,{'old':'slow','heavy':'walk'}.get(n))
    for n,k in(('talk',.42),('talk2',.42),('listen',.45),('nod',.45)):s.calm(n,k)
    D=np.concatenate(s.D);r=np.concatenate(s.R);M,P=fk(D,r,s.J);return s,D,r,M,P
def gait(s,M,name,names):
    # travel of the planted shoe for every step of the cycle, and the height of its sole
    a,n,_=s.clips[name];out=[]
    d=np.load(f'{ROOT}/mesh/{names}.npz');k=d['p'][:,1]<.06;p=d['p'][k];j=d['j'][k];w=d['w'][k]
    X=np.zeros((n+1,len(p),3))
    for i in range(4):X+=w[None,:,i,None]*(np.einsum('fvab,vb->fva',M[a:a+n+1][:,j[:,i],:,:3],p)+M[a:a+n+1][:,j[:,i]][...,3])
    L=np.isin(j[:,0],(16,17));tr,hh=[],[]
    for f in range(n):
        best=None
        for sel in(L,~L):
            y=X[f,sel,1]+X[f+1,sel,1];q=y<=y.min()+.012;dz=-(X[f+1,sel,2]-X[f,sel,2])[q].mean();c=(-dz if name=='old' else y.min(),dz);best=c if best is None or c<best else best
        tr.append(best[1]);hh.append(X[f,:,1].min())
    return dict(travel=[int(round(v*1000)) for v in tr],height=[int(round(v*1000)) for v in hh],step=round(sum(tr),3))
if __name__=='__main__':
    head={'bones':22,'parents':PAR,'sets':{}};blob=[]
    for x in 'mf':
        s,D,r,M,P=build(x);q=quat(D)
        for f in range(1,len(q)):
            flip=(q[f]*q[f-1]).sum(-1)<0;q[f][flip]*=-1
        A=np.concatenate([np.round(r*16384),np.round(q.reshape(len(q),-1)*32767)],1).astype(np.int16)
        g={n:gait(s,M,n,'Male_Adult_01' if x=='m' else 'Female_Adult_02') for n in('walk','stroll','slow','brisk','old','heavy','pockets','behind')}
        head['sets'][x]={'rows':len(A),'clips':s.clips,'joints':np.round(s.J,5).tolist(),'gaits':g};blob.append(A)
        print(x,len(A),{k:v for k,v in s.clips.items()},'\n',{k:v['step'] for k,v in g.items()},g['walk']);np.savez(f'{ROOT}/motion_{x}.npz',D=D,r=r,M=M,P=P,clips=np.array(s.clips,dtype=object))
    import pickle;pickle.dump((head,blob),open(ROOT+'/motion.pkl','wb'))
    t=b''.join(np.diff(np.concatenate([np.zeros((1,A.shape[1]),np.int16),A]),axis=0).astype(np.int16).T.copy().view(np.uint8).reshape(-1,2).T.tobytes() for A in blob);print(len(t),len(gzip.compress(t,9)))
