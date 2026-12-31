import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {hujingCover} from '../hujing-survey.js';
import {hujingLook} from '../hujing-ride.js';
import {hujingBlock} from '../hujing-block.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8')));
const sites=W.D.hujing.sites,mats={hujingTile:{}};
const close=(x,y)=>Math.abs(x-y)<1e-6;

// Record only the details under test. Exercise all the sloping party
// walls and both orientations without building another world mesh.
function inspect(s){
  const fits=[],panes=[],tiles=[],decks=[],shelters=[],racks=[],steps=[],rails=[],boxes=[],doors=[];
  const sills=[],cheeks=[],jambs=[];
  let soffit=false;
  const a=s.width/2;
  let triangles=0;
  const local=([x,y,z])=>[x-s.x,y-s.base,(z-s.z-s.slope*(x-s.x))*s.side];
  function buf(m){
    return {quad(A,B,C,D,n,uv,c,id){
      triangles+=2;
      assert.ok(close(Math.hypot(...n),1));
      if(m==='hujingSheet'||m==='hujingSlab'){
        assert.ok(n[1]>.98);
        const pts=[A,B,C,D].map(local);
        for(const [u,y,v] of pts){
          assert.ok(Math.abs(u)<=a+.0001&&v>-.0001&&v<6.901);
          assert.ok(m==='hujingSheet'?y>12.74&&y<14.1:close(y,12));
        }
        (m==='hujingSheet'?shelters:decks).push(pts);
      }
      if(m==='tile')tiles.push([A,B,C,D].map(local));
      if(m==='white'){
        const [u,y,v]=local(A),[U,Y,V]=local(C);
        if(close(Math.abs(u),s.width*.31+.014)&&close(u,U)){
          assert.ok(n[0]*u>0);
          cheeks.push([A,B,C,D].map(local));
        }
        if(close(y,11.976)&&close(Y,y)&&Math.abs(V-v)>.33&&n[1]<-.99)soffit=true;
      }
      if(m==='dquTrim'){
        const [u,y,v]=local(A),[U,Y]=local(C);
        if(close(v,7.472)){
          assert.ok(n[2]*s.side>.99&&Math.abs(Y-y)>.1&&Math.abs(Y-y)<.12);
          sills.push([(u+U)/2,Math.min(y,Y)]);
        }
      }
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
        if(close(Math.abs(Y-y),2.01)){
          const [,,Z]=local(C);
          if(close(z,Z))assert.equal(m,'hujingTile');
          jambs.push({l:Math.min(x,X),r:Math.max(x,X),lo:Math.min(z,Z),hi:Math.max(z,Z),y:Math.min(y,Y),n});
        }
        if(close(Math.abs(x),a)&&close(x,X)&&close(z,4.05))steps.push({x,y:Math.min(y,Y),Y:Math.max(y,Y)});
      }
    }};
  }
  function box(m,x,y,z,w,h,d,c,angle){
    const [u,H,v]=local([x,y,z]);
    assert.ok(Math.min(w,h,d)>0&&c.every(Number.isFinite));
    assert.ok(close(angle,-Math.atan(s.slope)));
    assert.ok(Math.abs(u)+w*.5<=a+.13&&v-d*.5> -1.2&&v+d*.5<8.36);
    if(close(v,-.592)&&close(w,.512))racks.push(u);
    if(v-d*.5<-.24){
      assert.ok((u<0?s.first:s.last)&&H>=3.26&&Math.abs(u)>a-.75);
    }
    assert.ok(H>=s.foundation-s.base-.001);
    if(H+h>12.75&&close(v,-1.061))assert.ok(H+h<=13.06&&w<.15);
    else if(H+h>12.75)assert.ok(H>=11.999&&H+h<14.1&&v+d/2<5.28&&
      (m==='metal'||(m==='plain'&&close(v,.54)&&w<.2)));
    if(H<2.2&&H+h>.01&&v+d/2>7.92)assert.ok(Math.abs(u)-w/2>=.75);
    boxes.push(m);
    triangles+=12;
  }
  hujingBlock({box,buf,rng:W.rng,lin:W.lin,ground:W.ground,mats,fits},s);
  return {triangles,tiles,decks,shelters,racks,rails,panes,fits,steps,doors,boxes,sills,soffit,cheeks,jambs};
}

