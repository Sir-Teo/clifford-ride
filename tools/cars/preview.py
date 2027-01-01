import sys, numpy as np
from PIL import Image
from bodies import BODIES
from shape import Car, step
import bake
names=sys.argv[1].split(','); out=sys.argv[2]
def grad(a): return a
for nm in names:
    c=Car(**BODIES[nm]); c.extent=BODIES[nm].get('extent') or dict(x1=.97,y0=.12,y1=max(c.YR.y)+.02,z0=-max(c.NR.y)-.02,z1=max(c.NF.y)+.02)
    bake.TEXEL=.006
    vol=bake.volume(c,.02); p=bake.bake(c,vol)
    ims=[]
    for k in ('side','nose','tail','top'):
        A,B,P,n,hit=p[k]
        ref=n*0; v=dict(side=(1,0,0),top=(0,1,0),nose=(0,0,1),tail=(0,0,-1))[k]
        d=(n*np.array(v)).sum(-1,keepdims=True); r=2*d*n-np.array(v)
        sky=step(-.05,.25,r[...,1])*(.45+.55*r[...,1].clip(0,1))+.10+.12*step(.2,-.2,r[...,1])*0
        f=.06+.94*(1-np.abs(d[...,0]))**5
        dif=(.35+.65*(n@np.array([.45,.8,.35])).clip(0,1))*A[...,2]
        col=np.array([.50,.06,.05])[None,None]*dif[...,None]+ (f*2.2*sky)[...,None]
        dec=lambda x:(x-.5)*.08
        aa=lambda x:np.clip(x/.004+.5,0,1)[...,None]
        col=col*(1-aa(dec(B[...,3])))+aa(dec(B[...,3]))*(np.array([.03]*3)*dif[...,None]+f[...,None]*sky[...,None]*.5)
        gl=aa(dec(B[...,0])); col=col*(1-gl)+gl*(np.array([.02,.025,.03])+ (f*1.8*sky)[...,None])
        lp=aa(dec(A[...,3])); col=col*(1-lp)+lp*(np.array([.75,.8,.85]) if k!='tail' else np.array([.6,.02,.02]))*(.5+.5*dif[...,None])
        for ch in (1,2):
            s=np.clip(1.4-np.abs(dec(B[...,ch]))/.003,0,1)[...,None]; col=col*(1-.85*s)
        im=np.where(hit[...,None],col,.8)
        im=(im.clip(0,1)**(1/2.2)*255).astype(np.uint8)
        if k=='top': im=im[::-1]; 
        else: im=im[::-1]
        if k in('nose','tail'): im=np.concatenate([im[:,::-1],im],1)
        if k=='top': im=np.concatenate([im,im[::-1]],0)
        ims.append(im)
    w=max(ims[0].shape[1],ims[1].shape[1]+ims[2].shape[1]+10)
    H=ims[0].shape[0]+ims[1].shape[0]+ims[3].shape[0]+20
    can=np.full((H,w,3),200,np.uint8); y=0
    can[:ims[0].shape[0],:ims[0].shape[1]]=ims[0]; y=ims[0].shape[0]+10
    can[y:y+ims[1].shape[0],:ims[1].shape[1]]=ims[1]; can[y:y+ims[2].shape[0],ims[1].shape[1]+10:ims[1].shape[1]+10+ims[2].shape[1]]=ims[2]; y+=ims[1].shape[0]+10
    can[y:y+ims[3].shape[0],:ims[3].shape[1]]=ims[3]
    Image.fromarray(can).save(out+'/'+nm+'.png')
