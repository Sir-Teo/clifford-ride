import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mh import *
from scipy.ndimage import gaussian_filter,binary_dilation
S0=ROOT+'/mhcc0';SX=ROOT+'/mhx'
def find(kind,name):
    for p in (f'{S0}/{kind}/{name}',f'{SX}/*/{kind}/{name}'):
        g=glob.glob(p+'/*.mhclo')
        if g:
            t=open(g[0],errors='ignore').read()
            assert 'AGPL' not in t and 'CC_by' not in t and 'CC BY' not in t,name+' is not CC0'
            return g[0]
    raise SystemExit('missing '+name)
def tex(path,mat):
    d=os.path.dirname(path);f=os.path.join(d,mat);r={}
    for l in open(f,errors='ignore'):
        s=l.split()
        if len(s)>1 and s[0] in('diffuseTexture','normalmapTexture'):
            q=os.path.join(os.path.dirname(f),' '.join(s[1:]))
            if os.path.exists(q):r[s[0][0]]=Image.open(q)
    return r.get('d'),r.get('n')
def lin(h):
    h=h.lstrip('#');return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])
def dye(im,col,amt=1,contrast=1):
    # keep folds and weave, change the colour
    a=np.asarray(im.convert('RGBA')).astype(float)/255;l=a[...,:3]@[.3,.59,.11];m=np.median(l[a[...,3]>.5]);k=np.clip(1+(l/m-1)*contrast,0,2.2)[...,None]
    a[...,:3]=a[...,:3]*(1-amt)+np.clip(lin(col)*k,0,1)*amt;return Image.fromarray((a*255).astype('uint8'))
def islands(ftri):
    n=ftri.max()+1;p=np.arange(n)
    def f(x):
        while p[x]!=x:p[x]=p[p[x]];x=p[x]
        return x
    for a,b,c in ftri:
        a=f(a);p[f(b)]=a;p[f(c)]=a
    return np.array([f(x) for x in ftri[:,0]])
def clean(im,rects,thr=.065):
    # paint the maker's emblem out of the cloth
    a=np.asarray(im.convert('RGB')).astype(float)/255;H,W=a.shape[:2]
    for r in rects:
        x0,y0,x1,y1=int(r[0]*W),int(r[1]*H),int(r[2]*W),int(r[3]*H);c=a[y0:y1,x0:x1].copy();m=np.median(c.reshape(-1,3),0)
        bad=binary_dilation(np.abs(c-m).max(2)>thr,iterations=5);g=(~bad).astype(float)[...,None];f=gaussian_filter(c*g,(14,14,0))/np.maximum(gaussian_filter(g,(14,14,0)),1e-4)
        hi=c-gaussian_filter(c,(5,5,0));hi[bad]=0;n=np.roll(hi,(37,61),(0,1));e=gaussian_filter(bad.astype(float),2)[...,None];a[y0:y1,x0:x1]=c*(1-e)+(f+n)*e
    return Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
