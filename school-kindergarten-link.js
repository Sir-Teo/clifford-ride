// Inferred ground-floor route from the rear lawn to the blue yard.
// Keep the original footprint and both upper storeys over the passage.
import {lowerDoorWall} from './academy-plaza.js';
import {dormStone} from './dorm-walk.js';

import {hall,passage} from './school-blue-plan.js';
const [west,east]=passage,yard=hall.north,lift=.081;
const lawn=x=>-78.7-(x-338)*.3/47.9;
const uv=[[0,0],[1,0],[1,1],[0,1]];
const ceiling=ground=>ground(346.5,lawn(346.5))+lift+3.12;

function jambs([x,z],[X,Z]){
  const back=z===yard&&Z===yard&&Math.min(x,X)===hall.west&&Math.max(x,X)===hall.east;
  if(!back&&!(Math.min(z,Z)===-79&&Math.max(z,Z)===-78.7&&Math.min(x,X)===338))return;
  const at=u=>[u,back?yard:lawn(u)];
  return x<X?[at(west),at(east)]:[at(east),at(west)];
}

export function lowerSchoolWall(batch,a,b,n,bottom,top,ground,paint,coords=uv,shade){
  const cut=jambs(a,b);
  if(!cut)return lowerDoorWall(batch,a,b,n,bottom,top,ground,paint,coords,shade);
  const [l,r]=cut;
  const panel=([x,z],[X,Z],y)=>{
    if(y<top)batch.quad([x,y,z],[X,y,Z],[X,top,Z],[x,top,z],n,coords,paint,undefined,shade);
  };
  panel(a,l,bottom);
  panel(r,b,bottom);
  panel(l,r,Math.max(bottom,ceiling(ground)));
  return true;
}

export function kindergartenLink(W){
  // Full and compact register footprint edges separately. Split the
  // two matching segments here, before the common collision index.
  const {walls,ground,lin}=W;
  if(walls){
    for(const w of walls){
      if(w[0]<338||w[0]>386||w[1]<-79||w[1]>yard)continue;
      const cut=jambs(w,w.slice(2));
      if(!cut)continue;
      walls.push([...cut[1],w[2],w[3]]);
      [w[2],w[3]]=cut[0];
    }
    for(const x of [west,east])walls.push([x,lawn(x),x,yard]);
  }
  const stone=W.buf(dormStone(W),346.5,-67),b=W.buf('plain',346.5,-67);
  const top=ceiling(ground),wall=lin('#e5e2d8'),floor=lin('#d6d2c9');
  // Blend from daylight at each end into the shaded centre.
  const section=(x,z)=>[x,ground(x,z)+lift,z];
  const row=z=>[west,east].map(x=>section(x,z??lawn(x)));
  const high=([x,,z])=>[x,top,z];
  let prev=row(),light=1;
  for(const [z,tone] of [[-75,.59],[-67,.56],[-62.5,.63],[yard,.8]]){
    const [a,d]=prev,[b0,c]=prev=row(z);
    const A=high(a),B=high(b0),C=high(c),D=high(d);
    stone.quad(a,b0,c,d,[0,1,0],[a,b0,c,d].map(([x,,z])=>[x/3.84,z/3.84]),
      floor,undefined,[light,tone,tone,light]);
    b.quad(A,D,C,B,[0,-1,0],uv,wall,undefined,[light,light,tone,tone]);
    b.quad(b0,a,A,B,[1,0,0],uv,wall,undefined,[tone*.69,light*.69,light,tone]);
    b.quad(d,c,C,D,[-1,0,0],uv,wall,undefined,[light*.69,tone*.69,tone,light]);
    light=tone;
  }
  for(const z of [-75,-70,-65,-61]){
    const p=(x,v)=>[346.5+x,top-.023,z+v];
    b.quad(p(-.54,-.11),p(.54,-.11),p(.54,.11),p(-.54,.11),[0,-1,0],uv,lin('#fffde9'));
  }
}
