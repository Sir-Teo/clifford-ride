import test from 'node:test';
import assert from 'node:assert/strict';
import {rig,clips,angle,boneCount} from './body-rig.mjs';
import {builds,parents} from '../body-motion.js';
import {residents} from '../residents.js';

const dt=1/60,dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const marks=s=>[0,5,7,8,9,11,12,13,15,16,19,20].map(j=>s.joint(j));

test('the joints fit the packed clips of every figure',()=>{
  // Both bones at a joint must carry it to the same place, in any pose.
  for(const r of residents){
    const c=clips(r.build,r.model),J=builds[r.build];
    let worst=0;
    for(let f=c.walk[0];f<=c.walk[0]+c.walk[1];f+=3)for(let j=1;j<boneCount;j++){
      const at=b=>{const o=(f*boneCount+b)*12;return [0,1,2].map(k=>{const q=o+k*4;return c.pose[q]*J[j*3]+c.pose[q+1]*J[j*3+1]+c.pose[q+2]*J[j*3+2]+c.pose[q+3]})};
      worst=Math.max(worst,dist(at(j),at(parents[j])));
    }
    assert.ok(worst<.006,`${r.id} ${worst}`);
  }
});

test('joints stay within human limits from standing to sprinting',()=>{
  for(const r of residents)for(const v of [0,1.1,2.2,3.5,5.4,7]){
    const s=rig(r.id);
    for(let i=0;i<180;i++){
      s.go(dt,v,v>6?{sprint:1,lean:0,wind:.5}:null);
      if(i<60)continue;
      for(const k of [0,1]){
        const knee=s.knee(k),elbow=s.elbow(k);
        assert.ok(knee>=0&&knee<140,`${r.id} ${v} knee ${knee}`);
        assert.ok(elbow<150,`${r.id} ${v} elbow ${elbow}`);
        // Bones keep their length.
        const a=14+4*k,J=s.J;
        assert.ok(Math.abs(dist(s.joint(a),s.joint(a+1))-dist([J[a*3],J[a*3+1],J[a*3+2]],[J[a*3+3],J[a*3+4],J[a*3+5]]))<2e-3);
      }
      const up=s.joint(5)[1]-s.joint(0)[1];
      assert.ok(up>.55*s.body.shape,`${r.id} ${v} upright ${up}`);
      assert.ok(Math.min(...s.soles().map(p=>p[1]))>-.03,`${r.id} ${v} sole`);
    }
  }
});

test('a planted shoe does not slide',()=>{
  for(const id of ['student','mum','kid','retiree'])for(const v of [1.1,1.8,2.2,4,5.4]){
    const s=rig(id);
    for(let i=0;i<120;i++)s.go(dt,v);
    let slip=0,n=0,last=null;
    for(let i=0;i<240;i++){
      const w=s.go(dt,v).soles().map(s.world);
      if(last)w.forEach((p,k)=>{if(p[1]<.012&&last[k][1]<.012){slip+=Math.hypot(p[0]-last[k][0],p[2]-last[k][2])/dt;n++}});
      last=w;
    }
    assert.ok(n>10);
    assert.ok(slip/n<.13,`${id} at ${v}: ${slip/n} m/s`);
  }
});

test('starting, running, jumping, landing and stopping join without a jolt',()=>{
  for(const id of ['student','mum','kid']){
    const s=rig(id),state={air:false,vy:0,landed:0,lean:0,sprint:0,wind:0};
    let v=0,last=null,worst=0,when='';
    const run=(name,frames,target,each)=>{
      for(let i=0;i<frames;i++){
        v+=(target-v)*(1-Math.exp(-dt*7));
        each?.(i);
        const now=marks(s.go(dt,v,state));
        if(last)now.forEach((p,k)=>{const d=dist(p,last[k]);if(d>worst){worst=d;when=name+' '+i}});
        last=now;
      }
    };
    run('stand',40,0);run('walk',70,1.8);run('run',70,5.4);
    run('jump',38,5.4,i=>{state.air=true;state.vy=3.2-9.8*i*dt});
    state.air=false;state.vy=0;state.landed=.7;
    run('land',40,5.4,()=>{state.landed=Math.max(0,state.landed-dt*3)});
    run('sprint',60,7,()=>{state.sprint=Math.min(1,state.sprint+dt*4)});
    state.sprint=0;
    run('stop',90,0);
    // A sprinting foot covers about .2 m of body space in a frame.
    assert.ok(worst<.27,`${id}: ${worst} in ${when}`);
  }
});

test('a harder landing crouches lower',()=>{
  const low=k=>{
    const s=rig('student'),m={air:true,vy:-3,landed:0};
    for(let i=0;i<30;i++)s.go(dt,0,m);
    m.air=false;
    let y=9;
    for(let i=0;i<30;i++){m.landed=k*Math.max(0,1-i/20);y=Math.min(y,s.go(dt,0,m).joint(0)[1])}
    return y;
  };
  const soft=low(.15),hard=low(1);
  assert.ok(hard<soft-.1&&hard>.45,`${soft} ${hard}`);
});

test('a child takes quicker and shorter steps',()=>{
  const a=rig('student'),b=rig('kid');
  for(let i=0;i<120;i++){a.go(dt,1.8);b.go(dt,1.8)}
  assert.ok(b.body.stride<a.body.stride*.9);
});
