"""Turn raw OpenStreetMap + elevation tiles into data/world.json.
usage: prep.py osm.json dem_dir out.json"""
import json,math,sys,random,collections
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import polygonize,unary_union
from shapely.strtree import STRtree
osm,dem,out=sys.argv[1:4]
import layout as LY,places as PL
from shapely.affinity import translate
random.seed(7)
LA0,LO0=22.9652,113.3230
KY=110750.;KX=111320*math.cos(math.radians(LA0))
W,E_,N,S_=-2350,2350,-1900,1860   # x min,max ; z min(north),max(south)
BB=box(W,N,E_,S_)
def xy(p):return((p['lon']-LO0)*KX,-(p['lat']-LA0)*KY)
els=json.load(open(osm))['elements']
seen=set();ways=[]
for e in els:
    k=(e['type'],e['id'])
    if k in seen:continue
    seen.add(k);ways.append(e)
def polys(e):
    try:
        if e['type']=='way':
            g=[xy(p) for p in e.get('geometry',[]) if p]
            if len(g)<4 or g[0]!=g[-1]:return[]
            p=Polygon(g).buffer(0)
        elif e['type']=='relation':
            o=[];i=[]
            for m in e.get('members',[]):
                g=[xy(p) for p in m.get('geometry',[]) if p]
                if len(g)>1:(i if m.get('role')=='inner' else o).append(LineString(g))
            if not o:return[]
            p=unary_union(list(polygonize(unary_union(o))))
            if i:p=p.difference(unary_union(list(polygonize(unary_union(i)))))
        else:return[]
        return[q for q in(getattr(p,'geoms',None) or[p]) if q.geom_type=='Polygon' and q.area>4]
    except Exception as x:print('skip',e['id'],x);return[]
# ---------- terrain
G=12;nx=int((E_-W)/G)+1;nz=int((S_-N)/G)+1
Z=14;n=2**Z;tx0,ty0=13347,7116
mos=np.zeros((4*256,5*256))
for i in range(5):
    for j in range(4):
        a=np.asarray(Image.open(f'{dem}/{tx0+i}-{ty0+j}.png').convert('RGB')).astype(float)
        mos[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
def blur(a,s):
    r=int(s*3);k=np.exp(-np.arange(-r,r+1)**2/(2*s*s));k/=k.sum()
    p=np.pad(a,r,mode='edge')
    p=np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),0,p)
    return np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),1,p)
