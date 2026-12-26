import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {towerFace} from '../mingwang-tower.js';
import {crownHeights,plazaLevel,forecourtTrees,forecourt,mingwangBlocked,shopRings} from '../mingwang-site.js';
import {makeForecourt} from '../mingwang-forecourt.js';
import {parkingShade} from '../parking-shade.js';

W.setData(data);
W.prepRoads();

test('all five crowns have continuous façades and guard panels above the shop lintels',()=>{
  for(const [id,metres]of Object.entries(crownHeights)){
    const p=W.pts(data.buildings[id][4]),base=Math.max(...p.map(q=>W.ground(...q)))+.25;
    const top=base+metres-11.6;
    let windows=0,guards=0,peak=0;
    const buf=m=>({quad(a,b,c,d,n,uv,color){
      const low=Math.min(a[1],b[1],c[1],d[1]);
      assert.ok([a,b,c,d,n,uv,color].flat(2).every(Number.isFinite));
      assert.ok(Math.abs(Math.hypot(...n)-1)<1e-6);
      if(m==='mingWindows'){
        windows++;
        assert.ok(uv.flat().every(v=>v>0&&v<1));
        assert.ok(c[1]<=top+.001);
      }
      if(m==='mingBalcony')guards++;
      if(+id>=105&&['mingWindows','mingBalcony'].includes(m))
        assert.ok(low>plazaLevel+11.5,'balcony protrudes through retail frontage');
      peak=Math.max(peak,a[1],b[1],c[1],d[1]);
    }});
    for(const [i,a]of p.entries())
      towerFace({buf,rng:W.rng,lin:W.lin},+id,i,a,p[(i+1)%p.length],base-4,base,top,1.4);
    assert.ok(windows>750&&guards>150);
    assert.ok(Math.abs(peak-(top+1.4))<.001);
  }
});

test('the paved approach keeps the middle of the road clear and the new trees in their beds',()=>{
  const obstacles=[];
  const noop=()=>{};
  makeForecourt({patch:noop,box:noop,buf:()=>({quad:noop}),cyl:noop,rng:W.rng,
    ground:W.ground,lin:W.lin,solid:(x,z,w,d)=>obstacles.push([x,z,w,d])});
  for(const [x,z,w,d]of obstacles){
    for(const a of [-.5,.5])for(const b of [-.5,.5])
      assert.ok(W.roadGap(x+w*a,z+d*b)>.7,[x,z]);
  }
  for(const [x,z,k] of data.items){
    if(k<=2&&forecourt.some(p=>W.inside(p,x/10,z/10)))
      assert.ok(mingwangBlocked({x:x/10,z:z/10,k}),[x,z]);
  }
  for(const t of forecourtTrees){
    assert.ok(forecourt.some(p=>W.inside(p,t.x,t.z)));
    assert.ok(!shopRings.some(p=>W.inside(p,t.x,t.z)));
    assert.ok(obstacles.some(([x,z])=>x===t.x&&z===t.z));
    assert.ok(t.x<641||t.x>698);
  }
});

test('contact shade tapers to zero on all sides and stays aligned with the support plane',()=>{
  const [geo,mat]=parkingShade(),{data,width,height}=mat.map.image;
  const a=(x,z)=>data[4*(x+z*width)+3];
  assert.equal(mat.depthWrite,false);
  assert.equal(mat.transparent,true);
  for(let x=0;x<width;x++)assert.equal(a(x,0)+a(x,height-1),0);
  for(let z=0;z<height;z++)assert.equal(a(0,z)+a(width-1,z),0);
  assert.ok(a(width/2,height/2)>110);
  assert.ok(a(72,141)>a(72,122));
  geo.computeBoundingBox();
  assert.ok(geo.boundingBox.min.y>.015&&geo.boundingBox.max.y<.03);
  geo.dispose();mat.map.dispose();mat.dispose();
});

test('5座 has one number centred on the double doors and one raised name fascia',async()=>{
  const {mingwangLobby}=await import('../mingwang-podium.js');
  const plates=[],signs=[],blocks=[];
  const x=665.1,z=-632.7,name='5座';
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  mingwangLobby({ground:W.ground,box:(...q)=>blocks.push(q),sign:(...q)=>signs.push(q),
    buf:m=>({quad:(...q)=>plates.push([m,...q])})},{x,z,name},new Map([[name,uv]]));
  assert.equal(signs.length,1);
  const [[label,X,y,Z]]=signs;
  assert.equal(label,'祈福名望天下');
  assert.equal(X,x);
  assert.ok(Math.abs(Z-z-1.11)<.01);
  assert.equal(plates.length,1);
  const [[m,a,b,c,d,normal,cell]]=plates;
  assert.equal(m,'blockNumber');
  assert.equal((a[0]+b[0])/2,x);
  assert.equal(cell,uv);
  assert.deepEqual(normal,[0,0,1]);
  assert.ok(c[1]<y-1.25&&d[2]>Z+2);
  for(const [,X,Y,Z,w,h,t] of blocks){
    assert.ok(w>0&&h>0&&t>0&&Number.isFinite(Y)&&W.roadGap(X,Z+t*.5)>1);
    if(w>.12&&Y<W.ground(x,z)+2&&Math.abs(x-X)<w*.5-.01)
      assert.ok(Y+h<=W.ground(x,z)+.5||Z+t*.5<z+.27,'blocked central doorway');
  }
});
