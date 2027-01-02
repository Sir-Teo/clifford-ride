# Shared helpers: read Rocketbox avatars and clips through bpy into numpy, in the game's axes.
import bpy,sys,os,io,contextlib,json,numpy as np
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');RB=ROOT+'/src/rb/Assets'
NAMES=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','L Toe0','R Thigh','R Calf','R Foot','R Toe0']
B22=['Bip01 '+n for n in NAMES]
C=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1]],float);Ci=np.linalg.inv(C)
def load(f):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    with contextlib.redirect_stdout(io.StringIO()): bpy.ops.import_scene.fbx(filepath=f,use_custom_normals=True)
def arm(): return next(o for o in bpy.data.objects if o.type=='ARMATURE')
def rest(a):
    w=np.array(a.matrix_world);return {b.name:w@np.array(b.matrix_local) for b in a.data.bones}
def anim(a,frames):
    sc=bpy.context.scene;out=[]
    for f in frames:
        sc.frame_set(int(np.floor(f)),subframe=float(f-np.floor(f)));w=np.array(a.matrix_world)
        out.append({b.name:w@np.array(b.matrix) for b in a.pose.bones})
    return out
def avatar(name):
    for g in ('Adults','Children','Professions'):
        p=f'{RB}/Avatars/{g}/{name}'
        if os.path.isdir(p): return p
def clip(name):
    for g in ('static','xy','xyz'):
        p=f'{RB}/Animations/all_animations_max_motextr_{g}/{name}.max.fbx'
        if os.path.exists(p): return p
