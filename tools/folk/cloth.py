# cloth.py : garments cut around a warped body, dropped on it as cloth in a standing pose, and brought back to the bind pose.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,bpy,bmesh,time
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from scipy.ndimage import gaussian_filter1d,gaussian_filter
ARM=[7,8,9,11,12,13];LEG=[14,15,16,17,18,19,20,21]
def clear():bpy.ops.wm.read_factory_settings(use_empty=True)
def mesh(name,P,F):
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(map(float,p)) for p in P],[],[tuple(map(int,f)) for f in F]);m.update();o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o);return o
def verts(o):a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
def faces(o):return [tuple(p.vertices) for p in o.data.polygons]
def active(o):
    bpy.context.view_layer.update()
    for x in bpy.data.objects:x.select_set(False)
    o.select_set(True);bpy.context.view_layer.objects.active=o
def apply(o,name):active(o);bpy.ops.object.modifier_apply(modifier=name)
def vnormals(P,F):
    n=np.zeros_like(P)
    T=np.array([(f[0],f[i],f[i+1]) for f in F for i in range(1,len(f)-1)]);c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for i in range(3):np.add.at(n,T[:,i],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def loft(rings):
    # closed tube from rings of equal length
    R=np.array(rings);m,n=R.shape[:2];P=list(R.reshape(-1,3));F=[]
    for i in range(m-1):
        for j in range(n):a=i*n+j;b=i*n+(j+1)%n;F.append((a,b,b+n,a+n))
    for e,i in((0,0),(1,m-1)):
        c=len(P);P.append(R[i].mean(0))
        for j in range(n):a=i*n+j;b=i*n+(j+1)%n;F.append((b,a,c) if e==0 else (a,b,c))
    return np.array(P),F
NA=64;TH=np.linspace(0,2*np.pi,NA,endpoint=False)
def slices(P,ys,c,half=.014):
    # radius of a body per height and direction about the axis c(y)
    out=np.full((len(ys),NA),np.nan)
    for i,y in enumerate(ys):
        q=P[np.abs(P[:,1]-y)<half];x,z=q[:,0]-c[0],q[:,2]-c[1];a=np.round(np.arctan2(z,x)/(2*np.pi)*NA).astype(int)%NA;r=np.hypot(x,z)
        for k,v in zip(a,r):out[i,k]=np.fmax(out[i,k],v)
        m=np.isnan(out[i])
        if m.all():out[i]=out[i-1] if i else .1
        elif m.any():g=np.where(~m)[0];out[i,m]=np.interp(np.where(m)[0],np.r_[g-NA,g,g+NA],np.tile(out[i,g],3))
        # support function: cloth bridges hollows
        dx=np.cos(TH)*out[i];dz=np.sin(TH)*out[i];h=np.array([(dx*np.cos(t)+dz*np.sin(t)).max() for t in TH]);br=np.array([min(h[k]/max(np.cos(TH[k]-t),.05) for k in range(NA) if np.cos(TH[k]-t)>.3) for t in TH]);out[i]=.25*out[i]+.75*br
    return out
def tube(c,ys,r):return [np.column_stack([c[0]+np.cos(TH)*r[i],np.full(NA,y),c[1]+np.sin(TH)*r[i]]) for i,y in enumerate(ys)]
def limb(a,b,rad,n=10,flat=None):
    ax=b-a;L=np.linalg.norm(ax);ax/=L;u=np.cross(ax,[0,0,1.]);u/=np.linalg.norm(u);v=np.cross(ax,u)
    return [a+ax*L*t+np.outer(np.cos(TH),u)*rad(t)+np.outer(np.sin(TH),v)*rad(t) for t in np.linspace(0,1,n)]
NBODY=[0]
class Body:
    def __init__(s,P,F,W,J,stand):
        s.P,s.F,s.W,s.J=P,F,W,J;s.M=stand;s.S=s.lbs(P,W);s.N=vnormals(P,F);s.bvh=BVHTree.FromPolygons([Vector(p) for p in P],F);s.arm=W[:,ARM].sum(1);s.leg=W[:,LEG].sum(1)
        E=np.array(list({tuple(sorted((f[i],f[(i+1)%len(f)]))) for f in F[:] for i in range(len(f)) if max(f)<getattr(s,'nb',NBODY[0] or len(P))}));s.dp=np.concatenate([P[E[:,0]]*(1-t)+P[E[:,1]]*t for t in(0,.25,.5,.75,1)]);s.dw=np.concatenate([W[E[:,0]]*(1-t)+W[E[:,1]]*t for t in(0,.25,.5,.75,1)])
    def trunk(s,noarm=0):
        # the body without its hands, or without the forearms too, from a third of the way down
        w=s.W[:,[9,13]].sum(1)
        if noarm:
            for e,h in((8,9),(12,13)):a=s.J[h]-s.J[e];t=(s.P-s.J[e])@a/(a@a);w=np.maximum(w,(t>.35)*(s.W[:,e]+s.W[:,h]>.6))
        return [f for f in s.F if w[list(f)].mean()<.5]
    def lbs(s,P,W):B=np.einsum('nb,bij->nij',W,s.M);return np.einsum('nij,nj->ni',B[:,:,:3],P)+B[:,:,3]
    def unlbs(s,P,W):B=np.einsum('nb,bij->nij',W,s.M);return np.linalg.solve(B[:,:,:3],(P-B[:,:,3])[...,None])[...,0]
def weights(b,P,F,top):
    Q=[b.bvh.find_nearest(Vector(p)) for p in P];T=[b.F[q[2]] for q in Q];W=np.zeros((len(P),22))
    for i,(q,f) in enumerate(zip(Q,T)):
        d=1/(np.linalg.norm(b.P[list(f)]-np.array(q[0]),axis=1)+1e-4);W[i]=(d[:,None]*b.W[list(f)]).sum(0)/d.sum()
    W[:,8]+=W[:,9];W[:,12]+=W[:,13];W[:,9]=W[:,13]=0;W[:,3]+=W[:,4]*.6+W[:,5];W[:,4]*=.4;W[:,5]=0
    for a,c in((15,(16,17)),(19,(20,21))):
        for k in c:W[:,a]+=W[:,k];W[:,k]=0
    if top: # the hem follows the hips and only a little of each thigh
        for k in(14,18,15,19):W[:,0]+=W[:,k]*.6;W[:,k]*=.4
    E=np.array([(f[i],f[(i+1)%len(f)]) for f in F for i in range(len(f))]);dg=np.bincount(E.ravel(),minlength=len(P))[:,None]
    for _ in range(14):
        A=np.zeros_like(W);np.add.at(A,E[:,0],W[E[:,1]]);np.add.at(A,E[:,1],W[E[:,0]]);W=.4*W+.6*A/np.maximum(dg,1)
    return W/W.sum(1,keepdims=True)
def cut(o,co,no,who=None):
    bm=bmesh.new();bm.from_mesh(o.data);f=[x for x in bm.faces if who is None or who(x.calc_center_median())]
    g=set(f)
    for x in f:g.update(x.edges);g.update(x.verts)
    bmesh.ops.bisect_plane(bm,geom=list(g),dist=.0005,plane_co=Vector(co),plane_no=Vector(no),clear_outer=True);bm.to_mesh(o.data);bm.free();o.data.update()
def tidy(o,d=.0025):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=.001);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=d)
    # keep the largest piece
    seen,best=set(),[]
    for v in bm.verts:
        if v in seen:continue
        st=[v];seen.add(v);c=[]
        while st:
            q=st.pop();c.append(q)
            for e in q.link_edges:
                w=e.other_vert(q)
                if w not in seen:seen.add(w);st.append(w)
        if len(c)>len(best):best=c
    k=set(best);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v not in k],context='VERTS');bm.to_mesh(o.data);bm.free();o.data.update()
