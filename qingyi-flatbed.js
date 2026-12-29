// Light single-cab flatbed at the 七街 turn, viewed from the rear.
// The cab nose and undercarriage are estimates. Local +Z faces the garden.
import {BoxGeometry,CylinderGeometry} from './lib/three.module.min.js';

export const rackAxles={front:1.61,rear:-1.354,half:.729};

export function rackTruck(add){
  const box=(key,x,y,z,w,h,d,rx=0,rz=0)=>{
    add(new BoxGeometry(w,h,d).rotateX(rx).rotateZ(rz).translate(x,y,z),key);
  };
  function wheel(key,x,z,r,w,n=18){
    add(new CylinderGeometry(r,r,w,n).rotateZ(Math.PI/2).translate(x,.319,z),key);
  }
  for(const s of [-1,1]){
    box('dark',s*.555,.506,-.08,.126,.207,4.59);
    for(const z of [rackAxles.front,rackAxles.rear]){
      add.wheels?.(true);
      wheel('rubber',s*rackAxles.half,z,.319,.211,24);
      wheel('dark',s*.831,z,.202,.033);
      wheel('alloy',s*.846,z,.168,.017);
      wheel('brake',s*.862,z,.069,.031,12);
      add.wheels?.(false);
      box('rubber',s*.723,.387,z-.35,.254,.448,.034);
    }
    box('brake',s*.651,.402,.023,.327,.34,.773);
    box('black',s*.71,.435,.023,.251,.371,.041);
    box('dark',s*.751,.389,1.111,.23,.08,.517);
  }
  box('brake',0,.705,-.793,1.793,.164,3.244);
  box('caliper',0,.796,-.778,1.71,.031,3.15);
  // Pressed ribs and latch straps on the shallow dropsides.
  for(const s of [-1,1]){
    box('alloy',s*.873,1.013,-.801,.059,.46,3.215);
    for(const y of [.874,1,1.125])box('brake',s*.906,y,-.81,.023,.047,3.2);
    for(const z of [-2.346,-1.294,-.266,.693]){
      box('alloy',s*.919,.985,z,.044,.515,.066);
      box('dark',s*.911,.737,z,.073,.064,.169);
    }
    for(let j=0;j<8;j++)box(j%2?'red':'white',s*.911,1.218,-2.2+j*.391,.015,.047,.381);
  }
  // Three raised trestles with a common rail. The photograph shows daylight
  // through the rack and between the rear window and front crossbar.
  for(const z of [-2.332,-.838,.67]){
    for(const s of [-1,1]){
      box('caliper',s*.777,1.693,z,.056,1.272,.059,0,s*.072);
      box('brake',s*.805,1.265,z,.093,.121,.099);
    }
    box('caliper',0,2.319,z,1.516,.059,.061);
  }
  for(const s of [-1,1]){
    box('caliper',s*.742,2.327,-.81,.058,.068,3.196);
    box('caliper',s*.805,1.374,-.81,.047,.052,3.114);
  }
  box('alloy',0,1.008,-2.404,1.794,.455,.064);
  box('brake',0,.694,-2.39,1.769,.169,.106);
  for(const x of [-.765,-.388,0,.388,.765]){
    box('chrome',x,.997,-2.446,.047,.452,.032);
    box('brake',x,.785,-2.472,.123,.056,.049);
  }
  for(const y of [.84,1.196])for(let j=0;j<9;j++)
    box(j%2?'red':'white',-.796+.199*j,y,-2.47,.19,.056,.021);
  for(const s of [-1,1]){
    box('red',s*.841,1.031,-2.456,.069,.249,.027);
    box('dark',s*.657,.595,-2.395,.422,.196,.181);
    box('red',s*.59,.61,-2.493,.214,.109,.034);
    box('amber',s*.762,.61,-2.493,.107,.109,.034);
  }
  box('plate',0,.652,-2.451,.445,.14,.021);
  // Cream cab, recessed rear glass and sloping windscreen.
  box('paint',0,.956,1.593,1.738,.661,1.497);
  box('paint',0,1.533,.89,1.688,.679,.102);
  box('glass',0,1.581,.832,1.233,.416,.018);
  box('dark',0,1.581,.811,.027,.418,.023);
  box('dark',0,.678,2.366,1.768,.194,.116);
  box('brake',0,1.046,2.352,.923,.25,.042);
  box('glass',0,1.578,2.167,1.585,.747,.052,-.386);
  box('paint',0,1.948,1.48,1.657,.129,1.266);
  for(const s of [-1,1]){
    box('paint',s*.814,1.58,2.16,.087,.779,.093,-.386);
    box('glass',s*.824,1.583,1.482,.048,.604,1.055);
    box('paint',s*.822,1.581,.949,.085,.683,.133);
    box('black',s*.87,1.127,1.193,.03,.066,.18);
    box('dark',s*.91,1.431,1.915,.196,.048,.047);
    box('black',s*1.002,1.51,1.915,.088,.179,.116);
    box('lamp',s*.668,1.104,2.35,.277,.18,.048);
  }
}
