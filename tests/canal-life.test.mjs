import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {positionOnPath} from '../campus-life.js';
import {canalPaths} from '../canal-life.js';
import {clubPool} from '../club-pool.js';
import {canal,upperWalk,walkTop} from '../club-water.js';
import {atWaterClub} from '../water-club.js';

W.setData(data);
W.prepRoads();

for(const compact of [false,true])test('Promenade walkers stay over the dry upper paving, compact='+compact,()=>{
  const paths=canalPaths(),buffers={},obstacles=[];
  const box=(m,x,y,z,w,h,d,a=0)=>{
    if(y>=walkTop+2.1||y+h<=walkTop+.035||x+w+d<754||x-w-d>761||z+w+d< -839||z-w-d> -820)return;
    const c=Math.cos(a),s=Math.sin(a);
    obstacles.push((u,v)=>Math.abs((u-x)*c-(v-z)*s)<w/2+.35&&Math.abs((u-x)*s+(v-z)*c)<d/2+.35);
  };
  clubPool({compact,buf:m=>buffers[m]??=new W.Buf(),lin:W.lin,mats:{},walls:[],box,
    cyl:(m,x,y,z,r,h)=>box(m,x,y,z,r*2,h,r*2),sign(){},beam(){},ball(){}});
  // Test the actual surface triangles, including the escalator cutout
  // that exists only on the detailed terrace.
  const b=compact?buffers.plain:buffers.clubPavers,faces=[];
  for(let i=0;i<b.ni;i+=3){
    const p=Array.from(b.I.subarray(i,i+3),j=>b.P.subarray(j*3,j*3+3));
    if(p.every(v=>Math.abs(v[1]-walkTop)<.0001))faces.push(p.map(([x,,z])=>[x,z]));
  }
  assert.ok(paths.length>1&&paths.length<=3);
  const period=2*paths[0].half/paths[0].speed;
  for(let i=0;i<=512;i++){
    const seen=[];
    for(const path of paths){
      assert.equal(path.height,walkTop);
      assert.equal(path.speed,paths[0].speed);
      const {x,z,h}=positionOnPath(path,period*i/512,{});
      for(const [u,v] of seen)
        assert.ok(Math.hypot(u-x,v-z)>2*path.dodge+.8,'passing clearance');
      seen.push([x,z]);
      for(const d of [-path.dodge,0,path.dodge]){
        const u=x+d*Math.cos(h),v=z-d*Math.sin(h);
        assert.ok(W.inside(upperWalk,u,v)&&!W.inside(canal,u,v)&&W.roadGap(u,v)>25);
        assert.ok(atWaterClub({x:u,z:v,k:0}),'street trees suppressed');
        assert.ok(!obstacles.some(hit=>hit(u,v)),'furniture at '+[u,v]);
        for(const [a,c] of [[.36,0],[-.36,0],[0,.36],[0,-.36]])
          assert.ok(faces.some(face=>W.inside(face,u+a,v+c)),'missing floor at '+[u,v]);
      }
    }
  }
});