def solid(name,pieces,vox,smooth):
    P,F=[],[];n=0
    for p,f in pieces:P.append(p);F+= [tuple(i+n for i in q) for q in f];n+=len(p)
    o=mesh(name,np.concatenate(P),F);m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;apply(o,'r')
    m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=smooth;apply(o,'s');return o
def make_top(b,c):
    J,P=b.J,b.P;ease=c.get('ease',.02);arm7=J[8]-J[7]
    torso=P[(b.arm<.45)&(P[:,1]<J[7,1]+.02)&(P[:,1]>J[0,1]-.32)];zc=torso[:,2].mean();cen=(0,zc);hem=J[0,1]+c.get('hem',-.10)
    ys=np.arange(J[7,1]-.07,hem-.06,-.014);r=slices(torso,ys,cen);h=r[0].copy();k=c.get('hang',.75);R=[]
    for i in range(len(ys)):h=np.maximum(h*.9992,r[i]);R.append((1-k)*(r[i])+k*h+ease*min(1,.35+i*.05)+c.get('flare',0)*i/len(ys))
    R=gaussian_filter(np.array(R),(1.5,1.2),mode=('nearest','wrap'))
    pieces=[loft(tube(cen,ys,R))];e=np.where(b.arm>.5,.007,.009);pieces.append((P+b.N*e[:,None],b.F))
    L=c.get('sleeve',.2);ends=[]
    for s,(a0,a1,a2) in((1,(7,8,9)),(-1,(11,12,13))):
        A,B,C=J[a0],J[a1],J[a2];up=np.linalg.norm(B-A);q=P[(b.W[:,a0]+b.W[:,a1]>.6)];t=(q-A)@(B-A)/up;rr=np.linalg.norm(q-A-np.outer(t,(B-A)/up),axis=1)
        ru=np.percentile(rr[(t>.06)&(t<up)],97)+c.get('sease',.012);w=c.get('swide',1.)
        a=A+(B-A)*.18
        if L<=up:
            e_=A+(B-A)*(L+.03)/up;pieces.append(loft(limb(a,e_,lambda t:ru*(1+.05*t*w))));pt=A+(B-A)*L/up;no=(B-A)/up
        else:
            q2=P[b.W[:,a1]>.6];f=np.linalg.norm(C-B);t2=(q2-B)@(C-B)/f;r2=np.linalg.norm(q2-B-np.outer(t2,(C-B)/f),axis=1);rf=np.percentile(r2[t2<.1],95)+c.get('sease',.012)*.8;rw=np.percentile(r2[t2>f*.8],90)+c.get('wrist',.012);l=(L-up)/f
            pieces.append(loft(limb(a,B,lambda t:ru+(rf-ru)*t)));pieces.append(loft(limb(B-(C-B)*.02,B+(C-B)*(l+.08),lambda t:rf+(rw-rf)*t)));pt=B+(C-B)*l;no=(C-B)/f
        ends.append((s,pt,no))
    o=solid('top',pieces,c.get('vox',.0105),4)
    def arm(q,s):
        h=b.bvh.find_nearest(q);f=b.F[h[2]];return q.x*s>.14 and b.W[list(f)][:,[7,8,9] if s>0 else [11,12,13]].sum()/len(f)>.6
    for s,pt,no in ends:cut(o,pt,no,lambda q,s=s:arm(q,s))
    cut(o,(0,hem,0),(0,-1,0))
    nk=c.get('neck',(.012,-.062));zb=P[(np.abs(P[:,1]-J[4,1])<.02)&(b.arm<.1)][:,2];z0,z1=zb.min(),zb.max();y0,y1=J[4,1]+nk[0],J[4,1]+nk[1];d=np.array([0,y1-y0,z1-z0]);no=np.array([0,d[2],-d[1]]);no/=np.linalg.norm(no);cut(o,(0,y0,z0),no)
    if c.get('v'): # an open collar
        bm=bmesh.new();bm.from_mesh(o.data);yv=y1-c['v'];w=c.get('vw',.045)
        
        for sg in(1,-1):
            n_=Vector((c['v']*sg,-w,0)).normalized();fs=[f for f in bm.faces if (lambda q:q.z>cen[1] and q.y>yv-.03 and abs(q.x)<w+.03)(f.calc_center_median())];g=set(fs)
            for f in fs:g.update(f.edges);g.update(f.verts)
            bmesh.ops.bisect_plane(bm,geom=list(g),dist=.0004,plane_co=Vector((0,yv,0)),plane_no=n_)
        x=[f for f in bm.faces if (lambda q:q.z>cen[1] and q.y>yv and abs(q.x)<(q.y-yv)/c['v']*w)(f.calc_center_median())];bmesh.ops.delete(bm,geom=x,context='FACES');bm.to_mesh(o.data);bm.free()
    tidy(o);return o,dict(hem=hem,ends=ends,neck=(y0,y1,z0,z1,no),cen=cen)