mos=blur(mos,4.5)
H=np.zeros((nz,nx))
for j in range(nz):
    la=LA0-(N+j*G)/KY;ty=(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n;py=(ty-ty0)*256-.5
    for i in range(nx):
        lo=LO0+(W+i*G)/KX;px=((lo+180)/360*n-tx0)*256-.5
        a,b=int(px),int(py);u,v=px-a,py-b
        H[j,i]=(mos[b,a]*(1-u)+mos[b,a+1]*u)*(1-v)+(mos[b+1,a]*(1-u)+mos[b+1,a+1]*u)*v
H=np.maximum(H,1)
def hat(x,z):
    fx=min(max((x-W)/G,0),nx-1.001);fz=min(max((z-N)/G,0),nz-1.001);i,j=int(fx),int(fz);u,v=fx-i,fz-j
    return(H[j,i]*(1-u)+H[j,i+1]*u)*(1-v)+(H[j+1,i]*(1-u)+H[j+1,i+1]*u)*v
water=[]
for e in ways:
    t=e.get('tags',{})
    if t.get('natural')=='water':
        for p in polys(e):
            p=p.intersection(BB)
            for q in(getattr(p,'geoms',None) or[p]):
                if q.geom_type=='Polygon' and q.area>60:water.append((q.simplify(.7),t.get('name','')))
water=[(q,nm) for q,nm in water if q.intersection(PL.LAKE).area<2000]+[(PL.LAKE,'祈福湖')]
WU=unary_union([w[0] for w in water])
wl=[]
for q,nm in water:
    c=[hat(*p) for p in q.exterior.coords];wl.append(float(np.percentile(c,25))-.3)
tr=STRtree([w[0] for w in water])
near=set()
for w in water:
    a,b,c,d=w[0].bounds
    near|={(j,i) for j in range(max(0,int((b-14-N)/G)),min(nz,int((d+14-N)/G)+2)) for i in range(max(0,int((a-14-W)/G)),min(nx,int((c+14-W)/G)+2))}
for j,i in sorted(near):
        p=Point(W+i*G,N+j*G)
        for k in tr.query(p.buffer(14)):
            d=water[k][0].distance(p)
            if d==0:H[j,i]=wl[k]-3.5
            elif d<3:H[j,i]=wl[k]+.15
            elif d<13:H[j,i]=max(H[j,i] if H[j,i]<wl[k]+3 else H[j,i],wl[k]+.7)
def level(b,m=18):
    a,c,d,e=b.bounds;V=[(j,i) for j in range(max(0,int((c-m-N)/G)),min(nz,int((e+m-N)/G)+2)) for i in range(max(0,int((a-m-W)/G)),min(nx,int((d+m-W)/G)+2)) if b.distance(Point(W+i*G,N+j*G))<m]
    if V:
        h=float(np.median([H[k] for k in V]))
        for k in V:H[k]=h
for s in LY.SITES:
    a,c,d,e=s;st_=int((a-W)/G),int((d-W)/G)+1,int((c-N)/G),int((e-N)/G)+1
    sub=H[st_[2]:st_[3]+1,st_[0]:st_[1]+1];y=np.arange(sub.shape[0]);A=np.stack([np.repeat(y,sub.shape[1]),np.ones(sub.size)],1);k_,m_=np.linalg.lstsq(A,sub.ravel(),rcond=None)[0]
    sub[:]=(y*k_+m_)[:,None]     # keep only a steady north-south fall
for k,*q in LY.SPORT:level(box(*q))
for q in LY.POOL+LY.LEVEL:level(box(*q))
# ---------- roads
WID=dict(motorway=12,motorway_link=6,trunk=12,trunk_link=6,primary=13,primary_link=6,secondary=11,secondary_link=6,tertiary=9,tertiary_link=6,residential=6.5,unclassified=6.5,service=4.6,cycleway=2.6,footway=2,path=1.5,steps=2.2,track=3)
SW={'primary','secondary','tertiary','residential','unclassified'}
CL=['motorway','trunk','primary','secondary','tertiary','residential','unclassified','service','cycleway','footway','path','steps','track']
estate=None;zones=[]
for e in ways:
    t=e.get('tags',{});nm=t.get('name','')
    if e['type']=='relation' and e['id']==9170020 and polys(e):estate=unary_union(polys(e))
    elif t.get('landuse')=='residential' and nm:
        for p in polys(e)[:1]:zones.append((nm,p))
if estate is None:
    estate=unary_union([p for n_,p in zones if '祈福' in n_]).convex_hull;print('estate from zones')
roads=[]
for e in ways:
    t=e.get('tags',{});h=t.get('highway')
    if e['type']!='way' or h not in WID or t.get('tunnel') in('yes','building_passage') or t.get('area')=='yes':continue
    if 'geometry' not in e:continue
    l=LineString([PL.warp(*xy(p)) for p in e['geometry']]).intersection(BB)
    for s in(getattr(l,'geoms',None) or[l]):
        if s.geom_type!='LineString' or s.length<3:continue
        w=WID[h]
        try:
            if 'lanes' in t:w=max(w if h=='residential' else 5,min(18,3.3*int(t['lanes'])+.6))
        except:pass
        roads.append(dict(l=s.simplify(.25),c=CL.index(h.replace('_link','')),w=w,n=t.get('name',''),o=t.get('oneway')=='yes',s=h in SW,lk='_link' in h,br=t.get('bridge') not in(None,'no')))
for r in roads:r['w']=PL.width(r,estate.intersects(r['l']))
# ease the ground under the streets so that no crease of it comes up through the paving
fix_=unary_union([box(*q) for q in LY.SITES]+[box(*q[1:]).buffer(8) for q in LY.SPORT]+[box(*q).buffer(8) for q in LY.POOL+LY.LEVEL]+[w[0].buffer(14) for w in water]);from shapely.prepared import prep;fix_=prep(fix_);RN=set()
for r in roads:
    if r['c']>7 or r['br']:continue
    for t in np.arange(0,r['l'].length+6,6):
        p=r['l'].interpolate(float(t));i0,j0=(p.x-W)/G,(p.y-N)/G;R_=(r['w']/2+12)/G
        for j in range(math.ceil(j0-R_),int(j0+R_)+1):
            for i in range(math.ceil(i0-R_),int(i0+R_)+1):
                if 1<=i<nx-1 and 1<=j<nz-1:RN.add((j,i))
RN=[k for k in RN if not fix_.contains(Point(W+k[1]*G,N+k[0]*G))];ja=np.array([k[0] for k in RN]);ia=np.array([k[1] for k in RN])
for _ in range(5):
    b=(H[ja-1,ia]+H[ja+1,ia]+H[ja,ia-1]+H[ja,ia+1])/4;H[ja,ia]=H[ja,ia]*.4+b*.6
# a street that meets water without being a bridge runs over it on a low causeway: the ground grid is
# too coarse for that, so each one is written out as a strip with its own height every 3 m
CAUSE=[]
for r in roads:
    if r['c']>7 or r['br']:continue
    for k,(wp,nm_) in enumerate(water):
        if r['l'].buffer(r['w']/2).intersection(wp).area<3:continue
        if r['l'].length<90 and nm_=='祈福湖':r['w'],r['c'],r['s']=6.0,7,0
        l=r['l'];D_=[l.project(Point(*c)) for g in getattr(l.intersection(wp.buffer(16)),'geoms',[l.intersection(wp.buffer(16))]) for c in g.coords]
        a,b=min(D_),max(D_);n=max(4,round((b-a)/3));V=[];hw=r['w']/2+(2.2 if r['s'] else .5)
        for i in range(n+1):
            t=a+(b-a)*i/n;q=l.interpolate(t);u=l.interpolate(min(t+.5,l.length));v=l.interpolate(max(t-.5,0));L=math.hypot(u.x-v.x,u.y-v.y) or 1;dx,dz=(u.x-v.x)/L,(u.y-v.y)/L
            V.append([q.x,q.y,max(hat(q.x-dz*o,q.y+dx*o) for o in(-hw,-hw/2,0,hw/2,hw))])
        y0,y1=hat(*V[0][:2]),hat(*V[-1][:2]);Y=[max(y0+(y1-y0)*i/n,V[i][2]+.12,wl[k]+1) for i in range(n+1)];Y[0],Y[-1]=y0,y1
        for _ in range(6):Y=[Y[0]]+[max(V[i][2]+.12,(Y[i-1]+2*Y[i]+Y[i+1])/4) for i in range(1,n)]+[Y[-1]]
        CAUSE.append([round(hw,2),[[round(p[0],2),round(p[1],2),round(y,2)] for p,y in zip(V,Y)]]);print('causeway',nm_,round(b-a),[round(y,1) for y in Y][::3])
# ---------- buildings
bs=[]
for e in ways:
    t=e.get('tags',{})
    if 'building' in t:
        for p in polys(e):
            if p.area>14 and BB.contains(p.centroid):
                lv=None
                try:lv=float(t['building:levels'])
                except:pass
                q=p.simplify(.35)
                if q.geom_type=='Polygon':bs.append(dict(p=q,k=t['building'],l=lv,n=t.get('name','')))
zt=STRtree([z[1] for z in zones])
for b in bs:
    c=b['p'].centroid;b['z']=next((zones[k][0] for k in zt.query(c) if zones[k][1].contains(c)),'');b['e']=estate.contains(c)
for b in bs:
    if b['z'] in LY.MOVE:b['p']=translate(b['p'],0,LY.MOVE[b['z']])
    if b['z'] in LY.FLAT:b['g']=2
bs=[b for b in bs if not PL.GONE.contains(b['p'].centroid)]
for x,z,dx,dz,st,lv in LY.FIX:
    c=min((b for b in bs if b['p'].distance(Point(x,z))<6),key=lambda b:b['p'].distance(Point(x,z)),default=None)
    if c is None:print('FIX not found',x,z);continue
    c.update(p=translate(c['p'],dx,dz),fix=st,l=lv)
    if st==7:c['g']=1 if (x,z) in LY.REDROOF else 2
stat=collections.defaultdict(list)
for b in bs:
    if b['l']:stat[b['z']].append(b['l'])
cnt=collections.Counter(b['z'] for b in bs)
for z,c in cnt.most_common(45):print(z or '-',c,'known',len(stat[z]),'med',np.median(stat[z]) if stat[z] else None,'maxarea',int(max(b['p'].area for b in bs if b['z']==z)),'medarea',int(np.median([b['p'].area for b in bs if b['z']==z])))
for b in bs:
    if not b['l']:
        k=b['k'];s=stat[b['z']] if b['z'] else []
        if k=='house':b['l']=3
        elif k in('industrial','retail','service','train_station'):b['l']=2
        elif len(s)>2:b['l']=float(np.median(s))
        elif k=='hospital':b['l']=8
        elif k=='school':b['l']=5
        elif b['e'] and k=='apartments':b['l']=6
        elif b['p'].area<260:b['l']=random.choice([3,4,4,5])
        else:b['l']=random.choice([4,5,6])
    a=b['p'].area;k=b['k']
    if a>5000 and 'fix' not in b:b['l']=min(b['l'],4)
    if b['e'] and k=='apartments' and any('D区' in n and g.contains(b['p'].centroid) for n,g in zones):b['l']=4   # four floors in photographs
    # floors from the sales records of each zone; the two sizes of tower in 迎风阁 are told apart by their footprint
    if b['e'] and k not in('retail','commercial','school'):
        for n,g in zones:
            f=31 if '倚云居' in n else (31 if a>800 else 18) if '迎风阁' in n else 17 if '天湖居' in n else 30 if '倚湖湾' in n else 0
            if f and a>400 and g.contains(b['p'].centroid):b['l']=f
            if n.endswith(('青怡居','康怡居')) and g.contains(b['p'].centroid):b['l']=5 if '青怡' in n else 6;b['flat']=1
    b['st']=(4 if k in('industrial','service') else 3 if k in('retail','commercial','train_station') else 2 if b['l']>=10 else 5 if k in('school','hospital','office','hotel','kindergarten') else 0 if(b['l']<=4 and(b['e'] or k=='house')) else 1 if b['e'] else 6)
    if 'fix' in b:b['st']=b['fix']
print('styles',collections.Counter(b['st'] for b in bs),'estate',sum(b['e'] for b in bs),estate.area/1e6)
# terrace streets are as wide as the houses beside them allow, up to 7 m
BT=STRtree([b['p'] for b in bs])
for r in roads:
    if r['c']==7 and estate.intersects(r['l']) and not r['br'] and r['l'].length>40:
        d=min([bs[k]['p'].distance(r['l']) for k in BT.query(r['l'].buffer(8))],default=9);r['w']=max(r['w'],min(5.5,2*(d-2.4)))
# ---------- estate districts whose houses nobody has mapped yet: villas along their real streets
BT=STRtree([b['p'] for b in bs]);RT=STRtree([r['l'] for r in roads]);WT=STRtree([w[0] for w in water]);made=[]
def bad_(q):
    if any(roads[k]['l'].distance(q)<roads[k]['w']/2+(1 if roads[k]['c']>7 else 1.6) for k in RT.query(q.buffer(12))):return True
    if any(water[k][0].intersects(q) for k in WT.query(q)):return True
    return any(bs[k]['p'].intersects(q.buffer(-.4)) for k in BT.query(q))
yards=[]
for p,l,g,nm,y_ in LY.rows(zones,roads,bad_):
    a_,b_,f_,sd_=y_;q=box(a_,min(f_,f_+sd_*2.5),b_,max(f_,f_+sd_*2.5))
    if random.random()<.97 and not any(roads[k]['l'].distance(q)<roads[k]['w']/2+(2.2 if roads[k]['s'] else .7) for k in RT.query(q.buffer(12))):yards.append(y_)
    made.append(dict(p=p,k='house',l=l,n='',z=nm,e=True,g=g,st=0))
print('terraces',collections.Counter(m['z'] for m in made))
for p,l,g,nm,st in LY.extra(bad_):made.append(dict(p=p,k='house',l=l,n=nm,z='',e=True,g=g,st=st))
for p,l,g,nm in PL.CAMPUS+PL.ESTATE:made.append(dict(p=p,k='school',l=l,n=nm,z='',e=True,g=g,st=7))
print('made',len(made),'yards',len(yards));bs+=made
# ---------- masks 1 px = 1 m
def mask(shapes):
    m=Image.new('L',(E_-W,S_-N));d=ImageDraw.Draw(m)
    for p in shapes:
        for q in(getattr(p,'geoms',None) or[p]):
            if q.is_empty or q.geom_type!='Polygon':continue
            d.polygon([(x-W,z-N) for x,z in q.exterior.coords],fill=255)
            for h in q.interiors:d.polygon([(x-W,z-N) for x,z in h.coords],fill=0)
    return np.asarray(m)>0
road=mask([r['l'].buffer(r['w']/2+.7) for r in roads])
bld=mask([b['p'].buffer(1.6) for b in bs]);wat=mask([w[0].buffer(1.5) for w in water])
own=mask([box(a_,min(f_,f_+sd_*1.5),b_,max(f_,f_+sd_*1.5)) for a_,b_,f_,sd_ in yards]+[box(*q) for q in LY.CLEAR]+[Point(x,z).buffer(r) for x,z,r in LY.ROUND]+[box(*q[1:]).buffer(2) for q in LY.SPORT]+[box(*q).buffer(3) for q in LY.POOL]+[box(*q).buffer(.6) for q in LY.VPOOL]+PL.OPEN+PL.S_OPEN+[box(-151,-505,-134.6,34),box(-168,-536,-118,-522),box(243,-180,287,-134),Point(307,-154).buffer(22),box(-400,-790,-350,-740),box(-265,-775,-215,-742),box(690,-836,748,-790),Point(*PL.RC).buffer(38),Point(-143,-607).buffer(22)])
pitch=mask([p for e in ways if e.get('tags',{}).get('leisure') in('pitch','track','swimming_pool','stadium') for p in polys(e)])
bad=road|bld|wat|pitch|own
used=np.zeros_like(bad)
def free(x,z,m=bad):
    i,j=int(x-W),int(z-N)
    return 0<=i<m.shape[1] and 0<=j<m.shape[0] and not m[j,i]
items=[]   # x,z,kind,scale|angle   0 broadleaf 1 palm 2 shrub 3 lamp 4 parked car
def tree(x,z,k,s,gap=3):
    if not free(x,z) or not free(x,z,used):return
    i,j=int(x-W),int(z-N);used[max(0,j-gap):j+gap+1,max(0,i-gap):i+gap+1]=True
    items.append((x,z,k,s))
for x_ in range(-684,-514,8):tree(x_,98.6,1,1.15,2)   # the palm row along the channel of 海晴居
def walk(l,step,off,jit=0):
    d=step*.5
    while d<l.length:
        a=l.interpolate(d);b=l.interpolate(min(l.length,d+.5));a0=l.interpolate(max(0,d-.5))
        dx,dz=b.x-a0.x,b.y-a0.y;L=math.hypot(dx,dz) or 1;dx/=L;dz/=L
        yield a.x-dz*off,a.y+dx*off,math.atan2(dx,dz),d
        d+=step+random.uniform(-jit,jit)
def crossing(p,r,a):
    # true where another street meets or crosses at an angle close to p
    for k in RT.query(p.buffer(14)):
        o=roads[k]
        if o is r or o['c']>7:continue
        d=o['l'].distance(p)
        if d>o['w']/2+5:continue
        t=o['l'].project(p);u=o['l'].interpolate(max(0,t-1));v=o['l'].interpolate(min(o['l'].length,t+1));dx,dz=v.x-u.x,v.y-u.y;L=math.hypot(dx,dz) or 1
        if abs(dx/L*math.cos(a)-dz/L*math.sin(a))>.3:return True
    return False
nodes=collections.Counter()
for r in roads:
    for p in r['l'].coords:nodes[(round(p[0]),round(p[1]))]+=1
J=[Point(p) for p,c in nodes.items() if c>1];jt=STRtree(J)
ends=[Point(r['l'].coords[k]) for r in roads if r['c']<9 for k in(0,-1)]
et=STRtree(ends)
def carspot(x,z,a,m):
    s,c=math.sin(a),math.cos(a);P=[(x+s*u+c*v,z+c*u-s*v) for u in(-2.5,-1.2,0,1.2,2.5) for v in(-1.05,0,1.05)]
    if not all(free(*p,m) and free(*p,cars) for p in P):return False
    for p in P:cars[int(p[1]-N),int(p[0]-W)]=True;bad[int(p[1]-N),int(p[0]-W)]=True
    items.append((x,z,4,a));return True
bays=[];cars=np.zeros_like(bad);solid_=bld|wat|pitch|own
# nose-in cars in front of the terraces, along one side of each street, parallel where there is no room
for r in roads:
    if r['c']!=7 or r['w']<5.2 or not estate.intersects(r['l']) or r['br']:continue
    sd=random.choice((1,-1));w=r['w']/2;t=0
    for x,z,a,d in walk(r['l'],2.75,sd*(w+.25),.1):
        t=t-1 if t else (0 if random.random()<.8 else random.randint(1,5))
        p=Point(x,z)
        if t or len(jt.query(p.buffer(9))) and jt.geometries[jt.nearest(p)].distance(p)<9 or et.geometries[et.nearest(p)].distance(p)<9 or crossing(p,r,a):continue
        if carspot(x,z,a-sd*1.05+(math.pi if random.random()<.25 else 0),solid_):bays.append((x,z,a-sd*1.05))
        else:
            k=sd*1.35;carspot(x+math.cos(a)*k,z-math.sin(a)*k,a,solid_)
# the avenue: two rows of palms with cars nosed in on both sides, and a line along the west kerb
for z in [*np.arange(-503,30,2.9),*np.arange(150,842,2.9)]:
    for x,a,q in((-147.6,1.15,.8),(-137.2,-1.15,.8),(-163.2,-1.2,.55)) if z<30 else ((-144.9,1.15,.8),(-134.9,-1.15,.8),(-159.4,-1.2,.5)):
        if not(-483<z<-477 or -330<z<-324 or -110<z<-104 or 2<z<8 or z>140 and (z-165)%98<7) and random.random()<q:
            if free(x,z,bld):items.append((x,float(z),4,a+random.uniform(-.05,.05)));bad[int(z-N)-2:int(z-N)+3,int(x-W)-2:int(x-W)+3]=True
for r in roads:
    if r['c'] in(0,1) or r['c']>8 or r['br']:continue
    ine=estate.intersects(r['l']);w=r['w']/2;palm=('祈福大道' in r['n'] or '湖' in r['n'])
    nice=ine or r['s']
    if r['s'] or(ine and r['c']==7):
        for sd in(1,-1):
            for x,z,a,d in walk(r['l'],6.6 if ine else 11,sd*(w+(2.5 if r['s'] else .95)),1.6):tree(x,z,1 if palm else 0,random.uniform(.75,1.2))
            if ine:
                for x,z,a,d in walk(r['l'],2.1,sd*(w+(3.6 if r['s'] else 1.5)),.3):
                    if free(x,z) and random.random()<.8:items.append((x,z,2,random.uniform(.7,1.2)))
    if r['s']:
        for q,(x,z,a,d) in enumerate(walk(r['l'],32,(w+.5))):
            sd=1 if q%2 else -1
            if sd<0:x,z=x+math.cos(a)*(2*w+1),z-math.sin(a)*(2*w+1)
            if free(x,z,bld|wat):items.append((x,z,3,a+(math.pi if sd<0 else 0)))
    if r['c'] in(5,6) and '祈福大道' not in r['n'] and not r['lk'] and r['l'].length>25:
        sd=random.choice((1,-1))
        for x,z,a,d in walk(r['l'],6.2,sd*(w-1.05)):
            p=Point(x,z)
            if random.random()<(.42 if ine else .25) and len(jt.query(p.buffer(9)))==0 and len(et.query(p.buffer(9)))==0 and free(x,z,bld) and not crossing(p,r,a):carspot(x,z,a+(0 if sd>0 else math.pi),solid_)
for z in np.arange(-508,860,7.5):
    for x in((-144.4,-140.6) if z<30 else (-142,-138)):
        if (z<30 or z>146) and free(x,float(z),road|bld|wat):items.append((x,float(z),1,random.uniform(.9,1.15)))
def scatter(p,per,ks,smin=.8,smax=1.4,cap=9999):
    a,b,c,d=p.bounds
    for _ in range(min(cap,int(p.area/per))):
        for _t in range(6):
            x,z=random.uniform(a,c),random.uniform(b,d)
            if p.contains(Point(x,z)):tree(x,z,random.choice(ks),random.uniform(smin,smax),2);break
# Dry land is outside the main ring and inside the island ring. Shapely
# may return a new object on each access to .exterior, so carry the signs.
for ring_,off,hedge in((PL.LAKE.exterior,2.4,.9),(PL.LAKE.interiors[0],-2,-.9)):
    l=Polygon(ring_).buffer(off).exterior
    for x,z,a,d in walk(l,4.6,0,1):
        if not PL.BEACH.buffer(4).contains(Point(x,z)):tree(x,z,0,random.uniform(.75,1.25),2)
    l=Polygon(ring_).buffer(hedge).exterior
    for x,z,a,d in walk(l,1.7,0,.5):
        p=Point(x,z)
        if random.random()<.75 and not PL.BEACH.buffer(4).contains(p) and not any(o.contains(p) for o in PL.OPEN):items.append((x,z,2,random.uniform(.8,1.5)))
areas=[(k,p,'') for k,p in PL.YARD]
for p,per,a_,b_ in PL.S_WOODS+PL.WOODS:scatter(p,per,[0],a_,b_,20000)
for e in ways:
    t=e.get('tags',{})
    k=None
    if t.get('natural')=='tree_row' and 'geometry' in e and e['type']=='way':
        for x,z,a,d in walk(LineString([xy(p) for p in e['geometry']]),7,0,1):tree(x,z,0,random.uniform(.8,1.2))
        continue
    if t.get('natural') in('wood','scrub') or t.get('landuse') in('forest','orchard'):k=0
    elif t.get('landuse') in('grass','meadow','farmland','village_green') or t.get('leisure') in('park','garden','golf_course'):k=1
    elif t.get('leisure') in('pitch','stadium'):k=2
    elif t.get('leisure')=='track':k=3
    elif t.get('leisure')=='swimming_pool':k=4
    elif t.get('landuse') in('industrial','commercial','retail','construction') :k=5
    elif t.get('amenity')=='parking':k=5
    if k is None:continue
    for p in polys(e):
        p=p.intersection(BB)
        for q in(getattr(p,'geoms',None) or[p]):
            if q.geom_type!='Polygon':continue
            areas.append((k,q.simplify(.6),t.get('sport','')))
            if k==0:scatter(q,75,[0],1,1.6)
            if k==1:scatter(q,260,[0,0,1])
# car parks and street trees among the workshops by the metro
for r in roads:
    m=r['l'].interpolate(.5,normalized=True)
    if r['c']<=8 and 1180<m.x<1330 and -790<m.y<-560:
        for sd in(-1,1):
            for x,z,a,d in walk(r['l'],8.5,sd*(r['w']/2+1.8),.8):tree(x,z,0,random.uniform(.75,1.1))
ca,sa=math.cos(math.radians(27)),math.sin(math.radians(27));yd=PL.YARD[1][1].buffer(-3)
for j in range(-26,27):
    if j%3==0:continue
    for i in range(-60,61):
        if (i//9+j//3)%3==0:continue
        u,v=i*2.7,j*5.6;x,z=1240+u*ca-v*sa,-650+u*sa+v*ca
        if random.random()<.62 and yd.contains(Point(x,z)) and all(free(x+p*ca-q*sa,z+p*sa+q*ca) for p in(-1.2,1.2) for q in(-2.6,2.6)):items.append((x,z,4,math.pi-math.radians(27)+(math.pi if random.random()<.3 else 0)))
scatter(estate,58,[0,0,0,0,0,0,0,1],.75,1.25,30000)
rest=BB.difference(estate)
scatter(rest,1500,[0],.8,1.3,6000)
# building corners that stick out into a street are trimmed back to its edge
trim=0
for b in bs:
    c=[roads[k]['l'].buffer(roads[k]['w']/2+.4,cap_style=2) for k in RT.query(b['p']) if roads[k]['c']<=7 and not roads[k]['br']]
    c=[x for x in c if x.intersects(b['p'])]
    if not c:continue
    g=b['p'].difference(unary_union(c))
    if g.geom_type=='Polygon' and not g.interiors and .8<g.area/b['p'].area<.9999:b['p']=g.simplify(.15);trim+=1
print('trimmed',trim)
# lanes and paths stop at a building instead of running through it
BT=STRtree([b['p'] for b in bs]);cut=[0,0];R2=[]
for r in roads:
    l=r['l'];hit=[bs[k]['p'].buffer(.3) for k in BT.query(l) if bs[k]['p'].buffer(-1).intersection(l).length>1.5]
    if not hit or r['c']<6 or (r['br'] and r['c']!=7):R2.append(r);continue
    g=l.difference(unary_union(hit));cut[0]+=1;cut[1]+=l.length-g.length
    R2+=[{**r,'l':x} for x in getattr(g,'geoms',[g]) if x.length>8]
roads=R2;print('cut lanes',cut)
# nothing that stands upright may be left in a roadway (lamps used to land in the middle of junctions)
DR=[r for r in roads if r['c']<=7 and not r['br']];DT=STRtree([r['l'] for r in DR])
def inroad(x,z,g):
    p=Point(x,z);return any(DR[k]['l'].distance(p)<DR[k]['w']/2+g for k in DT.query(p.buffer(14)))
CB=unary_union([LineString([q[:2] for q in p]).buffer(w+3) for w,p in CAUSE])
# bare lawn inside the estate gets clumps: a tree or palm with bushes at its foot, or a short bank of bushes
rl=random.Random(11);near_=np.zeros_like(bad)
for x,z,k,_ in items:
    i,j=int(x-W),int(z-N);g_=7 if k<2 else 4 if k==2 else 3
    near_[max(0,j-g_):j+g_+1,max(0,i-g_):i+g_+1]=True
ep=prep(estate);x0_,z0_,x1_,z1_=estate.bounds;clumps=0
for gx_ in np.arange(x0_,x1_,11):
    for gz_ in np.arange(z0_,z1_,11):
        x=gx_+rl.uniform(-3,3);z=gz_+rl.uniform(-3,3)
        if not free(x,z) or near_[int(z-N),int(x-W)] or not ep.contains(Point(x,z)) or rl.random()<.12:continue
        t=rl.random();clumps+=1
        if t<.7:items.append((x,z,0 if t<.42 else 1,rl.uniform(.7,1.1)))
        a=rl.uniform(0,6.28);n=rl.randint(3,5) if t<.7 else rl.randint(5,8)
        for m in range(n):
            if t<.7:b=a+m*6.28/n;X=x+math.cos(b)*rl.uniform(1.1,1.7);Z=z+math.sin(b)*rl.uniform(1.1,1.7)
            else:X=x+math.cos(a)*(m-n/2)*.95+rl.uniform(-.2,.2);Z=z+math.sin(a)*(m-n/2)*.95+rl.uniform(-.2,.2)
            if free(X,Z):items.append((X,Z,2,rl.uniform(.55,1.05)))
print('lawn clumps',clumps)
n0=len(items);items=[i for i in items if (not CB.contains(Point(i[0],i[1])) if i[2]==4 else not inroad(i[0],i[1],.25))];bays=[b for b in bays if not CB.contains(Point(b[0],b[1]))];print('made room: dropped',n0-len(items),'things standing in roads')
DBG=collections.Counter()
for r in roads:
    if r['c']==7 and estate.intersects(r['l']) and r['l'].length>40:DBG[(r['w']>5.2)]+=r['l'].length
print('items lane metres',DBG,'bays',len(bays));print('items',collections.Counter(i[2] for i in items),'roads',len(roads),'blds',len(bs),'h',H.min(),H.max(),'at gate',hat(0,0))
# ---------- write
q=lambda g:[int(round(v*10)) for p in g for v in p]
ring=lambda p:q(list(p.exterior.coords)[:-1])
pois=[list(p) for p in LY.NAMES]
KEEP=('hospital','school','kindergarten','bus_station','marketplace','fire_station')
for e in ways:
    t=e.get('tags',{});nm=t.get('name')
    if not nm or any(nm==p[0] for p in LY.NAMES):continue
    if t.get('amenity') in KEEP or 'shop' in t or 'tourism' in t or t.get('leisure') in('park','resort') or t.get('natural')=='peak':
        if e['type']=='node':x,z=xy(e)
        else:
            p=polys(e)
            if not p:continue
            x,z=p[0].centroid.coords[0]
        if BB.contains(Point(x,z)):pois.append([nm,t.get('name:en',''),round(x),round(z),t.get('amenity') or t.get('natural') or 'place'])
print(pois)
o=dict(attribution='Map data © OpenStreetMap contributors (ODbL). Elevation: Terrain Tiles / Mapzen, SRTM.',origin=[LA0,LO0],box=[W,E_,N,S_],
 terrain=dict(step=G,nx=nx,nz=nz,h=[int(round(v*20)) for v in H.ravel()]),
 estate=[ring(p) for p in(getattr(estate,'geoms',None) or[estate])],
 water=[[int(l*100),ring(w),[q(list(h.coords)[:-1]) for h in w.interiors],nm] for(w,nm),l in zip(water,wl)],
 areas=[[k,ring(p),s] for k,p,s in areas],
 cause=CAUSE,roads=[[r['c'],round(r['w'],1),int(r['s']),int(r['o']),r['n'] or('祈福大道' if r['w']==10.6 else ''),q(r['l'].coords)] for r in roads],
 buildings=[[b['st'],round(b['l'],1),int(b['e']),b['n'],ring(b['p']),b.get('g',0)] for b in bs],
 zones=[[n_,round(p.representative_point().x),round(p.representative_point().y),ring(p.simplify(1)),int(estate.buffer(30).contains(p.centroid))] for n_,p in zones],
 pois=pois,yards=[[int(round(a*10)),int(round(b*10)),int(round(f*10)),s_] for a,b,f,s_ in yards],sport=[[k,*q] for k,*q in LY.SPORT],bays=[[int(x*10),int(z*10),int(a*100)] for x,z,a in bays],pools=[list(q) for q in LY.POOL+LY.VPOOL],items=[[int(x*10),int(z*10),k,int(round(s*100))] for x,z,k,s in items])
json.dump(o,open(out,'w'),ensure_ascii=False,separators=(',',':'))
