# style.py : walks and waits of 100STYLE (Mason, Starke, Komura 2022, CC BY 4.0)
# carried over to the shared skeleton by limb directions. -> raw rows for motion.py
import numpy as np,re,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
ROOT=os.environ['FOLK_WORK']
def bvh(path):
    head,mo=open(path).read().split('MOTION');N,O,PA,CH=[],[],[],[];st=[];end=False
    for l in head.splitlines():
        t=l.split()
        if not t:continue
        if t[0] in('ROOT','JOINT'):N.append(t[1]);PA.append(st[-1] if st else -1);O.append(None);CH.append(None);cur=len(N)-1
        elif t[0]=='End':end=True
        elif t[0]=='{':st.append(-9 if end else cur)
        elif t[0]=='}':
            if st.pop()==-9:end=False
        elif t[0]=='OFFSET' and not end:O[cur]=[float(x) for x in t[1:4]]
        elif t[0]=='CHANNELS':CH[cur]=t[2:]
    L=mo.strip().splitlines();dt=float(L[1].split()[-1]);X=np.array([[float(v) for v in l.split()] for l in L[2:]]);n=len(X);R=np.zeros((n,len(N),3,3));P=np.zeros((n,len(N),3));k=0
    for j in range(len(N)):
        M=np.tile(np.eye(3),(n,1,1));p=np.tile(np.array(O[j]),(n,1))
        for c in CH[j]:
            v=X[:,k];k+=1
            if c[1:]=='position':p[:,'XYZ'.index(c[0])]=v;continue
            a=np.radians(v);i='XYZ'.index(c[0]);b,d=(i+1)%3,(i+2)%3;r=np.tile(np.eye(3),(n,1,1));r[:,b,b]=r[:,d,d]=np.cos(a);r[:,d,b]=np.sin(a);r[:,b,d]=-np.sin(a);M=M@r
        if PA[j]<0:R[:,j]=M;P[:,j]=p
        else:R[:,j]=R[:,PA[j]]@M;P[:,j]=P[:,PA[j]]+np.einsum('fab,fb->fa',R[:,PA[j]],p)
    return N,P,R,dt
from scipy.ndimage import gaussian_filter1d
from scipy.signal import find_peaks
MAP=['Hips','Chest','Chest2','Chest4','Neck','Head','LeftCollar','LeftShoulder','LeftElbow','LeftWrist','RightCollar','RightShoulder','RightElbow','RightWrist','LeftHip','LeftKnee','LeftAnkle','LeftToe','RightHip','RightKnee','RightAnkle','RightToe']
Y=np.diag([-1.,1,-1])
def so3(M):
    u,_,v=np.linalg.svd(M);d=np.sign(np.linalg.det(u@v));u[...,:,2]*=d[...,None];return u@v
from fk import fk
def heading(P,win):
    f=np.cross(P[:,14]-P[:,18],[0,1,0]);a=np.unwrap(np.arctan2(f[:,0],f[:,2]));return gaussian_filter1d(a,win)
def yaw(a):
    M=np.zeros(a.shape+(3,3));c,s=np.cos(a),np.sin(a);M[...,0,0]=M[...,2,2]=c;M[...,0,2]=s;M[...,2,0]=-s;M[...,1,1]=1;return M
def local(name,win=45):
    # ahead is +z, left is +x, heading taken out, metres
    f=f'{ROOT}/src/100style/{name}.npz'
    if os.path.exists(f):d=np.load(f);return d['P'],d['R'],d['v'],d['h'],float(d['dt'])
    N,P,R,dt=bvh(f[:-3]+'bvh');ix=[N.index(n) for n in MAP];P=P[:,ix]@Y.T/100;R=Y@R[:,ix]@Y;h=heading(P,win);U=yaw(-h);r=P[:,0].copy();v=np.gradient(gaussian_filter1d(r,win/3,axis=0),dt,axis=0);v=np.einsum('fab,fb->fa',U,v);o=r.copy();o[:,1]=0
    # wander about a smooth path stays as sway
    c=gaussian_filter1d(o,win,axis=0);P=np.einsum('fab,fjb->fja',U,P-c[:,None]);R=np.einsum('fab,fjbc->fjac',U,R);np.savez(f,P=P,R=R,v=v,h=h,dt=dt);return P,R,v,h,dt
def cycle(name):
    P,R,v,h,dt=local(name);z=gaussian_filter1d(P[:,16,2]-P[:,0,2],4);pk,_=find_peaks(z,prominence=.12);sp=np.median(v[:,2][v[:,2]>.15]) if (v[:,2]>.15).any() else .6;best=None
    for a,b in zip(pk[:-1],pk[1:]):
        n=b-a
        if not 40<n<160 or abs(h[b]-h[a])>.16 or a<60 or b>len(P)-60:continue
        m=v[a:b,2].mean()
        if m<sp*.75:continue
        e=np.linalg.norm(P[a]-P[b],axis=1).mean()+.05*abs(m-sp)+.1*abs(h[b]-h[a])+.06*np.abs(v[a:b,0]).mean()
        if best is None or e<best[0]:best=(e,a,b,m)
    print(name,'cycle',best,'s',round((best[2]-best[1])*dt,2),'median speed',round(sp,2));return P,R,best[1],best[2],dt
