# folk.py : every figure on the shared skeleton of its sex, zones and face movement, pictures. -> out/<id>.json/.raw for lod.mjs
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import binary_dilation,gaussian_filter
from fk import PAR,ROOT
REF={'m':np.load(ROOT+'/mesh/Male_Adult_01.npz')['joints'],'f':np.load(ROOT+'/mesh/Female_Adult_02.npz')['joints']}
OUT=ROOT+'/out';os.makedirs(OUT,exist_ok=True);WT=os.path.dirname(os.path.abspath(__file__))+'/../../models/'
lin=lambda h:(np.array([int(h[i:i+2],16) for i in(1,3,5)])/255)**2.2
def between(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
CHILD={0:1,1:2,2:3,3:4,4:5,6:7,7:8,8:9,10:11,11:12,12:13,14:15,15:16,16:17,18:19,19:20,20:21}
def warp(d,sex,stoop=0):
    J=d['joints'];R=REF[sex].copy();k=R[7,1]/J[7,1]
    if 'zone' in d: # another kit's joints: align by shoulders, elbows, wrists, knees and ankles, and leave the trunk alone
        dz=R[7,2]-J[7,2]*k
        for b in(0,1,2,3,4,5,6,10):R[b]=J[b]*k+[0,0,dz]
        for b in(14,18):R[b,1]=J[b,1]*k;R[b,2]=J[b,2]*k+dz
        for b in(16,17,20,21):R[b,1]=J[b,1]*k
    p=d['p']*k;n=d['n'].copy();J=J*k;j=d['j'];w=d['w'];M=np.zeros((22,3,3));t=np.zeros((22,3))
    for b in range(22):
        A=np.eye(3)
        if b in CHILD and b not in(0,1,2,3,4,16,20) and not('zone' in d and b in(6,10)):
            a=J[CHILD[b]]-J[b];c=R[CHILD[b]]-R[b];s=np.clip(np.linalg.norm(c)/np.linalg.norm(a),.75,1.3);u=a/np.linalg.norm(a);A=between(a,c)@(np.eye(3)+(s-1)*np.outer(u,u))
        elif b in(1,2,3) and 'zone' not in d:
            s=np.clip((R[b+1,1]-R[b,1])/(J[b+1,1]-J[b,1]),.75,1.3);A=np.diag([1,s,1])
        elif b in(9,13):A=M[b-1]@np.linalg.inv(np.eye(3)) if 0 else between(J[b]-J[b-1],R[b]-R[b-1])
        M[b]=A;t[b]=R[b]-A@J[b]
    q=np.zeros_like(p);m=np.zeros_like(p);mo={x:np.zeros_like(p) for x in('m_blink','m_aa')}
    for i in range(4):
        B=M[j[:,i]];q+=w[:,i,None]*(np.einsum('nab,nb->na',B,p)+t[j[:,i]]);m+=w[:,i,None]*np.einsum('nab,nb->na',B,n)
        for x in mo:mo[x]+=w[:,i,None]*np.einsum('nab,nb->na',B,d[x]*k)
    # fingers hang: bend everything past the knuckles about them
    for wr,mid,side in((9,8,1),(13,12,-1)):
        h=np.where((j==wr)*w>.5)[0] if 0 else np.where(((j==wr)*w).sum(1)>.5)[0]
        o=R[wr];ax=R[wr]-R[mid];ax/=np.linalg.norm(ax);L=(q[h]-o)@ax;far=L.max()
        c=q[h]-o;lat=np.array([0,0,1.])-ax*ax[2];lat/=np.linalg.norm(lat);pal=np.cross(ax,lat);pal=pal if pal[0]*side<0 else -pal
        la=c@lat;pa=c@pal;S3=lambda x:(lambda q:q*q*(3-2*q))(np.clip(x,0,1));mid_=np.median(la[L>far*.6]);la0=la-mid_
        th=S3((la0-.026)/.022)*S3((far*.86-L)/.02)*S3((L-.01)/.03);v=m[h];vl,vp,vt=v@ax,v@pal,v@lat
        # the thumb lies along the hand, a little in front of the palm
        b0,b1=far*.2,.022;an=-.62*th;dl,da=L-b0,la0-b1;L2=b0+dl*np.cos(an)-da*np.sin(an);la1=b1+dl*np.sin(an)+da*np.cos(an);vl,vt=vl*np.cos(an)-vt*np.sin(an),vl*np.sin(an)+vt*np.cos(an);pa=pa-th*.004
        K=far*.5;tt=np.clip(L2-K,0,None);side_=np.clip((la0+.045)/.09,0,1);rad=(far-K)/(.62-.2*side_);a=tt*(1-th)/rad;Lb=np.where(th>.5,L2,L2)
        nl=L2-tt*(1-th)+np.sin(a)*(rad-pa);np_=rad-(rad-pa)*np.cos(a);la2=la1*(1-.16*np.clip(tt/(far*.25),0,1)*(1-th))+mid_
        q[h]=o+np.outer(nl,ax)+np.outer(la2,lat)+np.outer(np_,pal);m[h]=np.outer(vl*np.cos(a)-vp*np.sin(a),ax)+np.outer(vp*np.cos(a)+vl*np.sin(a),pal)+np.outer(vt,lat)
    if stoop: # an older back: the chest rounds and the head comes forward
        y=q[:,1];hh=R[4,1];arm=(w*((j>=6)&(j<=13))).sum(1);f=np.clip((y-R[1,1])/(hh-R[1,1]),0,1)**1.6*(1-arm*.4);q[:,2]+=f*stoop;q[:,1]-=f*stoop*.35
        b=np.exp(-((y-(R[3,1]+.02))/.11)**2)*(q[:,2]<R[3,2]);q[:,2]-=b*stoop*.5*(1-arm)
    m/=np.maximum(np.linalg.norm(m,axis=1,keepdims=True),1e-6);return dict(p=q,n=m,**mo),k
def sample(im,uv,r=2):
    a=np.asarray(im).astype(float);h,w=a.shape[:2];o=0
    for dx in(-r,0,r):
        for dy in(-r,0,r):o=o+a[np.clip((uv[:,1]*h).astype(int)+dy,0,h-1),np.clip((uv[:,0]*w).astype(int)+dx,0,w-1)]
    return o/9
def rb_uv(d): # the packed picture: body left, head right over the cut-out strip
    u=d['uv'];k=d['kind'];o=np.zeros_like(u);x=u[:,0]%1.0000001;y=1-u[:,1]%1.0000001;o[:]=np.column_stack([x*.5,y]);a=k==1;o[a]=np.column_stack([.5+x*.5,y*.75])[a];a=k==2;o[a]=np.column_stack([.5+x*.5,.75+y*.25])[a];return o
def zones_rb(d,uv,im,hairdark=True):
    k=d['kind'];j=d['j'];c=sample(im,uv);z=np.zeros(len(k),int);bone=j[:,0];bl=np.linalg.norm(d['m_blink'],axis=1)
    J=d['joints'];eye=d['eye']>.5;face=(k==1)&(d['p'][:,2]>J[5,2]+.05*J[0,1])&(np.abs(d['p'][:,0])<.05);eyc=d['p'][eye].mean(0)
    cheek=(k==1)&~eye&(np.abs(d['p'][:,1]-(eyc[1]-.035))<.012)&(np.abs(np.abs(d['p'][:,0])-.035)<.012)&(d['p'][:,2]>eyc[2]-.04);sk=np.median(c[cheek],0);ch=lambda q:q[:,:3]/np.maximum(q[:,:3].sum(1,keepdims=True),1)
    L=c[:,:3].sum(1);near=(np.abs(ch(c)-ch(sk[None])).sum(1)<.11)&(L>sk[:3].sum()*.38)&(L<sk[:3].sum()*1.45)
    hand=np.isin(bone,(9,13))&(k==0);z=np.where(np.isin(bone,(14,15,18,19)),2,np.where(np.isin(bone,(16,17,20,21)),3,1));z[(near&(k==0))|hand]=0
    z[k==1]=0;z[(k==1)&(L<sk[:3].sum()*.33)&(bl<.0004)&(d['p'][:,1]>eyc[1]+.02)]=4;z[(k==1)&(L<sk[:3].sum()*.3)&(d['p'][:,2]<eyc[2]-.07)]=4
    z[k==2]=np.where(np.linalg.norm(d['p'][k==2]-eyc*np.array([0,1,1])-np.column_stack([np.sign(d['p'][k==2][:,0])*abs(d['p'][eye][:,0]).mean(),0*L[k==2],0*L[k==2]]),axis=1)<.028,6,4);z[eye]=5;return z,sk
def uniform(name,pre,d): # an invented pupil: white and navy tracksuit, black hair, no marks
    B=ROOT+f'/src/rb/Assets/Avatars/Children/{name}/Textures/{pre}_';im={k:Image.open(B+k+'.tga').convert('RGB') for k in('body_color','head_color','body_normal','head_normal')}
    b=(np.asarray(im['body_color'].resize((1024,1024),Image.LANCZOS)).astype(float)/255)**2.2;L=b@[.3,.59,.11]
    Z=Image.new('L',(1024,1024),0);dr=ImageDraw.Draw(Z);bone=d['j'][:,0];u=d['uv'];bt=(d['kind'][d['tri']]==0).all(1)
    # cloth by island of the source picture
    sat=b.max(2)-b.min(2);red=(b[...,0]>b[...,2]*1.18)&(b[...,0]>b[...,1]*1.1)
    tt=d['tri'][bt];key=np.unique(np.round(u*4096).astype(int),axis=0,return_inverse=True)[1].ravel();P=np.arange(key.max()+1)
    def find(a):
        while P[a]!=a:P[a]=P[P[a]];a=P[a]
        return a
    for t in key[tt]:
        for e in t[1:]:
            a,e=find(t[0]),find(e)
            if a!=e:P[a]=e
    isl=np.array([find(a) for a in key[tt][:,0]])
    for g in np.unique(isl):
        T=tt[isl==g];c=np.bincount(bone[T].ravel(),minlength=22);q=dict(torso=c[[0,1,2,3,4,6,10]].sum(),arm=c[[7,8,11,12]].sum(),hand=c[[9,13]].sum(),leg=c[[14,15,18,19]].sum(),foot=c[[16,17,20,21]].sum());k=max(q,key=q.get)
        if k=='torso' and q['leg']>.5*q['torso'] and d['p'][T].reshape(-1,3)[:,1].max()<d['joints'][2,1]:k='leg'
        v=dict(torso=1,arm=4,hand=9,leg=2,foot=3)[k]
        for t in T:dr.polygon([tuple(p) for p in np.column_stack([u[t,0]%1.000001*1024,(1-u[t,1]%1.000001)*1024])],fill=v)
    z=np.asarray(Z);lab=z.copy()
    for _ in range(14):
        g=lab==0
        for s in((0,1),(0,-1),(1,0),(-1,0)):r=np.roll(lab,s,(0,1));m=(lab==0)&(r>0);lab[m]=r[m]
    fold=L/np.maximum(gaussian_filter(L,40),.01);fold=np.clip(fold,.5,1.35)
    if 'Male' in name.split('_')[0]:
        x0,y0,x1,y1=440,540,600,710;f=np.ones((y1-y0,x1-x0));fold[y0:y1,x0:x1]=1
    else:fold[440:590,440:560]=1;fold[700:760,560:630]=1
    fold=.35+.65*fold;out=b.copy();skin=(lab==9)
    white,navy,line=lin('#e9ebea'),lin('#2b3a5e'),lin('#31508c')
    def put(m,c):out[m]=(c*fold[...,None])[m]
    put(lab==1,white);put(lab==2,navy);put(lab==4,navy);put((lab==4)&(np.abs(np.arange(1024)[None]%1024-0)<0),line)
    sh=lab==3;out[sh]=np.clip((L[...,None]*np.ones(3)*1.0),.02,.8)[sh];out[skin]=b[skin]*np.array([.93,.93,.9])
    h=(np.asarray(im['head_color'].resize((1024,1024),Image.LANCZOS)).astype(float)/255)**2.2;L=h@[.3,.59,.11];yy,xx=np.mgrid[0:1024,0:1024]/1024.
    if name[0]=='F':
        # fair hair to black, leaving the face, ears and neck
        hue=(h[...,0]-h[...,2])/np.maximum(h.max(2),.01);f=np.zeros((1024,1024));P=Image.new('L',(1024,1024),0);q=ImageDraw.Draw(P);S=1024/600
        q.polygon([(x*S,y*S) for x,y in[(0,0),(290,0),(290,55),(262,100),(222,180),(205,240),(165,175),(125,190),(120,245),(60,240),(0,260)]],fill=255);q.polygon([(x*S,y*S) for x,y in[(310,55),(310,0),(600,0),(600,260),(540,240),(480,245),(475,190),(440,170),(398,235),(385,180),(345,110)]],fill=255);q.polygon([(x*S,y*S) for x,y in[(330,472),(379,436),(459,397),(539,370),(600,346),(600,540),(540,600),(330,560)]],fill=255);q.polygon([(x*S,y*S) for x,y in[(285,50),(315,50),(350,112),(262,104)]],fill=255)
        f=gaussian_filter(np.asarray(P).astype(float)/255,5);dark=(L/np.maximum(gaussian_filter(L,25),.02))[...,None]*lin('#241d19');h=h*(1-f[...,None])+dark*f[...,None]
    # brown eyes
    ey=(xx>.2)&(xx<.34)&(yy>.84);r=np.hypot(xx-.2625 if 1 else 0,yy-.932);g=ey&(h[...,1]>h[...,0]*.95)&(L<.3)|ey&(r<.026)&(L<.35);e=gaussian_filter(g.astype(float),1.2)[...,None];h=h*(1-e)+L[...,None]*lin('#8a5a3a')*2.0*e
    f2=(yy<.75)[...,None];h=np.where(f2,h*np.array([.95,.95,.9])*(1.14 if name[0]=='F' else 1),h)
    A=Image.new('RGBA',(2048,1024));to=lambda a:Image.fromarray((np.clip(a,0,1)**(1/2.2)*255).astype('uint8'));A.paste(to(out),(0,0));A.paste(to(h).resize((1024,768),Image.LANCZOS),(1024,0));A.putalpha(255)
    N=Image.new('RGB',(2048,1024),(128,128,255));N.paste(im['body_normal'].resize((1024,1024),Image.LANCZOS),(0,0));N.paste(im['head_normal'].resize((1024,768),Image.LANCZOS),(1024,0));return A,N
def tidy(d,im,id):
    # no skin under the trouser leg, no loose black button squares
    p,z,t=d['p'],d['zone'],d['tri'];bone=d['j'][:,0];keep=np.ones(len(t),bool)
    for s in(1,-1):
        low=(z==2)&(p[:,0]*s>0);hem=np.percentile(p[low,1],1.5);skinleg=(z==0)&np.isin(bone,(14,15,16,18,19,20))&(p[:,0]*s>0)&(p[:,1]>hem+.012);keep&=~skinleg[t].all(1)
        sock=(z==3)&(p[:,0]*s>0)&(p[:,1]>hem+.02);keep&=~sock[t].all(1)
    if id=='grandpa_he':
        l=sample(im,d['uv'],1)[:,:3].sum(1);keep&=~((z==1)&(l<60))[t].any(1)
    ey=p[d['eye']>.5];top=(ey[:,1].min()+ey[:,1].max())/2;keep&=~((z==6)&(p[:,1]<top-.003))[t].any(1);d['tri']=t[keep];return d
def emit(id,sex,d,uv,z,im,nm,meta,stoop=0,near=None):
    g,k=warp(d,sex,stoop);bl,aa=g['m_blink'],g['m_aa'];lb=np.linalg.norm(bl,axis=1);la=np.linalg.norm(aa,axis=1)
    lid=(lb>la)&(lb>.0004);z=z.copy();z[lid&(z==0)]=9;fx=np.where(lid[:,None]|(z==6)[:,None],bl,aa)*(1-(z==5))[:,None];fx[(z==4)|(z==7)]=0
    e=z==5;c=[g['p'][e&(g['p'][:,0]*s>0)].mean(0) if (e&(g['p'][:,0]*s>0)).any() else np.zeros(3) for s in(1,-1)];
    r=[g['p'][e&(g['p'][:,0]*s>0)] for s in(1,-1)];c=[(q.min(0)+q.max(0))/2 for q in r]
    for q in c:q[2]=max(q[2],0)
    for i,q in enumerate(c):q[2]=r[i][:,2].max()-.0125
    n=np.nan_to_num(g['n']);n[np.linalg.norm(n,axis=1)<.1]=[0,1,0]
    c0=sample(im,uv);lum=lambda q:((q[:,:3]/255)**2.2@[.3,.59,.11]);ml=[float(np.median(lum(c0[z==i]))) if (z==i).any() else .2 for i in(1,2)]
    info=dict(id=id,sex=sex,height=round(float(g['p'][:,1].max()),3),eyes=[np.round(q,4).tolist() for q in c],cloth=[round(v,4) for v in ml],**meta)
    bind=d['joints'][0,1]/REF[sex][0,1];info['native']=round(float(d['p'][:,1].max()),3)
    np.savez(f'{OUT}/{id}_g.npz',**g,uv=uv,zone=z,j=d['j'],w=d['w'],tri=d['tri'])
    a=[g['p'].astype('f4'),n.astype('f4'),uv.astype('f4'),d['j'].astype('u1'),np.round(d['w']*255).astype('u1'),fx.astype('f4'),z.astype('u1'),d['tri'].astype('u4')];info['nv'],info['nt']=len(uv),len(d['tri'])
    open(f'{OUT}/{id}.raw','wb').write(b''.join(x.tobytes() for x in a));json.dump(info,open(f'{OUT}/{id}.json','w'))
    if near is not None:
        im.save(f'{OUT}/{id}_near.webp',quality=82,alpha_quality=80,method=5);nm.resize((im.width//2,im.height//2),Image.LANCZOS).save(f'{OUT}/{id}_near_n.jpg',quality=80)
        k=2 if im.width==im.height else 2;im.resize((im.width//k,im.height//k),Image.LANCZOS).save(f'{OUT}/{id}.webp',quality=78,alpha_quality=75,method=5);nm.resize((im.width//4,im.height//4),Image.LANCZOS).save(f'{OUT}/{id}_n.jpg',quality=76)
    print(id,'k',round(k,3),'h',info['height'],info['native'],'cloth',ml,{int(x):int((z==x).sum()) for x in np.unique(z)},'eyes',info['eyes'],[os.path.getsize(f'{OUT}/{id}{x}') for x in('_near.webp','_near_n.jpg','.webp','_n.jpg') if near is not None],flush=True)
MH={'granny_bao':('f',74,1.53,.035),'granny_yun':('f',70,1.55,.03),'grandpa_he':('m',74,1.63,.035),'grandpa_lin':('m',68,1.66,.02),'auntie_mei':('f',50,1.57,0),'uncle_qiang':('m',50,1.69,0),'young_lan':('f',25,1.61,0),'young_jun':('m',24,1.74,0)}
RB={'Female_Adult_03':('f',28,1.62),'Female_Adult_05':('f',34,1.63),'Sports_Female_02':('f',30,1.6),'Male_Adult_09':('m',30,1.72),'Business_Male_06':('m',38,1.72)}
KID={'Female_Child_01':('f',10,1.39,'cf001'),'Male_Child_01':('m',10,1.4,'cm001')}
if __name__=='__main__':
    want=sys.argv[1:]
    for n,(s,age,h,st) in MH.items():
        if want and n not in want:continue
        d=dict(np.load(f'{ROOT}/mesh/{n}.npz'));im=Image.open(f'{ROOT}/atlas/{n}.png');nm=Image.open(f'{ROOT}/atlas/{n}_n.png');tidy(d,im,n);emit(n,s,d,d['uv'],d['zone'],im,nm,dict(age=age,stature=h,dye=1),st,near=1)
    for n,(s,age,h) in RB.items():
        if want and n not in want:continue
        d=dict(np.load(f'{ROOT}/mesh/{n}.npz'));uv=rb_uv(d);f=n.lower();im=Image.open(WT+f+'.webp').convert('RGBA');z,_=zones_rb(d,uv,im);emit(f,s,d,uv,z,im,None,dict(age=age,stature=h,dye=0))
    for n,(s,age,h,pre) in KID.items():
        if want and n not in want:continue
        d=dict(np.load(f'{ROOT}/mesh/{n}.npz'));uv=rb_uv(d);im,nm=uniform(n,pre,d);z,_=zones_rb(d,uv,im);emit('pupil_'+s,s,d,uv,z,im,nm,dict(age=age,stature=h,dye=0,pupil=1),near=1)