EMBLEM={'male_casualsuit06':[(.2,.11,.3,.18),(.44,.11,.63,.22),(.72,.14,.78,.19)],'female_casualsuit01':[(.655,.13,.885,.335)],'male_casualsuit04':[(.48,.09,.63,.26)]}
class Part:pass
def build(cfg):
    sex=cfg['sex'];V=body(sex,cfg['age'],cfg.get('weight',.5),cfg.get('muscle',.5),cfg.get('height',.5),cfg.get('shape',{}))
    VC=curl(V);parts=[];deleted=set()
    gear=[('clothes',n,z,o) for n,z,o in cfg['clothes']]+[('hair',cfg['hair'][0],4,cfg['hair'][1]),('eyebrows',cfg.get('brow','eyebrow001'),8,{}),('eyelashes','eyelashes01',6,{}),('eyes','low-poly',5,{})]
    for kind,name,zone,opt in gear:
        path=find(kind,name);P,ot,of,oft,w,m=fit(path,VC,BW)
        d,nm=tex(path,m['material'])
        if name in EMBLEM:
            d=clean(d,EMBLEM[name])
            if nm is not None:
                q=np.asarray(nm.convert('RGB').resize((2048,2048))).copy()
                for r in EMBLEM[name]:
                    x0,y0,x1,y1=[int(v*2048) for v in r];z=q[y0:y1,x0:x1].astype(float);q[y0:y1,x0:x1]=gaussian_filter(z,(5,5,0)).astype('uint8')
                nm=Image.fromarray(q)
        ao=glob.glob(os.path.dirname(path)+'/*_ao.png')
        if ao and d is not None:
            k=np.asarray(Image.open(ao[0]).convert('L').resize(d.size)).astype(float)/255;q=np.asarray(d.convert('RGB')).astype(float)*(.45+.55*k[...,None]);d=Image.fromarray(q.astype('uint8'))
        if 'suit' in opt:
            T,TT=tri(of,oft);r=islands(TT);waist=joint(VC,'joint-pelvis')[1]
            for z,o2 in opt['suit'].items():
                # the shirt and the trousers are separate shells
                sel=np.zeros(len(T),bool)
                for k in np.unique(r):
                    c=P[T[r==k].ravel()];cy=(c[:,1].min()+c[:,1].max())/2
                    if (cy>waist+.3)==(z==1):sel|=r==k
                a=Part();a.name=name+str(z);a.zone=z;a.P=P.copy();a.T,a.TT=T[sel],TT[sel];a.uv=ot;a.W=w;a.im=(dye(d,o2['dye'],o2.get('amt',1),o2.get('contrast',1)) if o2 else d).convert('RGBA');a.nm=nm;a.scale=.5;a.opt=o2;a.kind=kind;parts.append(a)
            deleted|=m['delete'] if 2 in opt['suit'] else {i for i in m['delete'] if V[i,1]>waist-.6}
            continue
        if opt.get('dye'):d=dye(d,opt['dye'],opt.get('amt',1),opt.get('contrast',1))
        if d is None:d=Image.new('RGBA',(64,64),tuple(int(255*x) for x in lin(opt.get('dye','#eeeeee')))+(255,))
        a=Part();a.name=name;a.zone=zone;a.P=P;a.T,a.TT=tri(of,oft);a.uv=ot;a.W=w;a.im=d.convert('RGBA');a.nm=nm;a.scale=opt.get('scale',{'hair':.6,'eyebrows':.5,'eyelashes':.5,'eyes':.35}.get(kind,.5));a.opt=opt;a.kind=kind
        if zone==4 and opt.get('grey') is not None:a.im=dye(a.im,opt.get('colour','#15120f'),1,opt.get('contrast',1.2))
        parts.append(a);deleted|=m['delete']
    for a in parts:
        if a.kind=='eyebrows':
            q=np.asarray(a.im).copy();q[...,:3]=(lin(cfg.get('browcol','#2c231d'))*255).astype('uint8');q[...,3]=(q[...,3]*.8).astype('uint8');a.im=Image.fromarray(q)
        if a.zone==7 and 'tbm' not in a.name:
            q=np.asarray(a.im).copy();q[...,3]=np.where(q[...,3]<215,0,255);a.im=Image.fromarray(q)
    # hems: the outer garment hangs clear of the inner one, and what it covers is dropped
    top=next(a for a in parts if a.zone==1);low=next(a for a in parts if a.zone==2);tuck=cfg.get('tuck')
    def rim(a,lo):
        t=a.P[np.unique(a.T)];wb=a.W[np.unique(a.T)];t=t[(wb[:,[0,1,2,3,14,18]].sum(1)>.6)];c=t.mean(0);an=((np.arctan2(t[:,2]-c[2],t[:,0]-c[0])/(2*np.pi)+.5)*36).astype(int)%36
        r=np.array([(t[an==k,1].min() if lo else t[an==k,1].max()) if (an==k).any() else np.nan for k in range(36)]);r[np.isnan(r)]=np.nanmedian(r);return c,r
    if tuck:
        c,r=rim(low,False);k=((np.arctan2(top.P[:,2]-c[2],top.P[:,0]-c[0])/(2*np.pi)+.5)*36).astype(int)%36;arms=top.W[:,6:14].sum(1)>.3
        hid=(top.P[:,1]<r[k]-.18)&~arms;ok=~hid[top.T].all(1);top.T,top.TT=top.T[ok],top.TT[ok];low.P=low.P+normals(low.P,low.T)*.05
    else:
        c,r=rim(top,True);k=((np.arctan2(low.P[:,2]-c[2],low.P[:,0]-c[0])/(2*np.pi)+.5)*36).astype(int)%36
        hid=low.P[:,1]>r[k]+.3;ok=~hid[low.T].all(1);low.T,low.TT=low.T[ok],low.TT[ok]
        near_=np.clip((c[1]+1.2-top.P[:,1])/2,0,1)*(top.W[:,6:14].sum(1)<.3);top.P=top.P+normals(top.P,top.T)*(.05+.10*near_)[:,None]
    # skin left open by the clothes
    dom=BW.argmax(1);nb=V[list(CUBE['joint-neck'])].mean(0);keep=[]
    for f,t,g in zip(BF,BFT,BG):
        if g!='body' or all(i in deleted for i in f):continue
        d=dom[f[0]]
        if d in(0,1,2,14,18):continue
        if d in(3,6,10) and V[f,1].mean()<nb[1]-1.15:continue
        keep.append((f,t))
    a=Part();a.name='skin';a.zone=0;a.P=VC;a.T,a.TT=tri([k[0] for k in keep],[k[1] for k in keep]);a.uv=BT;a.W=BW;sk=find_skin(cfg['skin']);a.im=sk.convert('RGBA');a.nm=None;a.scale=1;a.opt={};a.kind='skin';parts.insert(0,a)
    # pack islands
    boxes=[];print([(a.name,len(a.T)) for a in parts]) if any(len(a.T)==0 for a in parts) else 0
    for pi,a in enumerate(parts):
        r=islands(a.TT);w,h=a.im.size;groups=[]
        for k in np.unique(r):
            sel=r==k;u=a.uv[a.TT[sel]].reshape(-1,2);b=[*u.min(0),*u.max(0)];groups.append([b,sel])
        ch=True
        while ch: # join overlapping boxes
            ch=False
            for i in range(len(groups)):
                for j in range(i+1,len(groups)):
                    p,q=groups[i][0],groups[j][0];e=.004
                    if p[0]<q[2]+e and q[0]<p[2]+e and p[1]<q[3]+e and q[1]<p[3]+e:
                        groups[i]=[[min(p[0],q[0]),min(p[1],q[1]),max(p[2],q[2]),max(p[3],q[3])],groups[i][1]|groups[j][1]];groups.pop(j);ch=True;break
                if ch:break
        for b,sel in groups:
            P=a.P[a.T[sel]];area=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1).sum()/200 # m2
            U=a.uv[a.TT[sel]];e1=U[:,1]-U[:,0];e2=U[:,2]-U[:,0];ua=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum()/2*w*h
            dens=np.sqrt(max(ua,1e-6)/max(area,1e-6)) # source texels per metre
            head=a.kind=='skin' and (dom[a.T[sel][:,0]]==5).mean()>.3
            want=1500*(2.7 if head else 1. if a.kind=='skin' else {'hair':1.15,'eyes':3,'eyebrows':3,'eyelashes':2}.get(a.kind,1))
            boxes.append(dict(p=pi,b=b,sel=sel,w=(b[2]-b[0])*w,h=(b[3]-b[1])*h,k=min(1,want/dens) if not cfg.get('full') else 1))
    AW,AH=2048,2048
    def pack(s):
        order=sorted(range(len(boxes)),key=lambda i:-boxes[i]['h']*boxes[i]['k']);free=[];x=y=sh=0;out={}
        # skyline
        sky=[(0,0,AW)]
        for i in order:
            b=boxes[i];W_=int(np.ceil(b['w']*b['k']*s))+6;H_=int(np.ceil(b['h']*b['k']*s))+6;best=None
            for n in range(len(sky)):
                x0=sky[n][0]
                if x0+W_>AW:continue
                yy=0;m=n;rem=W_
                while rem>0 and m<len(sky):yy=max(yy,sky[m][1]);rem-=sky[m][2]if m>n else sky[m][2];m+=1
                if yy+H_<=AH and(best is None or yy+H_<best[0]):best=(yy+H_,x0,yy)
            if not best:return None
            t,x0,yy=best;out[i]=(x0,yy,W_,H_);new=[]
            for(a,b_,c)in sky:
                if a+c<=x0 or a>=x0+W_:new.append((a,b_,c));continue
                if a<x0:new.append((a,b_,x0-a))
                if a+c>x0+W_:new.append((x0+W_,b_,a+c-x0-W_))
            new.append((x0,t,W_));sky=sorted(new)
        return out
    lo,hi=.05,3
    for _ in range(18):
        m=(lo+hi)/2
        if pack(m):lo=m
        else:hi=m
    place=pack(lo);atlas=Image.new('RGBA',(AW,AH),(40,36,34,255));nmap=Image.new('RGB',(AW,AH),(128,128,255));zonem=np.zeros((AH,AW),'uint8')
    out=dict(p=[],n=[],uv=[],w=[],zone=[],tri=[],src=[]);base=0
    for i,b in enumerate(boxes):
        a=parts[b['p']];x0,y0,W_,H_=place[i];w,h=a.im.size;k=b['k']*lo;B=b['b'];px=3/k
        box=(B[0]*w-px,(1-B[3])*h-px,B[2]*w+px,(1-B[1])*h+px)
        def crop(im,fill):
            big=Image.new(im.mode,(int(box[2]-box[0])+2,int(box[3]-box[1])+2),fill)
            big=im.transform((W_,H_),Image.AFFINE,(1/k,0,box[0],0,1/k,box[1]),Image.BICUBIC) if k>.7 else im.crop(tuple(int(round(v)) for v in(box[0],box[1],box[0]+W_/k,box[1]+H_/k))).resize((W_,H_),Image.LANCZOS)
            return big
        t=crop(a.im,(0,0,0,0))
        if a.kind in('hair','eyebrows','eyelashes') or a.opt.get('alpha'):pass
        else:t.putalpha(255)
        atlas.paste(t,(x0,y0))
        if a.nm is not None:
            nm=a.nm.convert('RGB');nm=nm.resize(a.im.size) if nm.size!=a.im.size else nm;nmap.paste(crop(nm,(128,128,255)),(x0,y0))
        elif a.kind in('skin','hair') or a.zone in(1,2,3):
            g=np.asarray(t.convert('L')).astype(float)/255;g=gaussian_filter(g,.8)-gaussian_filter(g,7);s=(3.2 if a.kind=='skin' else 1.6 if a.kind=='hair' else 4) ;gy,gx=np.gradient(g*s);n=np.dstack([-gx*3,gy*3,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True);nmap.paste(Image.fromarray(((n*.5+.5)*255).astype('uint8')),(x0,y0))
        T=a.T[b['sel']];TT=a.TT[b['sel']];n=normals(a.P,a.T) # shared normals over the whole part
        key,inv=np.unique(np.column_stack([T.ravel(),TT.ravel()]),axis=0,return_inverse=True);inv=inv.ravel()
        u=a.uv[key[:,1]];U=np.column_stack([(x0+(u[:,0]*w-box[0])*k)/AW,(y0+((1-u[:,1])*h-box[1])*k)/AH])
        out['p'].append(a.P[key[:,0]]/10);out['n'].append(n[key[:,0]]);out['uv'].append(U);out['w'].append(a.W[key[:,0]]);out['zone'].append(np.full(len(key),a.zone));out['src'].append(np.where(a.kind=='skin',key[:,0],-1-b['p']));out['tri'].append(inv.reshape(-1,3)+base);base+=len(key)
    o={k:np.concatenate(v) for k,v in out.items()}
    # morphs: lids, open mouth, smile. Lashes follow the nearest lid vertex.
    def morph(items):
        M=np.zeros_like(V)
        for n,w in items:i,d=target(n);M[i]+=d*w/10
        return M
    u='expression/units/asian/';mo=dict(blink=morph([(u+'eye-left-closure',1),(u+'eye-right-closure',1)]),aa=morph([(u+'mouth-open',.45)]),smile=morph([(u+'mouth-corner-puller',.6)]))
    sk=o['src']>=0;from scipy.spatial import cKDTree
    for k,M in mo.items():
        m=np.zeros_like(o['p']);m[sk]=M[o['src'][sk]]
        la=(o['zone']==6)
        if la.any():
            act=np.where(np.linalg.norm(M,axis=1)>1e-5)[0] if k=='blink' else np.arange(NB)
            q=cKDTree(VC[:NB]/10) if k!='blink' else cKDTree(VC[act]/10)
            dd,ii=q.query(o['p'][la]);m[la]=M[act[ii]] if k=='blink' else 0
        o['m_'+k]=m
    J=joints(VC)/10;sole=o['p'][:,1].min();o['p'][:,1]-=sole;J[:,1]-=sole
    j=np.argsort(-o['w'],1)[:,:4];w=np.take_along_axis(o['w'],j,1);w/=w.sum(1,keepdims=True)
    eyes=o['zone']==5
    np.savez(f"{ROOT}/mesh/{cfg['id']}.npz",p=o['p'],n=o['n'],uv=o['uv'],zone=o['zone'],tri=o['tri'],j=j,w=w,eye=eyes.astype(float),joints=J,**{k:o[k] for k in o if k.startswith('m_')})
    os.makedirs(ROOT+'/atlas',exist_ok=True);atlas.save(f"{ROOT}/atlas/{cfg['id']}.png");nmap.save(f"{ROOT}/atlas/{cfg['id']}_n.png")
    print(cfg['id'],'verts',len(o['p']),'tris',len(o['tri']),'height',o['p'][:,1].max().round(3),'atlas scale',round(lo,2),{parts[i].name:int((o['zone']==parts[i].zone).sum()) for i in range(len(parts))},flush=True)
def find_skin(n):
    im=Image.open(glob.glob(f'{S0}/skins/{n}/*.png')[0]).convert('RGB');a=(np.asarray(im).astype(float)/255)**2.2
    g={'old_asian_male':1.45,'old_asian_female':1.12,'middleage_asian_male':1.12}.get(n,1.);l=(a@[.3,.59,.11])[...,None];a=(l+(a-l)*(.72 if n=='old_asian_male' else .85))*g*np.array([.98,1.02,1.03])
    return Image.fromarray((np.clip(a,0,1)**(1/2.2)*255).astype('uint8'))
ASIA={'*eyes/@-eye-epicanthus-in':.45,'nose/nose-scale-depth-decr':.25,'nose/nose-width2-incr':.25,'expression/units/asian/mouth-corner-puller':.22,'expression/units/asian/eyebrows-left-up':.25,'expression/units/asian/eyebrows-right-up':.25}
G='grey';J={}
CFG=[
 dict(id='granny_bao',sex='female',age=74,weight=.66,muscle=.4,height=.6,skin='old_asian_female',browcol='#4a443f',hair=('short02',{G:1,'colour':'#8d8983','contrast':1}),clothes=[('female_casualsuit01',1,{'suit':{1:{'dye':'#96606c'}}}),('toigo_harem_pants',2,{}),('toigo_mj_cloth_shoes',3,{'dye':'#232224'})],shape=ASIA|{'head/head-round':.5,'head/head-fat-incr':.2}),
 dict(id='granny_yun',sex='female',age=70,weight=.42,muscle=.4,height=.55,skin='old_asian_female',browcol='#3f3833',hair=('toigo_curled_under_bob',{G:1,'colour':'#5c5955','contrast':1}),clothes=[('toigo_fisherman_sweater',1,{'dye':'#7a6a6e'}),('toigo_wool_pants',2,{'dye':'#33323a'}),('toigo_mj_cloth_shoes',3,{'dye':'#3a2c26'}),('spamrakuen_sagerfrogs_glasses_02',7,{'alpha':1})],shape=ASIA|{'head/head-oval':.5}),
 dict(id='grandpa_he',sex='male',age=74,weight=.45,muscle=.4,height=.48,skin='old_asian_male',browcol='#6f6a64',hair=('short04',{G:1,'colour':'#a3a09a','contrast':1}),clothes=[('namuhekam_male_polo_shirt',1,{'dye':'#a4aba5'}),('toigo_wool_pants',2,{'dye':'#4b4740'}),('shoes04',3,{})],shape=ASIA|{'head/head-rectangular':.3}),
 dict(id='grandpa_lin',sex='male',age=67,weight=.6,muscle=.45,height=.5,skin='old_asian_male',browcol='#3a3531',hair=('short01',{G:1,'colour':'#77736e','contrast':1}),clothes=[('male_casualsuit01',1,{'suit':{1:{'dye':'#a3a28f'},2:{'dye':'#4d5560'}}}),('shoes03',3,{}),('spamrakuen_sagerfrogs_glasses_04',7,{'alpha':1})],tuck=1,shape=ASIA|{'head/head-round':.4}),
 dict(id='auntie_mei',sex='female',age=50,weight=.6,muscle=.5,height=.58,skin='middleage_asian_female',hair=('toigo_curled_under_bob',{G:1,'colour':'#1e1916','contrast':1.1}),clothes=[('female_elegantsuit01',1,{'suit':{1:{'dye':'#4f6f78','amt':.75}}}),('toigo_wool_pants',2,{'dye':'#2b2e36'}),('toigo_ballet_flats',3,{'dye':'#2a2422'})],shape=ASIA|{'head/head-round':.35}),
 dict(id='uncle_qiang',sex='male',age=50,weight=.72,muscle=.5,height=.52,skin='middleage_asian_male',hair=('short01',{G:1,'colour':'#1d1a18','contrast':1.1}),clothes=[('male_casualsuit06',1,{'suit':{1:{},2:{'dye':'#3d4756'}}}),('shoes05',3,{})],shape=ASIA|{'head/head-square':.35}),
 dict(id='young_lan',sex='female',age=25,weight=.42,muscle=.5,height=.64,skin='young_asian_female',hair=('ponytail01',{G:1,'colour':'#17120f','contrast':1.1}),clothes=[('female_casualsuit01',1,{'suit':{1:{'dye':'#d8cdb9'},2:{}}}),('shoes05',3,{})],shape=ASIA|{'head/head-oval':.5}),
 dict(id='young_jun',sex='male',age=24,weight=.42,muscle=.5,height=.58,skin='young_asian_male',hair=('short02',{G:1,'colour':'#15110f','contrast':1.1}),clothes=[('male_casualsuit04',1,{'suit':{1:{'dye':'#3f4b46'},2:{'dye':'#6f675a'}}}),('shoes06',3,{}),('spamrakuen_tbm_glasses_frames_01',7,{'alpha':1})],shape=ASIA|{'head/head-oval':.3}),
]
if __name__=='__main__':
    for c in CFG:
        if len(sys.argv)<2 or c['id'] in sys.argv[1:]:build(c)
