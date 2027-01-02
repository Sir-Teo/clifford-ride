# Assemble an invented, clothed adult from MakeHuman's CC0 base mesh, targets, skins, hair and clothes.
# Only the skin that the clothes leave open is ever kept.
import numpy as np,gzip,json,os,re,sys,glob
from PIL import Image,ImageFilter
sys.path.insert(0,os.environ['FOLK_WORK']+'/tool')
ROOT=os.environ['FOLK_WORK'];D=ROOT+'/src/mh_mpfb2/src/mpfb/data'
def obj(path):
    v,t,f,ft,fg=[],[],[],[],[];g=''
    for l in open(path,errors='ignore'):
        s=l.split()
        if not s: continue
        if s[0]=='v':v.append([float(x) for x in s[1:4]])
        elif s[0]=='vt':t.append([float(x) for x in s[1:3]])
        elif s[0]=='g':g=s[1] if len(s)>1 else ''
        elif s[0]=='f':
            a=[x.split('/') for x in s[1:]];f.append([int(x[0])-1 for x in a]);ft.append([int(x[1])-1 if len(x)>1 and x[1] else 0 for x in a]);fg.append(g)
    return np.array(v),np.array(t or [[0,0]]),f,ft,fg
BV,BT,BF,BFT,BG=obj(D+'/3dobjs/base.obj')
_cache={}
def target(name):
    if name not in _cache:
        p=D+'/targets/'+name+'.target.gz';i,d=[],[]
        for l in gzip.open(p,'rt'):
            s=l.split()
            if len(s)==4 and s[0][0]!='#':i.append(int(s[0]));d.append([float(x) for x in s[1:]])
        _cache[name]=(np.array(i,int),np.array(d).reshape(-1,3))
    return _cache[name]
def add(V,name,w):
    i,d=target(name);V[i]+=d*w
def body(sex,age,weight=.5,muscle=.5,height=.5,extra={}):
    V=BV.copy();old=np.clip((age-25)/65,0,1);ages={'young':1-old,'old':old} if age>=25 else {'young':max(0,(age-10)/15),'child':1-max(0,(age-10)/15)}
    wt=[('averageweight',1-abs(weight-.5)*2),('maxweight' if weight>.5 else 'minweight',abs(weight-.5)*2)]
    mu=[('averagemuscle',1-abs(muscle-.5)*2),('maxmuscle' if muscle>.5 else 'minmuscle',abs(muscle-.5)*2)]
    for a,wa in ages.items():
        if wa<=0: continue
        add(V,f'macrodetails/asian-{sex}-{a}',wa)
        for w,ww in wt:
            for m,wm in mu:
                k=wa*ww*wm
                if k<=0: continue
                add(V,f'macrodetails/universal-{sex}-{a}-{m}-{w}',k)
                h=abs(height-.5)*2
                if h: add(V,f'macrodetails/height/{sex}-{a}-{m}-{w}-'+('maxheight' if height>.5 else 'minheight'),k*h)
    for n,w in extra.items():
        if n.startswith('*'):
            for s in 'lr': add(V,n[1:].replace('@',s),w)
        else: add(V,n,w)
    return V
def mhclo(path):
    o={'verts':[],'delete':set(),'scale':{}};mode=None
    for l in open(path,errors='ignore'):
        l=l.strip()
        if not l or l[0]=='#': continue
        s=l.split()
        if s[0]=='verts':mode='v';continue
        if s[0]=='delete_verts':mode='d';continue
        if s[0] in('obj_file','material','z_depth','name','uuid','tag','weights','basemesh','max_pole','scale') or not re.match(r'^[-\d.]+$',s[0]) and not s[0].endswith('_scale'):
            o[s[0]]=' '.join(s[1:])
            if s[0]!='obj_file':pass
            if mode=='d' or s[0] in('obj_file','material'):pass
            continue
        if s[0].endswith('_scale'):o['scale'][s[0][0]]=(int(s[1]),int(s[2]),float(s[3]));continue
        if mode=='v':o['verts'].append([float(x) for x in s])
        elif mode=='d':
            i=0
            while i<len(s):
                a=int(s[i])
                if i+2<len(s) and s[i+1]=='-':o['delete'].update(range(a,int(s[i+2])+1));i+=3
                else:o['delete'].add(a);i+=1
    return o