def make_bottom(b,c):
    J,P=b.J,b.P;ease=c.get('ease',.009);wy=J[0,1]+c.get('waist',.075);end=c.get('end',.068);cr=J[14,1]-.085
    pieces=[(P+b.N*.007,b.F)];hip=P[(b.arm<.3)];zc=hip[(hip[:,1]>J[0,1]-.1)&(hip[:,1]<J[0,1]+.1)][:,2].mean();cen=(0,zc);ys=np.arange(wy+.05,cr+.005,-.014);r=slices(hip,ys,cen);h=r[3].copy();R=[]
    for i in range(len(ys)):h=np.maximum(h*.998,r[i]);R.append(.55*r[i]+.45*h+ease*.8)
    pieces.append(loft(tube(cen,ys,gaussian_filter(np.array(R),(1.,1.),mode=('nearest','wrap')))))
    if c.get('skirt'):
        ys=np.arange(cr+.02,end-.05,-.016);f=c['skirt'];base=R[-1]
        pieces.append(loft(tube(cen,ys,np.array([gaussian_filter1d(base,3,mode='wrap')+f*i/len(ys)+.012*np.sin(TH*7)*i/len(ys) for i in range(len(ys))]))))
    else:
        taper=c.get('taper',.5)
        for s,(a,k,f) in((1,(14,15,16)),(-1,(18,19,20))):
            nb=getattr(b,'nb',len(P));leg=b.dp[(b.dw[:,a]+b.dw[:,k]+b.dw[:,f]>.55)];ys=np.arange(J[a,1]-.05,end-.05,-.016);rings=[];pr=None
            for i,y in enumerate(ys):
                t=(J[a,1]-y)/(J[a,1]-J[k,1]);cx=np.interp(y,[J[f,1],J[k,1],J[a,1]],[J[f,0],J[k,0],J[a,0]]);cz=np.interp(y,[J[f,1],J[k,1],J[a,1]],[J[f,2]+.012,J[k,2],J[a,2]]);q=leg[np.abs(leg[:,1]-max(y,.1))<.015];rr=slices(q,[max(y,.1)],(cx,cz),.02)[0]+ease*(1 if t<1 else 1.25);rr=np.minimum(rr,np.interp(y,[J[f,1]+.02,J[f,1]+.14],[c.get('ankle',.088),.3]))
                pr=rr if pr is None else np.maximum(rr,pr*(1-.045*taper));rg=np.column_stack([cx+np.cos(TH)*pr,np.full(NA,y),cz+np.sin(TH)*pr]);rg[:,0]=s*np.maximum(rg[:,0]*s,.0075 if y<cr else -.01);rings.append(rg)
            pieces.append(loft(rings))
    o=solid('bottom',pieces,c.get('vox',.0115),3)
    cut(o,(0,wy,0),(0,1,.06));cut(o,(0,end,0),(0,-1,0));tidy(o);return o,dict(waist=wy,end=end,cen=cen,crotch=cr)
