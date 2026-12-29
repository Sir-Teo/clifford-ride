// The 绿怡花园 flyover at 02:25 resolves four roofs by the school and
// one in the next lane. Only the dated scene occupies these painted bays.
import * as T from './lib/three.module.min.js';
import {upperWestY} from './academy-site.js';

export const busBays=[[269.43,-267.45],[269.6,-251.53],[269.36,-235.59],
  [269.5,-212.31],[265.51,-244.43]];
const halfWidth=1.24,halfLength=5.6;

// At 02:03 in the graduation film a single yellow coach appears through
// trees southwest of the group. Use the north end of the old painted
// lane to keep it clear of both the gate walk and the west arcade.
export function graduationBus(scene){
  return schoolBusYard(scene,[[269.43,-279.45]],'Clifford school bus · 2019');
}
export function schoolBusYard(scene,bays=busBays,name='Clifford school buses · 2022'){
  let fleet;
  return {
    show(enable){
      if(enable&&!fleet){
        fleet=buildFleet(bays,name);
        scene.add(fleet);
      }
      if(fleet)fleet.visible=enable;
    },
    blocked(x,z,r){
      if(!fleet?.visible||x<263||x>272||z< -286||z> -205)return false;
      for(const [u,v] of bays){
        const dx=Math.max(0,Math.abs(x-u)-halfWidth);
        const dz=Math.max(0,Math.abs(z-v)-halfLength);
        if(dx*dx+dz*dz<r*r)return true;
      }
      return false;
    }
  };
}

// Dimensions, hatches, mirrors and window divisions are approximations.
// Use the yellow body and dark waist band visible through the 2017 fence.
function buildFleet(bays,name){
  const group=new T.Group();
  group.name=name;
  group.position.y=upperWestY;
  const boxes=[],rounds=[],shadows=[];
  const yellow=0xfbb730,ochre=0xca7917,gold=0xffce51,black=0x20252c,
    glass=0x2b4554,sky=0x516f7b,alloy=0xb1b3ab,trim=0x495453;
  const box=(...args)=>boxes.push(args);
  // The front faces north. The body steps back at the roof and windshield.
  box(0,.51,0,2.19,.42,10.75,black);
  box(0,.94,0,2.43,1.18,11.06,yellow);
  box(0,1.37,0,2.47,.18,11.07,black);
  box(0,2.09,.03,2.42,1.21,10.97,black);
  box(0,2.78,0,2.46,.28,11.02,yellow);
  box(0,2.966,0,2.32,.13,10.92,gold);
  box(0,3.065,0,2.12,.08,10.76,gold);
  box(0,3.16,.65,1.8,.15,3.45,yellow);
  for(const z of [-3.25,3.94])box(0,3.141,z,.93,.1,.86,ochre);
  for(const z of [-2.87,3.12])for(const s of [-1,1]){
    for(const [offset,d,w,c] of [[1.207,1.02,.16,black],[1.25,.85,.145,0x303039],
      [1.315,.58,.074,alloy],[1.36,.4,.042,trim],[1.395,.21,.05,alloy]])
      rounds.push([s*offset,.511,z,d,w,d,c,Math.PI/2]);
  }
  for(const s of [-1,1]){
    for(let j=0;j<8;j++){
      const z=-4.69+j*1.34;
      box(1.215*s,2.049,z,.017,.985,1.245,j%3?glass:0x354f5b);
      box(1.229*s,2.393,z,.018,.271,1.215,sky);
      box(1.233*s,2.26,z,.018,.039,1.25,black);
    }
    for(const y of [.53,1.18,1.555])box(1.221*s,y,0,.026,.04,10.93,ochre);
    for(const z of [-4.85,-1.8,1.84,4.88])box(1.233*s,.91,z,.02,.082,.23,gold);
    box(1.335*s,2.66,-5.205,.45,.048,.071,black);
    box(1.518*s,2.404,-5.21,.12,.55,.153,black);
    box(1.518*s,2.397,-5.128,.098,.475,.019,alloy);
    // Both end panels, bumper rubbers and recessed registration plates.
    box(0,.511,5.526*s,2.44,.235,.142,ochre);
    box(0,.574,5.558*s,2.47,.08,.08,black);
    box(0,.675,5.562*s,.47,.169,.056,gold);
    box(0,2.032,5.493*s,2.268,1.053,.088,glass);
    box(0,2.421,5.538*s,2.261,.227,.012,sky);
    for(const x of [-.99,-.82,.82,.99])box(x,2.795,5.519*s,.123,.105,.051,0xb02d24);
    box(s*.898,.906,-5.549,.529,.239,.088,black);
    box(s*.871,.915,-5.598,.351,.133,.028,0xfff4d6);
    box(s*1.123,.919,-5.598,.071,.133,.028,0xff8227);
    for(const y of [.852,1.03,1.21])box(s*1.025,y,5.55,.224,.149,.052,y===1.21?gold:0xa72322);
  }
  box(0,1.36,-5.556,2.25,.37,.058,glass);
  box(0,1.881,-5.553,.046,1.36,.03,black);
  for(const x of [-.57,.57])box(x,1.468,-5.6,.88,.035,.036,black,.18);
  for(let i=0;i<4;i++)box(0,.823+i*.082,-5.55,1.085,.042,.056,trim);
  box(1.245,1.535,-4.42,.056,2.264,1.24,black);
  for(const z of [-4.71,-4.13]){
    box(1.28,1.6,z,.023,1.75,.502,glass);
    box(1.3,1.255,z,.018,.083,.507,trim);
  }
  for(const [w,d] of [[2.96,11.52],[2.65,11.22],[2.35,10.91]])
    shadows.push([0,.012,0,w,.012,d,0x10191d]);
  const body=new T.MeshLambertMaterial();
  const pose=new T.Object3D(),color=new T.Color();
  function instances(parts,geometry,material){
    const mesh=new T.InstancedMesh(geometry,material,bays.length*parts.length);
    let i=0;
    for(const [X,Z] of bays)for(const [x,y,z,w,h,d,c,a=0] of parts){
      pose.position.set(X+x,y,Z+z);
      pose.rotation.z=a;
      pose.scale.set(w,h,d);
      pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);
      mesh.setColorAt(i++,color.setHex(c));
    }
    mesh.receiveShadow=mesh.castShadow=material===body;
    group.add(mesh);
  }
  const unit=new T.BoxGeometry();
  instances(boxes,unit,body);
  instances(rounds,new T.CylinderGeometry(.5,.5,1,16),body);
  instances(shadows,unit,new T.MeshBasicMaterial({transparent:true,opacity:.31,depthWrite:false}));
  return group;
}