NEU=None
def neutral():
    global NEU
    if NEU is None:
        P,R,v,h,dt=local('Neutral_FW');m=v[:,2]>.5;NEU=(so3(R[m].mean(0)),P[m][:,0,1].mean(),np.linalg.norm(P[m][:,14]-P[m][:,15],axis=1).mean()+np.linalg.norm(P[m][:,15]-P[m][:,16],axis=1).mean())
    return NEU
CHILD={0:1,1:2,2:3,3:4,4:5,7:8,8:9,11:12,12:13,14:15,15:16,16:17,18:19,19:20,20:21}
def carry(s,P,R,ours,r0):
    # s: motion.Body. ours: mean turns of its own walk, r0: mean root
    Rn,hn,leg=neutral();On=so3(ours);D=np.einsum('fjab,jcb,jcd->fjad',R,Rn,On);J=s.J
    for j,c in CHILD.items():
        if j<7:continue
        d=P[:,c]-P[:,j];d/=np.linalg.norm(d,axis=1,keepdims=True);e=np.einsum('fab,b->fa',D[:,j],J[c]-J[j]);e/=np.linalg.norm(e,axis=1,keepdims=True)
        if j in(16,20): # the two sets of toes are placed differently: keep the difference of the means
            continue
        v=np.cross(e,d);k=np.sum(e*d,1);K=np.zeros((len(v),3,3));K[:,0,1],K[:,0,2],K[:,1,0],K[:,1,2],K[:,2,0],K[:,2,1]=-v[:,2],v[:,1],v[:,2],-v[:,0],-v[:,1],v[:,0];D[:,j]=(np.eye(3)+K+np.einsum('fab,fbc->fac',K,K)/(1+k)[:,None,None])@D[:,j]
    for j in(9,13):D[:,j]=np.einsum('fab,bc->fac',np.einsum('fab,cb->fac',D[:,j-1],On[j-1]),On[j])
    k=(np.linalg.norm(J[14]-J[15])+np.linalg.norm(J[15]-J[16]))/leg;r=np.stack([P[:,0,0]*k,r0[1]+(P[:,0,1]-hn)*k,P[:,0,2]*k],-1);return so3(D),r
def add(s,slerp,name,src,sec=None,mix=None):
    ours,r0=s.last('walk');ours=ours[:-1].mean(0);r0=r0[:-1].mean(0)
    if sec is None:
        P,R,a,b,dt=cycle(src);t=np.linspace(a,b,25)
    else:
        P,R,v,h,dt=local(src,240);n=int(sec/dt);q=np.array([np.abs(v[i:i+n]).mean()+np.abs(h[i]-h[i+n-1]) for i in range(60,len(P)-n-60,30)]);a=60+30*int(q.argmin());t=np.linspace(a,a+n-1,int(sec*7.5)+1);b=None
    i=np.minimum(t.astype(int),len(P)-2);w=(t-i)[:,None,None];Pt=P[i]*(1-w)+P[i+1]*w;Rt=so3(R[i]*(1-w[...,None])+R[i+1]*w[...,None]);D,r=carry(s,Pt,Rt,ours,r0)
    if mix is not None and sec is None:
        # a recording of somebody acting very old, halfway back to an ordinary slow walk
        U,q=s.last(mix);U,q=U[:-1],q[:-1];foot=lambda D:(lambda p:p[:,16,2]-p[:,20,2])(fk(D,np.zeros((len(D),3)),s.J)[1])
        a0,a1=foot(D[:-1]),foot(U);k=int(np.argmax([np.dot(a0-a0.mean(),np.roll(a1,-i)-a1.mean()) for i in range(24)]));U,q=np.roll(U,-k,0),np.roll(q,-k,0);U,q=np.concatenate([U,U[:1]]),np.concatenate([q,q[:1]]);D=np.stack([slerp(D[i],U[i],.5) for i in range(25)]);r=r*.5+q*.5
    if sec is None:
        # share the small gap between the first and last frame over the cycle
        for k in range(25):
            u=k/24-.5;g=r[0]-r[-1]
        e=r[-1]-r[0];r=r-np.linspace(0,1,25)[:,None]*e;r[:,[0,2]]-=r[:-1,[0,2]].mean(0);d1,d0=D[-1].copy(),D[0].copy()
        for k in range(25):
            f=k/24;tg=np.einsum('jab,jcb->jac',d0,d1);D[k]=np.einsum('jab,jbc->jac',slerp(np.tile(np.eye(3),(22,1,1)),tg,f),D[k])
        s.add(name,D,r,(b-a)*dt,False)
    else:s.add(name,D,r-np.array([1,0,1])*r.mean(0),sec)
if __name__=='__main__':
    for f in('Neutral_FW','Old_FW','Heavyset_FW','HandsInPockets_FW','ArmsBehindBack_FW'):
        if os.path.exists(f'{ROOT}/src/100style/{f}.bvh'):cycle(f)
