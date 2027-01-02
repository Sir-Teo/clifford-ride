import numpy as np,sys
ROOT=__import__('os').environ['FOLK_WORK']
PAR=[-1,0,1,2,3,4,4,6,7,8,4,10,11,12,1,14,15,16,1,18,19,20]
def quat(R):
    R=np.asarray(R);o=np.empty(R.shape[:-2]+(4,));m=R.reshape(-1,3,3);q=o.reshape(-1,4)
    for i,a in enumerate(m):
        K=np.array([[a[0,0]-a[1,1]-a[2,2],0,0,0],[a[0,1]+a[1,0],a[1,1]-a[0,0]-a[2,2],0,0],[a[0,2]+a[2,0],a[1,2]+a[2,1],a[2,2]-a[0,0]-a[1,1],0],[a[2,1]-a[1,2],a[0,2]-a[2,0],a[1,0]-a[0,1],a[0,0]+a[1,1]+a[2,2]]])/3
        w,v=np.linalg.eigh(K);x=v[:,3];q[i]=x if x[3]>=0 else -x
    return o
def mat(q):
    x,y,z,w=np.moveaxis(np.asarray(q,float),-1,0);return np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1).reshape(x.shape+(3,3))
def fk(D,root,J):  # D [f,22,3,3] turns from bind, root [f,3] pelvis position -> skin matrices
    P=np.empty(D.shape[:2]+(3,));P[:,0]=root
    for j in range(1,22):p=PAR[j];P[:,j]=P[:,p]+np.einsum('fab,b->fa',D[:,p],J[j]-J[p])
    T=P-np.einsum('fjab,jb->fja',D,J);return np.concatenate([D,T[...,None]],-1),P
def split(M,J):
    D=M[...,:3];return D,np.einsum('fab,b->fa',D[:,0],J[0])+M[:,0,:,3]
def old():
    import json
    R=__import__('os').environ['FOLK_WORK']+'/oldpack/';h=json.load(open(R+'people-index.json'));o={}
    for s,n in(('m','male_adult_01'),('f','female_adult_02'),('c','male_child_01')):
        w=[x for x in h['who'] if x['name']==n][0];b=open(R+('people-base.bin','people-extra.bin')[w['part']],'rb').read();o[s]=np.frombuffer(b,np.float16,w['anim'][1],w['anim'][0]).astype(float).reshape(190,22,3,4)
    return o,h
if __name__=='__main__':
    o,h=old()
    for s,n in(('m','Male_Adult_01'),('f','Female_Adult_02'),('c','Male_Child_01')):
        J=np.load(f'{ROOT}/mesh/{n}.npz')['joints'];D,r=split(o[s],J);M,P=fk(D,r,J);e=np.abs(M[:188]-o[s][:188]);print(s,e.max(),e.max((0,2,3)).round(4), 'ride',np.abs(M[188:]-o[s][188:]).max())
        q=np.round(quat(D)*32767)/32767
    for s in 'mf':
        for g in(s+'_sit_chair_idle_neutral_01',s+'_dancing_neutral',s+'_umbrella_idle_01'):
            M=np.load(f'{ROOT}/raw/{g}.npz',allow_pickle=True)['M'];J=np.load(f'{ROOT}/mesh/'+('Male_Adult_01' if s=='m' else 'Female_Adult_02')+'.npz')['joints'];D,r=split(M,J);print(g,np.abs(fk(D,r,J)[0]-M).max())
