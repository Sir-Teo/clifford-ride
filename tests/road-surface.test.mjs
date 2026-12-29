import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import {setSurface,ground,grid,cause} from '../road-surface.js';

const terrain={step:12,nx:2,nz:2,H:Float32Array.of(3,4,5,6)};
const bounds=[-2350,2350,-1900,1870];

// Check the candidate ranges against the original exhaustive projection.
function check(x,z){
  let y=grid(x,z);
  for(const c of cause){
    if(x<=c.x0||x>=c.x1||z<=c.z0||z>=c.z1)continue;
    if(c.bank){y=Math.max(y,c.bank.height(x,z));continue}
    for(let i=1;i<c.p.length;i++){
      const a=c.p[i-1],b=c.p[i],dx=b[0]-a[0],dz=b[1]-a[1];
      const t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);
      if(t<-.15||t>1.15)continue;
      const k=Math.max(0,Math.min(1,t));
      if(Math.hypot(x-a[0]-dx*k,z-a[1]-dz*k)<=c.w)
        y=Math.max(y,a[2]+(b[2]-a[2])*k);
    }
  }
  assert.equal(ground(x,z),y,`height at ${x}, ${z}`);
}

test('all four causeways preserve the original grades at band edges, bends and margins',()=>{
  setSurface(terrain,bounds,data.cause);
  assert.equal(cause.length,4);
  for(const {w,p,x0,x1,z0,z1} of cause){
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1];
      for(const t of [-.15,0,.5,1,1.15])for(const d of [-w,0,w]){
        const f=d/Math.hypot(dx,dz);
        check(a[0]+t*dx+f*dz,a[1]+t*dz-f*dx);
      }
    }
    for(let x=bounds[0];x<=x1;x+=16)if(x>=x0)
      for(let z=z0;z<=z1;z+=2)for(const dx of [-1e-8,0,1e-8])check(x+dx,z);
  }
});

test('overlapping and folded spans retain the highest deck and reset cleanly',()=>{
  setSurface(terrain,bounds,[[2,[[-31,0,12],[43,0,14],[43,.5,20],[-31,.5,21]]],
    [4,[[0,-5,30],[0,5,32]]]]);
  for(let x=-34;x<=46;x+=.25)for(let z=-6;z<=6;z+=.5)check(x,z);
  assert.equal(ground(0,0),31);
  setSurface(terrain,bounds,[]);
  assert.equal(ground(0,0),grid(0,0));
});

test('local corrections still reach all four outer edges of their combined extent',()=>{
  const patch={offset:()=>2};
  setSurface({...terrain,porches:[patch,patch,patch],star:patch,garden:patch},bounds);
  for(const [x,z] of [[-1329.99,110],[-70.01,-567.99],[-1100,595.99]])
    assert.equal(ground(x,z),grid(x,z)+2);
});
