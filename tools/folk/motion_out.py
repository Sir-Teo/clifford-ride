import pickle,json,numpy as np
R=__import__('os').environ['FOLK_WORK']+'/'
head,blob=pickle.load(open(R+'motion.pkl','rb'))
def clean(o):
    if isinstance(o,dict):return {k:clean(v) for k,v in o.items()}
    if isinstance(o,(list,tuple)):return [clean(v) for v in o]
    return o.item() if isinstance(o,np.generic) else o
b=b''
for A in blob:
    d=np.diff(np.concatenate([np.zeros((1,A.shape[1]),np.int32),A.astype(np.int32)]),axis=0).astype(np.int16).T.copy();u=d.view(np.uint8).reshape(-1,2);b+=u[:,0].tobytes()+u[:,1].tobytes()
open(R+'out/motion.bin','wb').write(b);json.dump(clean(head),open(R+'out/motion.json','w'))
