import test from 'node:test';
import assert from 'node:assert/strict';
import {moveAir,gestureAir,northYaw,centreAir} from '../air-map.js';

const portrait={w:390,h:844,k:2*Math.tan(31*Math.PI/180)/844};
const map=()=>({x:45,z:-72,yaw:.84,p:1.03,d:350});
const bounds=[-2000,2000,-2000,2000];
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} vs ${b}`);

// Independent forward projection from an east/south ground coordinate.
function pixel({x,z,yaw,p,d},X,Z,{w,h,k}=portrait){
  const a=(X-x)*Math.cos(yaw)-(Z-z)*Math.sin(yaw);
  const b=(X-x)*Math.sin(yaw)+(Z-z)*Math.cos(yaw);
  const q=k*(d-b*Math.cos(p));
  return [w/2+a/q,h/2+b*Math.sin(p)/q];
}

test('ground stays under the cursor across wheel, pan and combined rotation',()=>{
  for(const [zoom,turn] of [[1,0],[.6,0],[1.4,-.45],[.012,2.8],[20,.2]]){
    const v=map(),from=pixel(v,9,-147),to=turn?[155,326]:from;
    moveAir(v,from,to,zoom,turn,portrait,bounds);
    const [x,y]=pixel(v,9,-147);
    close(x,to[0]);close(y,to[1]);
    assert.ok(v.d>=32&&v.d<=4200);
  }
});
test('a one-finger drag moves a landmark with the finger',()=>{
  const v=map();
  gestureAir(v,[195,422],[271,443],null,portrait,bounds);
  const [x,y]=pixel(v,45,-72);close(x,271);close(y,443);
});
test('the first two-finger event rotates and zooms around the changing midpoint',()=>{
  const v=map(),a=[235,422],b=[155,422],c=[155,582];
  gestureAir(v,a,c,b,portrait,bounds);
  close(v.yaw,.84+Math.PI/2);close(v.d,175);
  const [x,y]=pixel(v,45,-72);close(x,155);close(y,502);
  gestureAir(v,c,a,b,portrait,bounds);
  for(const [k,n] of Object.entries(map()))close(v[k],n);
  gestureAir(v,a,b,b,portrait,bounds);
  close(v.d,350);
});
test('north reset goes the short way and the map never leaves the estate',()=>{
  for(const yaw of [8,-17,2.9,-3.2,-.1,0,3.25]){
    const reset=northYaw(yaw);
    close(Math.cos(reset),1);
    assert.ok(Math.abs(reset-yaw)<=Math.PI);
  }
  const v=map();
  centreAir(v,-9000,9021,bounds);assert.deepEqual([v.x,v.z],[-2000,2000]);
  v.p=.45;
  gestureAir(v,[0,0],[380,842],null,portrait,bounds);
  assert.ok(Math.max(Math.abs(v.x),Math.abs(v.z))<=2000);
});
