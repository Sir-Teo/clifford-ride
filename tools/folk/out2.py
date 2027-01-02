# out2.py id.. : from the built figure to the raw form lod.mjs reads, and its pictures
import sys,os,json,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cast import CAST
V=os.environ['FOLK_WORK']+'/v2/out/';O=V.replace('v2/out','out')
UNI={'guard','cleaner','courier','boy','girl','teen','student'}
for c in CAST:
    i=c['id']
    if len(sys.argv)>1 and i not in sys.argv[1:] or not os.path.exists(V+i+'.npz'):continue
    d=dict(np.load(V+i+'.npz'));z=d['zone'].astype('u1');bl,aa=d['m_blink'],d['m_aa'];lb,la=np.linalg.norm(bl,axis=1),np.linalg.norm(aa,axis=1);lid=(lb>la)&(lb>.0004);z[lid&(z==0)]=9;fx=np.where((lid|(z==6))[:,None],bl,aa);fx[(z==4)|(z==7)|(z==5)|((z>0)&(z<4))]=0
    im=Image.open(V+i+'.png');a=np.asarray(im.convert('RGB')).astype(float)/255;h,w=a.shape[:2];q=a[np.clip((d['uv'][:,1]*h).astype(int),0,h-1),np.clip((d['uv'][:,0]*w).astype(int),0,w-1)]**2.2@[.3,.59,.11];n=np.nan_to_num(d['n']);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6)
    meta=dict(id=i,sex=c['sex'],age=c['age'],stature=c['stature'],build=c.get('weight',.5),height=round(float(np.percentile(d['p'][d['mask']==7][:,1],99.99)),3),eyes=[np.round(e[:3],4).tolist() for e in d['eyes']],cloth=[round(float(np.median(q[z==k])),4) for k in(1,2)],dye=0 if i in UNI else 1,nv=len(z),nt=len(d['tri']))
    if c.get('pupil'):meta['pupil']=1
    wb=np.round(d['w']*255).clip(0,255);raw=[d['p'].astype('f4'),n.astype('f4'),d['uv'].astype('f4'),d['j'].astype('u1'),wb.astype('u1'),fx.astype('f4'),z,d['mask'].astype('u1'),d['tri'].astype('u4')];open(O+i+'.raw','wb').write(b''.join(x.tobytes() for x in raw));json.dump(meta,open(O+i+'.json','w'))
    nm=Image.open(V+i+'_n.png').convert('RGB');rg=Image.merge('RGB',im.convert('RGBA').split()[:3]);A=im.convert('RGBA').split()[3]
    def half(k): # colour and coverage shrink apart, so edges keep their colour
        s=(w//k,h//k);r=Image.merge('RGBA',(*rg.resize(s,Image.LANCZOS).split(),A.resize(s,Image.BOX).point(lambda v:min(255,int(v*(1+.22*k))))));return r
    nm.resize((w//2,h//2),Image.LANCZOS).save(O+i+'_near_n.jpg',quality=82)
    for q_ in(86,80,74,68,62,56): # a near figure stays under 410 kB
        im.save(O+i+'_near.webp',quality=q_,alpha_quality=75,method=5)
        if os.path.getsize(O+i+'_near.webp')+os.path.getsize(O+i+'_near_n.jpg')<262e3:break
    print(q_,end=' ');nm.resize((w//4,h//4),Image.LANCZOS).save(O+i+'_n.jpg',quality=76);sm_=half(2)
    for q_ in(76,70,64,58):
        sm_.save(O+i+'.webp',quality=q_,alpha_quality=70,method=5)
        if os.path.getsize(O+i+'.webp')+os.path.getsize(O+i+'_n.jpg')<66e3:break
    print(i,meta['height'],meta['cloth'],[os.path.getsize(O+i+e) for e in('_near.webp','_near_n.jpg','.webp','_n.jpg')],flush=True)