def sm_(x,a,b):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def drop(b,o,W,c,pin=None,inner=None,frames=(1,34)):
    # a garment caught between two surfaces can fly apart: again, in finer steps
    P0,F=verts(o),faces(o);L=b.lbs(P0,W);n=o.name.split('.')[0]
    for q,stiff in((7,40),(14,30),(22,20)):
        S=drop_(b,o if q==7 else mesh(n,P0,F),W,dict(quality=q,stiff=stiff)|c,pin,inner,frames);far=(np.linalg.norm(S-L,axis=1)>.22)|(np.linalg.norm(S-smooth(S,F,4),axis=1)>.028)
        if not far.any():return S
        print('again:',far.sum(),'points flew off',flush=True)
    # what still spikes goes back to where the body carries it
    near=smooth(np.repeat(far[:,None].astype(float),3,1),F,8)[:,0]>.01;S[near]=L[near];return smooth(S,F,8,.5,~near)
def drop_(b,o,W,c,pin=None,inner=None,frames=(1,34)):
    # the body swings from the bind pose to standing, the cloth follows and settles
    n=bpy.context.scene;n.gravity=(0,-9.81,0);n.render.fps=25
    def collider(name,P,F,S):
        q=mesh(name,S,F);m=q.modifiers.new('c','COLLISION');q.collision.thickness_outer=.003;q.collision.cloth_friction=c.get('friction',2);q.collision.damping=.6;return q
    cs=[collider('body',b.P,b.trunk(c.get('noarm')),b.S)]
    if inner is not None:cs.append(collider('inner',*inner))
    # it starts already posed, and remembers how it was cut
    P0=verts(o);S0_=b.lbs(c.get('pinto',P0),W);S0_=clear_of(S0_,faces(o),b.S,b.trunk(c.get('noarm')),.004,1)
    o.shape_key_add(name='Basis');k=o.shape_key_add(name='cut');k.data.foreach_set('co',P0.astype('f4').ravel());k.value=0;o.data.shape_keys.key_blocks[0].data.foreach_set('co',S0_.astype('f4').ravel());o.data.vertices.foreach_set('co',S0_.astype('f4').ravel());o.data.update()
    if pin is not None:
        g=o.vertex_groups.new(name='pin')
        for i in np.where(pin>0)[0]:g.add([int(i)],float(pin[i]),'REPLACE')
    m=o.modifiers.new('cloth','CLOTH');s=m.settings;s.rest_shape_key=k;s.quality=c.get('quality',7);s.mass=c.get('mass',.02);s.tension_stiffness=s.compression_stiffness=c.get('stiff',40);s.shear_stiffness=c.get('shear',10);s.bending_stiffness=c.get('bend',.4);s.tension_damping=s.compression_damping=3;s.shear_damping=3;s.bending_damping=.2;s.air_damping=.6
    if c.get('shrink'):s.shrink_min=c['shrink']
    if pin is not None:s.vertex_group_mass='pin'
    q=m.collision_settings;q.collision_quality=3;q.distance_min=.003;q.use_self_collision=bool(c.get('self'));q.self_distance_min=.003
    m.point_cache.frame_start=1;m.point_cache.frame_end=frames[1]
    t=time.time()
    for f in range(1,frames[1]+1):n.frame_set(f)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());q=e.to_mesh();a=np.empty(len(q.vertices)*3);q.vertices.foreach_get('co',a);S=a.reshape(-1,3).copy();e.to_mesh_clear()
    # take back any slow creep along an arm or down the body, keep the folds
    L=b.lbs(P0,W);D=S-L;J=b.J;ax=np.tile([0,1.,0],(len(S),1));k_=np.zeros(len(S));F_=faces(o)
    for s_,a0,a1,bn in((1,7,9,(7,8)),(-1,11,13,(11,12))):
        w=W[:,bn].sum(1);q=b.M[bn[0]][:,:3]@(J[a1]-J[a0]);ax[w>.35]=q/np.linalg.norm(q);k_=np.maximum(k_,sm_(w,.2,.6))
    k_=np.maximum(k_,.8*(o.name.startswith('top')));lo=smooth((D*ax).sum(1)[:,None],F_,40,.6);S=S-ax*lo*k_[:,None]
    o.modifiers.clear();o.shape_key_clear()
    for x in cs:bpy.data.objects.remove(x)
    n.frame_set(1);print(o.name,'verts',len(S),'moved',np.abs(S-b.lbs(P0,W)).max().round(3),round(time.time()-t,1),'s',flush=True);return S
