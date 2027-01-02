# dogpack.py : out/dog.npz -> out/dog.raw for dog.mjs, and the picture
import os,numpy as np;from PIL import Image
R=os.environ.get('FOLK_WORK',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
d=np.load(R+'/out/dog.npz');gn=[g.replace('beagle ','') for g in d['gn']];w=d['w'];J=dict(zip([g.replace('beagle ','') for g in d['jn']],d['joints']));n=len(d['p'])
leg=np.zeros((n,4),'f4')
for names,pivot,phase in((['L UpperArm','L Forearm','L Hand','L Finger0'],'L UpperArm',0),(['R UpperArm','R Forearm','R Hand','R Finger0'],'R UpperArm',.5),(['L Thigh','L Calf','L Foot','L Toe0'],'L Thigh',.5),(['R Thigh','R Calf','R Foot','R Toe0'],'R Thigh',0)):
    s=w[:,[gn.index(x) for x in names if x in gn]].sum(1);m=s>leg[:,3];leg[m]=np.column_stack([np.full(n,J[pivot][1]),np.full(n,J[pivot][2]),np.full(n,phase),s])[m]
t=w[:,[i for i,g in enumerate(gn) if g.startswith('Tail')]].sum(1);m=t>.3;leg[m]=np.column_stack([np.full(n,J['Tail'][1]),np.full(n,J['Tail'][2]),np.full(n,2.),t])[m]
K=np.column_stack([d['vi'],np.round(d['uv']*4096)]);_,f,inv=np.unique(K,axis=0,return_index=True,return_inverse=True);v=d['vi'][f];T=inv.ravel()[d['T']]
p=d['p'][v].astype('f4');p[:,1]-=d['p'][:,1].min();u=d['uv'][f];u=np.column_stack([u[:,0]%1.000001,1-u[:,1]%1.000001]).astype('f4')
open(R+'/out/dog.raw','wb').write(np.array([len(v),len(T)],'u4').tobytes()+p.tobytes()+d['n'][v].astype('f4').tobytes()+u.tobytes()+leg[v].tobytes()+T.astype('u4').tobytes())
im=Image.open(R+'/src/rb/Assets/Animals/Dog_Beagle_01/Textures/beagle_color.tga').convert('RGB');print(im.size,len(v),len(T));im.resize((512,512),Image.LANCZOS).save(R+'/out/dog.webp',quality=80)
