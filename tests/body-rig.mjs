// Loads the packed clips and measures a posed body without a renderer.
import {readFileSync} from 'node:fs';
import * as T from '../lib/three.module.min.js';
import {bodyMotion,builds,boneCount} from '../body-motion.js';
import {residents} from '../residents.js';
const read=f=>readFileSync(new URL('../models/'+f,import.meta.url));
export const pack=JSON.parse(read('people-index.json'));
const parts=['people-base.bin','people-extra.bin'].map(read);
export function clips(name){
  const w=pack.who.find(p=>p.name===name),b=parts[w.part];
  const raw=new Uint16Array(b.buffer.slice(b.byteOffset+w.anim[0],b.byteOffset+w.anim[0]+w.anim[1]*2));
  return {pose:Float32Array.from(raw,T.DataUtils.fromHalfFloat),walk:pack.clips.walk,idle:pack.clips.idle,seconds:pack.dur.idle,step:w.step};
}
export function rig(id='student'){
  const who=residents.find(r=>r.id===id),J=builds[who.build],body=bodyMotion(J,who.style);
  body.load(clips(who.model));
  const s={body,who,J,x:0,z:0,yaw:0,pose:body.pose,scale:who.scale};
  // Advance one frame walking along the current heading.
  s.go=(dt,speed,motion=null,more={})=>{
    const distance=speed*dt;
    s.x+=Math.sin(s.yaw)*distance;s.z+=Math.cos(s.yaw)*distance;
    body.update(dt,{x:s.x,z:s.z,yaw:s.yaw,distance,scale:s.scale,motion,...more});
    return s;
  };
  // A bind-space point carried by bone j, in body metres.
  s.at=(j,x,y,z)=>{const m=body.pose,i=j*16;return [0,1,2].map(k=>m[i+k]*x+m[i+4+k]*y+m[i+8+k]*z+m[i+12+k])};
  s.joint=(j,by=j)=>s.at(by,J[j*3],J[j*3+1],J[j*3+2]);
  s.world=p=>{const c=Math.cos(s.yaw),n=Math.sin(s.yaw),k=s.scale;return [s.x+k*(p[0]*c+p[2]*n),k*p[1],s.z+k*(p[2]*c-p[0]*n)]};
  const shape=(Math.hypot(J[45]-J[42],J[46]-J[43],J[47]-J[44])+Math.hypot(J[48]-J[45],J[49]-J[46],J[50]-J[47]))/.794;
  // The heel and the ball of each shoe.
  s.soles=()=>[16,20].flatMap(j=>[s.at(j,J[j*3],0,J[j*3+2]-.078*shape),s.at(j,J[j*3+3],0,J[j*3+5])]);
  s.knee=k=>{const a=14+4*k,h=s.joint(a),n=s.joint(a+1),f=s.joint(a+2);return 180-angle(h,n,f)};
  s.elbow=k=>{const a=k?11:7,h=s.joint(a),n=s.joint(a+1),f=s.joint(a+2);return 180-angle(h,n,f)};
  return s;
}
export function angle(a,b,c){
  const u=a.map((v,i)=>v-b[i]),v=c.map((w,i)=>w-b[i]);
  return Math.acos(Math.max(-1,Math.min(1,u.reduce((s,x,i)=>s+x*v[i],0)/Math.hypot(...u)/Math.hypot(...v))))*180/Math.PI;
}
export {boneCount};
