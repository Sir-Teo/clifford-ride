# sample every wanted clip to raw/<clip>.npy  [frames,22,3,4] skinning deltas + finger locals of frame mid
import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rb import *
os.makedirs(ROOT+'/raw',exist_ok=True)
RST={}
for s,n in (('m','Male_Adult_01'),('f','Female_Adult_02')):
    load(avatar(n)+'/Export/'+n+'_facial.fbx');RST[s]=rest(arm())
np.save(ROOT+'/rest.npy',RST,allow_pickle=True)
want=[l.strip().split('/')[-1].replace('.max.fbx','') for l in open(ROOT+'/src/want.txt') if 'Animations' in l]
for c in sorted(set(want)):
    out=f'{ROOT}/raw/{c}.npz'
    if os.path.exists(out): continue
    R=RST[c[0]];load(clip(c));a=arm();act=[x for x in bpy.data.actions if x.name.startswith('Bip01|')][0];r=act.frame_range
    n=int(round(r[1]-r[0]));step=1 if '_walk' in c else 4
    fr=np.arange(0,n+1e-6,step)+r[0]
    P=anim(a,fr);M=np.array([[(C@p[b]@np.linalg.inv(R[b])@Ci)[:3] for b in B22] for p in P])
    root=np.array([(C@p['Bip01 Pelvis'])[:3,3] for p in P])
    mid=P[len(P)//2];F={k:np.linalg.inv(mid['Bip01 '+k[6]+' Hand'])@v for k,v in mid.items() if 'Finger' in k}
    np.savez(out,M=M,root=root,n=n,fing=np.array(F,dtype=object));print(c,n,len(fr),'root',root.min(0).round(2),root.max(0).round(2),'loop',np.abs(M[0]-M[-1]).max().round(3),flush=True)
