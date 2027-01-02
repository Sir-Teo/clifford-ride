// Loads the packed clips and measures a posed body without a renderer.
import {readFileSync} from 'node:fs';
import * as T from '../lib/three.module.min.js';
import {bodyMotion,builds,boneCount} from '../body-motion.js';
import {residents} from '../residents.js';
import {unrollMotion} from '../folk.js';
import {profile} from '../walk.js';
import {gunzipSync} from 'node:zlib';
const bytes=new Uint8Array(gunzipSync(readFileSync(new URL('../models/folk/steps.bin',import.meta.url)))),view=new DataView(bytes.buffer,bytes.byteOffset),size=view.getUint32(0,true);
export const pack=JSON.parse(new TextDecoder().decode(bytes.subarray(8,8+size)));
const rows=await unrollMotion(bytes,8+size,pack);
// The clips of one build, the way foot-avatar.js hands them over.
export function clips(build,name){
  const {walk,idle}=pack.sets.m.clips,wide=boneCount*12,k=build==='child'?.79:1,f=build==='woman'?1:0;
  const pose=new Float32Array((idle[0]+idle[1]+1)*wide);
  for(let i=0;i<pose.length/wide;i++)for(let j=0;j<wide;j++)pose[i*wide+j]=T.DataUtils.fromHalfFloat(rows.data[(i*2+f)*wide+j])*(j%4===3?k:1);
  const {travel,height}=(name?pack.who[name]:pack.sets[f?'f':'m'].gaits).walk;
  return {pose,walk,idle,seconds:idle[2],gait:profile(travel.map(v=>v*k),height.map(v=>v*k))};
}
export function rig(id='student'){
  const who=residents.find(r=>r.id===id),J=builds[who.build],body=bodyMotion(J,who.style);
  body.load(clips(who.build,who.model));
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