test('both orientations preserve four occupied tiers, the stepped fronts and the open service slot',()=>{
  let total=0;
  const variants=new Set();
  for(const s of sites){
    const {tiles,racks,rails,panes,triangles,fits,steps,doors,sills,soffit,cheeks,jambs}=inspect(s);
    assert.ok(soffit);
    assert.equal(jambs.length,48);
    for(const side of [-1,1])for(let j=0;j<4;j++){
      const tier=jambs.filter(p=>close(p.y,3*j+.51)&&p.l*side>0);
      for(const x of [s.width*.32,s.width*.44-.122]){
        const l=side>0?x:-x-.122,r=l+.122;
        assert.ok(tier.some(p=>close(p.l,l)&&close(p.r,r)&&close(p.lo,7.43)&&p.n[2]*s.side>.99));
        for(const u of [l,r])assert.ok(tier.some(p=>close(p.l,u)&&close(p.r,u)&&
          close(p.lo,6.9)&&close(p.hi,7.43)&&p.n[0]*(u===l?-1:1)>.99));
      }
    }
    assert.equal(cheeks.length,2);
    assert.equal(sills.length,16);
    variants.add(s.type+s.side);
    total+=triangles;
    for(const side of [-1,1]){
      const end=cheeks.find(ps=>ps[0][0]*side>0);
      for(const [,h,v] of tiles[0]){
        assert.ok(end.some(([,y,z])=>close(v,z)&&close(y,h+.02)));
      }
      const free=side<0?s.first:s.last;
      const delta=(side<0?s.westBase:s.eastBase)-s.base;
      if(free||delta<0)assert.ok(steps.some(p=>p.x*side>0&&close(p.Y,12)&&
        close(p.y,free?0:12+delta)));
      for(let j=0;j<4;j++){
        for(const height of [.38,2.52])
          assert.ok(sills.some(([u,y])=>u*side>0&&close(y,3*j+height)));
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
    for(const side of [-1,1]){
      const rear=fits.filter(([,x,,z])=>(x-s.x)*side>0&&(z-s.z-(x-s.x)*s.slope)*s.side<-.32);
      const shelves=racks.filter(x=>x*side>0);
      assert.equal(shelves.length,(side<0?s.first:s.last)?6:0);
      assert.ok(2*rear.length<=shelves.length);
    }
    assert.ok(doors.some(([u,,v])=>Math.abs(u)<.76&&v>7.7&&v<8.22));
    assert.ok(tiles.length);
    for(const tile of tiles)for(const [u,y,v] of tile){
      assert.ok(Math.abs(u)<=s.width*.32&&v>5&&v<8);
      assert.ok(v>7?y<12:y>12.5);
    }
  }
  assert.equal(variants.size,6);
  assert.ok(total<1_040_000,total+' triangles');
});

test('the open slabs follow the stepped walls and only mapped panels rise over the decks',()=>{
  for(const s of sites){
    const {shelters,decks}=inspect(s);
    const area=decks.reduce((sum,pts)=>{
      const [[x,,z],,[X,,Z]]=pts;
      return sum+Math.abs((X-x)*(Z-z));
    },0);
    assert.ok(close(area,s.width*(5.79*.62+6.9*.3+4.05*.08)));
    for(const hand of [-1,1]){
      const b=hujingCover(s,hand),tops=shelters.filter(p=>p[0][0]*hand>0);
      if(['open','unknown'].includes(b.kind)){
        assert.equal(tops.length,0);
        continue;
      }
      assert.equal(tops.length,1);
      for(const [x,y,z] of tops[0]){
        assert.ok(close(Math.abs(x-b.u),b.width/2));
        assert.ok(close(Math.abs(z-b.v),b.depth/2));
        assert.ok(x*hand>1.7&&Math.abs(x)<s.width*.45&&z>.93&&z<5.32);
        if(z>b.v)assert.ok(y<tops[0].find(p=>p[2]<b.v)[1]);
      }
    }
  }
});

test('the orbit starts above the covered terraces near the 12th Street turn',()=>{
  const {x,z,d,p,focus,minD}=hujingLook('#hujingroofs');
  assert.equal(hujingLook('#hujing'),undefined);
  assert.ok(W.ground(x,z)+focus+Math.sin(Math.min(.22,p))*minD>W.ground(x,z)+14.8);
  assert.ok(d>minD&&sites.some(s=>Math.hypot(s.x-x,s.z-z)<9&&
    [-1,1].some(h=>hujingCover(s,h).kind==='pale')));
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

test('a single opaque back joins the two flats without covering the service court',()=>{
  for(const s of sites){
    let backs=0;
    const buf=m=>({quad(a,b,c,d,n,uv){
      if(m!=='hujingTile'||Math.abs(a[1]-c[1])<11.99)return;
      const p=[a,b,c,d];
      if(!p.every(([x,,z])=>close(z,s.z+(x-s.x)*s.slope)))return;
      const xs=p.map(([x])=>x-s.x),ys=p.map(([,y])=>y-s.base);
      assert.ok(close(Math.min(...xs),-s.width/2)&&close(Math.max(...xs),s.width/2));
      assert.ok(close(Math.min(...ys),0)&&close(Math.max(...ys),12));
      assert.ok(n[2]*s.side<-.99);
      assert.ok(close(Math.max(...uv.map(([u])=>u))*3.2,s.width));
      backs++;
    }});
    hujingBlock({...W,box(){},mats,fits:[],buf},s);
    assert.equal(backs,1);
  }
});