def fit(path,V,W):
    m=mhclo(path);ov,ot,of,oft,_=obj(os.path.join(os.path.dirname(path),m['obj_file']))
    sc=[abs(V[m['scale'][c][0]][i]-V[m['scale'][c][1]][i])/m['scale'][c][2] if c in m['scale'] else .1 for i,c in enumerate('xyz')]
    P=np.zeros((len(m['verts']),3));w=np.zeros((len(P),W.shape[1]))
    for i,r in enumerate(m['verts']):
        if len(r)==1:k=int(r[0]);P[i]=V[k];w[i]=W[k]
        else:
            a=[int(x) for x in r[:3]];b=np.array(r[3:6]);P[i]=b@V[a]+np.array(r[6:9])*sc;w[i]=np.clip(b,0,None)@W[a]
    w/=np.maximum(w.sum(1,keepdims=True),1e-9)
    return P,ot,of,oft,w,m
GE={'pelvis':0,'spine_01':1,'spine_02':2,'spine_03':3,'neck_01':4,'head':5,'clavicle_l':6,'upperarm_l':7,'lowerarm_l':8,'hand_l':9,'clavicle_r':10,'upperarm_r':11,'lowerarm_r':12,'hand_r':13,'thigh_l':14,'calf_l':15,'foot_l':16,'ball_l':17,'thigh_r':18,'calf_r':19,'foot_r':20,'ball_r':21}
_w=json.load(open(D+'/rigs/standard/weights.game_engine.json'))['weights'];_r=json.load(open(D+'/rigs/standard/rig.game_engine.json'));_r=_r.get('bones',_r)
NB=len(BV);BW=np.zeros((NB,22));FW={}
for b,l in _w.items():
    k=GE.get(b)
    if k is None:
        if b=='Root':continue
        k=9 if b.endswith('_l') else 13
        FW[b]=np.array(l)
    for i,w in l:BW[int(i),k]+=w
CUBE={}
for f,g in zip(BF,BG):
    if g.startswith('joint-'):CUBE.setdefault(g,set()).update(f)
def joint(V,c):return V[list(CUBE[c])].mean(0)
def joints(V):
    J=np.zeros((22,3))
    for b,k in GE.items():J[k]=joint(V,_r[b]['head']['cube_name'])
    return J
def tri(f,ft):
    a,b=[],[]
    for x,y in zip(f,ft):
        for i in range(1,len(x)-1):a.append([x[0],x[i],x[i+1]]);b.append([y[0],y[i],y[i+1]])
    return np.array(a),np.array(b)
def normals(P,T):
    n=np.zeros_like(P);c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for i in range(3):np.add.at(n,T[:,i],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
THUMB=.20
def curl(V):
    # Loose hands: bend every finger about its own knuckle axis, more towards the tip and little finger.
    V=V.copy();O=V.copy()
    def rot(ax,a):
        ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
    for s in 'lr':
        j=lambda f,i:joint(O,f'joint-{s}-finger-{f}-{i}')
        across=j(5,1)-j(2,1);along=j(3,2)-joint(O,f'joint-{s}-hand');palm=np.cross(along,across)
        ref=j(1,2)-j(3,1);palm*=np.sign(palm@ref) or 1   # the thumb sits on the palm side
        acc=np.zeros_like(V);tot=np.zeros(NB)
        for f,nm,amt in((2,'index',(.10,.17,.10)),(3,'middle',(.13,.20,.12)),(4,'ring',(.16,.23,.14)),(5,'pinky',(.18,.25,.15)),(1,'thumb',(.0,.06,.08))):
            M=np.eye(4);ax=np.cross(along,palm)
            if f==1: # the thumb rests beside the hand
                p=j(1,1);d=j(1,4)-p;d/=np.linalg.norm(d);al=along/np.linalg.norm(along);a=np.arccos(np.clip(d@al,-1,1));R=rot(np.cross(d,al),max(0,a-THUMB))
                T=np.eye(4);T[:3,:3]=R;T[:3,3]=p-R@p;M=T@M
            else: # fingers lie side by side
                p=j(f,1);d=j(f,4)-p;pn=palm/np.linalg.norm(palm);d=d-pn*(d@pn);al=along-pn*(along@pn);a=np.arctan2(np.cross(d,al)@pn,d@al);R=rot(pn,a*.55);T=np.eye(4);T[:3,:3]=R;T[:3,3]=p-R@p;M=T@M
            for i in range(3):
                p=j(f,i+1);a=amt[i];d=j(f,i+2)-p
                R=rot(ax,a)
                if (R@d-d)@palm<0:R=rot(ax,-a)
                T=np.eye(4);T[:3,:3]=R;T[:3,3]=p-R@p;M=M@T
                l=FW[f'{nm}_0{i+1}_{s}'];idx=l[:,0].astype(int);w=l[:,1]
                acc[idx]+=w[:,None]*(O[idx]@M[:3,:3].T+M[:3,3]-O[idx]);tot[idx]+=w
        V+=acc
    return V
