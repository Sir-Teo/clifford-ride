# mesh_rb.py Name ... : full-detail mesh with fingers at rest, 22-joint weights, face morphs. -> mesh/<name>.npz
import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rb import *
os.makedirs(ROOT+'/mesh',exist_ok=True)
for name in sys.argv[1:]:
    sex='f' if 'Female' in name else 'm';child='Child' in name
    load(avatar(name)+'/Export/'+name+'_facial.fbx');a=arm();R=rest(a);o=next(x for x in bpy.data.objects if x.type=='MESH');me=o.data
    W=C@np.array(o.matrix_world);nv=len(me.vertices)
    co=np.empty(nv*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);P=(co@W[:3,:3].T)+W[:3,3]
    ks=me.shape_keys.key_blocks
    def key(k):
        q=np.empty(nv*3);ks[k].data.foreach_get('co',q);return (q.reshape(-1,3)-base)@W[:3,:3].T
    q=np.empty(nv*3);ks['Basis'].data.foreach_get('co',q);base=q.reshape(-1,3)
    morph={k:key(n) for k,n in dict(blink='AU_45_Blink',aa='AA_VI_10_aa',o='AA_VI_13_O',smile='HB_07_MouthSmile',open='AK_25_JawOpen',brow='AK_03_BrowInnerUp').items()}
    gn=[g.name for g in o.vertex_groups];J=np.zeros((nv,22));face=np.zeros((nv,));eye=np.zeros(nv)
    full={}
    for v in me.vertices:
        t=sum(g.weight for g in v.groups) or 1
        for g in v.groups:
            n=gn[g.group];w=g.weight/t;full.setdefault(n,{})[v.index]=w
            s=n[6:]
            if s in NAMES:k=NAMES.index(s)
            elif 'L Finger' in s:k=9
            elif 'R Finger' in s:k=13
            else:
                k=5
                if s in('LEye','REye'):eye[v.index]=max(eye[v.index],w)
            J[v.index,k]+=w
    # fingers: hang as in the standing clip
    rel=np.load(f'{ROOT}/raw/{sex}_idle_neutral_01.npz',allow_pickle=True)['fing'].item()
    D=np.zeros((nv,3));tot=np.zeros(nv)
    for n,l in full.items():
        if 'Finger' not in n: continue
        k=R['Bip01 '+n[6]+' Hand']@rel[n];
        if child: # shorter bones, same turns
            k=None
        M=np.eye(4)
        if k is not None: M=C@k@np.linalg.inv(R[n])@Ci
        else:
            # chain of rotations about the child's own joints
            par={'':None};s=n[6:];side=s[0];f=s[8:];chain=[f[:1]]+([f] if len(f)>1 else []);w=R[f'Bip01 {side} Hand']
            def loc(x,p,src):return np.linalg.inv(src[p])@src[x]
            prev=f'Bip01 {side} Hand';relw={prev:np.eye(4)};relw.update(rel);cur=w
            for c in chain:
                b=f'Bip01 {side} Finger{c}';L=np.linalg.inv(relw[prev])@relw[b];Lr=np.linalg.inv(R[prev])@R[b];L[:3,3]=Lr[:3,3];cur=cur@L;prev=b
            M=C@cur@np.linalg.inv(R[n])@Ci
        idx=np.array(list(l));w=np.array(list(l.values()));D[idx]+=w[:,None]*((P[idx]@M[:3,:3].T+M[:3,3])-P[idx])
    hand=D.copy();P2=P+D
    # corners
    me.calc_loop_triangles();L=len(me.loops)
    vi=np.empty(L,int);me.loops.foreach_get('vertex_index',vi);uv=np.empty(L*2);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    nn=np.empty(L*3);me.loops.foreach_get('normal',nn) if hasattr(me.loops[0],'normal') else None;nn=nn.reshape(-1,3)@W[:3,:3].T;nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    T=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',T);pm=np.empty(len(me.loop_triangles),int);me.loop_triangles.foreach_get('material_index',pm)
    mat=[m.name for m in me.materials];kind=np.array([0 if 'body' in m else 1 if 'head' in m else 2 for m in mat])[pm]
    lk=np.zeros(L,int);lk[T.reshape(-1,3)]=kind[:,None]
    K=np.column_stack([vi,np.round(uv*8192),np.round(nn*50),lk]);_,first,inv=np.unique(K,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    v=vi[first];tri=inv[T].reshape(-1,3)
    ok=(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2]);tri=tri[ok]
    # top 4 weights
    j=np.argsort(-J[v],1)[:,:4];w=np.take_along_axis(J[v],j,1);w/=w.sum(1,keepdims=True)
    joints={n:(C@R['Bip01 '+n])[:3,3] for n in NAMES}
    np.savez(f'{ROOT}/mesh/{name}.npz',p=P2[v],n=nn[first],uv=uv[first],kind=lk[first],src=v,tri=tri,j=j,w=w,eye=eye[v],joints=np.array([joints[n] for n in NAMES]),**{'m_'+k:x[v] for k,x in morph.items()})
    print(name,nv,len(v),len(tri),'mat',mat,'y',P.min(0).round(3),P.max(0).round(3),'eyes',int((eye>.5).sum()),'blink',int((np.linalg.norm(morph['blink'],axis=1)>.001).sum()),np.linalg.norm(morph['blink'],axis=1).max().round(4),'aa',np.linalg.norm(morph['aa'],axis=1).max().round(4),flush=True)
