# dog.py : one Rocketbox dog, stood on its legs, with a pivot and a beat for each leg. -> out/dog.npz
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rb import *
load(RB+'/Animals/Dog_Beagle_01/Export/Dog_Beagle_01.fbx')
o=max((x for x in bpy.data.objects if x.type=='MESH'),key=lambda x:len(x.data.vertices));me=o.data;a=arm();R=rest(a)
print([ (x.name,len(x.data.vertices)) for x in bpy.data.objects if x.type=='MESH'],[c.name for c in bpy.data.actions],[c.frame_range[:] for c in bpy.data.actions])
W=C@np.array(o.matrix_world);nv=len(me.vertices);co=np.empty(nv*3);me.vertices.foreach_get('co',co);P=co.reshape(-1,3)@W[:3,:3].T+W[:3,3]
for n in R:print(n,(C@R[n])[:3,3].round(3),end=' | ')
print(P.min(0),P.max(0))
me.calc_loop_triangles();L=len(me.loops);vi=np.empty(L,int);me.loops.foreach_get('vertex_index',vi);uv=np.empty(L*2);me.uv_layers[0].data.foreach_get('uv',uv);T=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',T)
nn=np.empty(nv*3);me.vertices.foreach_get('normal',nn);nn=nn.reshape(-1,3)@W[:3,:3].T
gn=[g.name for g in o.vertex_groups];full=np.zeros((nv,len(gn)))
for v in me.vertices:
    for g in v.groups:full[v.index,g.group]=g.weight
np.savez(ROOT+'/out/dog.npz',p=P,n=nn,vi=vi,uv=uv.reshape(-1,2),T=T.reshape(-1,3),w=full,gn=np.array(gn),joints=np.array([(C@R[n])[:3,3] for n in gn if n in R]),jn=np.array([n for n in gn if n in R]))