def clear_of(S,F,P,G,gap=.003,it=3):
    # push cloth out of what it covers
    t=BVHTree.FromPolygons([Vector(p) for p in P],G);S=S.copy();bad=0
    for _ in range(it):
        for i,p in enumerate(S):
            q,n,_,d=t.find_nearest(Vector(p))
            if q is None:continue
            s=(Vector(p)-q).dot(n)
            if s<gap and d<.05:S[i]=np.array(q+n*gap);bad+=1
    return S
def smooth(P,F,it=1,k=.5,fix=None):
    E=np.array([(f[i],f[(i+1)%len(f)]) for f in F for i in range(len(f))]);dg=np.bincount(E.ravel(),minlength=len(P))[:,None];P=P.copy()
    for _ in range(it):
        A=np.zeros_like(P);np.add.at(A,E[:,0],P[E[:,1]]);np.add.at(A,E[:,1],P[E[:,0]]);Q=(1-k)*P+k*A/np.maximum(dg,1)
        if fix is not None:Q[fix]=P[fix]
        P=Q
    return P
def boundary(F):
    from collections import defaultdict
    c=defaultdict(int)
    for f in F:
        for i in range(len(f)):a,b=f[i],f[(i+1)%len(f)];c[(a,b)]+=1
    nx={a:b for (a,b) in c if (b,a) not in c};loops=[];seen=set()
    for a in nx:
        if a in seen:continue
        l=[a];seen.add(a);b=nx[a]
        while b!=a and b in nx and b not in seen:l.append(b);seen.add(b);b=nx[b]
        loops.append(l)
    return loops
