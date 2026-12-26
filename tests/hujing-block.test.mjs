import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {hujingBlock} from '../hujing-block.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8')));
const sites=W.D.hujing.sites,mats={};
const close=(x,y)=>Math.abs(x-y)<1e-6;

// Record only the details under test. Exercise all the sloping party
// walls and both orientations without building another world mesh.
function inspect(s){
  const fits=[],panes=[],tiles=[],steps=[],rails=[],boxes=[],doors=[];
  const a=s.width/2;
  let triangles=0;
  const local=([x,y,z])=>[x-s.x,y-s.base,(z-s.z-s.slope*(x-s.x))*s.side];
  function buf(m){
    return {quad(A,B,C,D,n,uv,c,id){
      triangles+=2;
      assert.ok(close(Math.hypot(...n),1));
      if(m==='tile')tiles.push([A,B,C,D].map(local));
      if(m==='yueGuard')rails.push(local(A[1]<D[1]?A:D));
      if(m==='foyer')doors.push(local(A));
      if(m==='dquPane'){
        assert.ok(Number.isInteger(id)&&id>=0&&id<65535);
        assert.ok(uv.flat().every(t=>t>0&&t<.25));
        const [x,y,z]=local(A),[X,Y]=local(C);
        panes.push({u:(x+X)/2,y:(y+Y)/2,v:z,n:n[2]*s.side,id});
      }
      if(m==='hujingTile'||m==='plain'){
        const [x,y,z]=local(A),[X,Y]=local(C);
        if(close(Math.abs(x),a)&&close(x,X)&&close(z,4.05))steps.push({x,y:Math.min(y,Y),Y:Math.max(y,Y)});
      }
    }};
  }
  function box(m,x,y,z,w,h,d,c,angle){
    const [u,H,v]=local([x,y,z]);
    assert.ok(Math.min(w,h,d)>0&&c.every(Number.isFinite));
    assert.ok(close(angle,-Math.atan(s.slope)));
    assert.ok(Math.abs(u)+w*.5<=a+.13&&v-d*.5>-.24&&v+d*.5<8.36);
    assert.ok(H>=s.foundation-s.base-.001&&H+h<=12.75);
    if(H<2.2&&H+h>.01&&v+d/2>7.92)assert.ok(Math.abs(u)-w/2>=.75);
    boxes.push(m);
    triangles+=12;
  }
  hujingBlock({box,buf,rng:W.rng,lin:W.lin,ground:W.ground,mats,fits},s);
  return {triangles,tiles,rails,panes,fits,steps,doors,boxes};
}

test('both orientations preserve four occupied tiers, the stepped fronts and the open service slot',()=>{
  let total=0;
  const variants=new Set();
  for(const s of sites){
    const {tiles,rails,panes,triangles,fits,steps,doors}=inspect(s);
    variants.add(s.type+s.side);
    total+=triangles;
    for(const side of [-1,1]){
      const free=side<0?s.first:s.last;
      const delta=(side<0?s.westBase:s.eastBase)-s.base;
      if(free||delta<0)assert.ok(steps.some(p=>p.x*side>0&&close(p.Y,12)&&
        close(p.y,free?0:12+delta)));
      for(let j=0;j<4;j++){
        const lights=panes.filter(p=>p.u*side>0&&Math.floor(p.y/3)===j);
        assert.ok(lights.some(p=>p.n>.99&&close(p.v,5.472)));
        assert.ok(lights.some(p=>p.n>.99&&p.v>7&&p.v<7.43));
        assert.ok(lights.some(p=>p.n<-.99&&p.v<0));
        if(j)for(const v of [7.06,8.22])assert.ok(rails.some(([u,y,d])=>
          u*side>0&&close(y,j*3+.51)&&Math.abs(v-d)<.06));
      }
    }
    for(const [kind,x] of fits){
      assert.equal(kind,3);
      assert.ok(x<s.x?s.first:s.last);
    }
    assert.ok(doors.some(([u,,v])=>Math.abs(u)<.76&&v>7.7&&v<8.22));
    assert.ok(tiles.length);
    for(const tile of tiles)for(const [u,y,v] of tile){
      assert.ok(Math.abs(u)<=s.width*.32&&v>5&&v<8);
      assert.ok(v>7?y<12:y>12.5);
    }
  }
  assert.equal(variants.size,6);
  assert.ok(total<1_600_000,total+' triangles');
});

test('the mosaic is shared and the same seed reproduces all fittings and room IDs',()=>{
  let canvasCount=0;
  const env={mats:{},rng:W.rng,lin:W.lin,ground:W.ground,
    cv(w,h){canvasCount++;assert.ok(w>0&&w===h);return [{},{fillRect(){}}]},
    tx:()=>({}),box(){},buf:()=>({quad(){}})};
  for(const s of sites.slice(0,3))hujingBlock(env,s);
  assert.equal(canvasCount,1);
  assert.ok(env.mats.hujingTile.map);
  for(const type of ['S','M','L']){
    const s=sites.find(site=>site.type===type&&site.first);
    assert.deepEqual(inspect(s),inspect(s));
  }
});
