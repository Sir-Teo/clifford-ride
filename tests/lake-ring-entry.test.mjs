import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {entryRise,fireWalk,ringEntry,ringFurniture,moveRingVerge,paveRingEntry} from '../lake-ring-entry.js';
import {lakeFloor,lakePaving} from '../lake-walk.js';
W.setData(data);
W.prepRoads();

test('the south fan reaches 714 from the raised kerb without displacing traffic',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const solids=[];
  ringFurniture({ground:W.ground,buf:()=>new W.Buf(),lin:W.lin,box(){},cyl(){},solid:(...args)=>solids.push(args)});
  moveRingVerge(items);
  assert.ok(solids.length>=7);
  const [x,z]=W.roads[714].p.at(-1);
  for(const t of items)assert.ok(!ringEntry(t.x,t.z),[t.x,t.z].join());
  for(let i=0;i<=62;i++){
    const v=z+(865.58-z)*i/62;
    for(const a of [x-.76,x,x+.76]){
      assert.ok(lakePaving(a,v));
      const h=lakeFloor(a,v,W.ground,18.31)-W.ground(a,v);
      assert.ok(h>=.11&&h<=.269);
      for(const [u,b,w,d] of solids)
        assert.ok(Math.abs(a-u)>w/2+.6||Math.abs(v-b)>d/2+.6);
    }
  }
});

test('the apron has two distinct lids, diagonal cone bands and a clear walk behind the parked car',()=>{
  const boxes=[],solids=[],buffers={};
  ringFurniture({ground:W.ground,lin:W.lin,buf:m=>buffers[m]??=new W.Buf(),
    box:(...q)=>boxes.push(q),cyl(){},solid:(...q)=>solids.push(q)});
  const {white,hedge}=buffers;
  const floor=boxes.find(q=>q[7]==='#101f37');
  const lid=boxes.find(q=>q[7]==='#285481');
  const rim=W.ground(floor[1],floor[3])+entryRise(floor[3])+.935;
  assert.ok(Math.abs(lid[2]+(1+Math.cos(lid[10]))*lid[5]/2-rim)<.01);
  assert.ok(Math.abs(lid[1]-Math.sin(lid[10])*lid[5]/2-floor[1]-.305)<.01);
  assert.ok(floor[2]+floor[5]<rim-.32);
  assert.ok(white.ni/3<=144&&hedge.ni/3<=40);
  assert.equal(boxes.filter(([,,,,,,,c])=>c==='#101f37').length,1);
  assert.equal(boxes.filter(([,,,,,,,c])=>c==='#396997').length,1);
  for(const x of [274.72,282.21]){
    let slants=0;
    for(let j=0;j<white.nv*3;j+=12){
      if(Math.abs(white.P[j]-x)>.2)continue;
      if(Math.abs(white.P[j+1]-white.P[j+4])>.04)slants++;
    }
    assert.equal(slants,24);
  }
  for(let j=0;j<hedge.nv*3;j+=3){
    const [x,y,z]=hedge.P.subarray(j,j+3);
    assert.ok(Number.isFinite(y)&&z<863.5&&!ringEntry(x,z));
  }
  for(const [x,z,w,d] of solids)assert.ok(Math.abs(z-864.55)>d/2+.42);
});

test('the western marker is narrower with a high numeral and the car nose clears the plate',()=>{
  const panels={},obstacles=[],plates=[];
  ringFurniture({ground:W.ground,lin:W.lin,buf:(m,x,z)=>{
    if(m==='plain'&&(z===861.57||z===862.37))m='bins';
    if(m==='plain'&&z===865.97)m='rubber';
    return panels[m]??=new W.Buf();
  },
    box:(...a)=>plates.push(a),solid:(...a)=>obstacles.push(a),cyl(){}});
  const [west,east]=plates.filter(a=>a[5]===.42);
  assert.ok(west[4]<east[4]);
  for(const [,x,,z,w] of [west,east])assert.equal(obstacles.find(q=>q[0]===x&&q[1]===z)[2],w);
  const {plain,white}=panels;
  assert.ok(plain.ni/3<=16);
  let numeral=0,nose=false;
  for(let i=0;i<plain.nv*3;i+=3){
    const [x,y,z]=plain.P.subarray(i,i+3);
    if(x<275&&y>west[2]+.2){
      assert.ok(Math.abs(x-west[1])<west[4]/2&&z>west[3]+west[6]/2);
      numeral++;
    }
  }
  assert.ok(numeral>=12);
  for(let i=0;i<white.nv*3;i+=3)if(white.P[i]>285.23+.385)nose=true;
  assert.ok(nose);
});

test('the fire passage joins both roads inside the estate with the centre pair of posts clear',()=>{
  const estate=W.pts(data.estate[0]),signs=[],solids=[];
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  moveRingVerge(items);
  for(const {x,z,k} of items)if(k<3)assert.equal(fireWalk(x,z),0);
  ringFurniture({ground:W.ground,lin:W.lin,buf:()=>new W.Buf(),box(){},cyl(){},
    sign:(...q)=>signs.push(q),solid:(...q)=>solids.push(q)});
  assert.deepEqual(signs[0][0],['消防通道','禁止停车']);
  const posts=solids.filter(([,z])=>z===877.93);
  assert.equal(posts.length,4);
  assert.ok(posts[2][0]-posts[1][0]-posts[1][2]>1);
  assert.equal(fireWalk(279.83,876.66),.26);
  assert.equal(fireWalk(281,917.08),.13);
  for(let z=876.7;z<917.08;z+=.2){
    let width=0;
    for(let x=277;x<285;x+=.1){
      const h=fireWalk(x,z);
      if(!h)continue;
      assert.ok(W.inside(estate,x,z)&&lakePaving(x,z));
      assert.ok(Math.abs(lakeFloor(x,z,W.ground,18.31)-W.ground(x,z)-h)<.0001);
      width+=.1;
    }
    assert.ok(width>=2.3);
  }
});

test('both rows point toward the ring road with no collapsed triangles or bare gaps',()=>{
  const lane=new W.Buf(),other=new W.Buf();
  let samples=0;
  paveRingEntry({ground:(x,z)=>{samples++;return W.ground(x,z)},lin:W.lin,buf:m=>m==='lane'?lane:other});
  assert.ok(samples<=177);
  const {P,I,C,ni,nv}=lane;
  assert.equal(ni/3,48);
  assert.ok(nv<=80);
  const rows=[0,0];
  let area=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=Array.from(I.slice(i,i+3),k=>P.slice(3*k,3*k+3));
    const A=((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]))/2;
    assert.ok(A>.07);
    area+=A;
    for(const [x,y,z] of [a,b,c]){
      assert.ok(fireWalk(x,z)>0);
      assert.ok(Math.abs(y-W.ground(x,z)-fireWalk(x,z)-.014)<.0001);
    }
    if(C[4*I[i]]>16000){
      assert.ok(a[2]<b[2]&&b[2]===c[2]);
      assert.ok(Math.abs(a[0]-(b[0]+c[0])/2)<.0001);
      rows[Number(a[2]>879)]++;
    }
  }
  assert.deepEqual(rows,[8,8]);
  assert.ok(Math.abs(area-3.68*1.31)<.001);
});

test('each band closes around four corners and the cone cap sits on the final band',()=>{
  const cones={};
  ringFurniture({ground:W.ground,lin:W.lin,box(){},cyl(){},solid(){},buf:(m,x,z)=>{
    if(z!==865.97)return new W.Buf();
    cones[x]??={};
    return cones[x][m]??=new W.Buf();
  }});
  for(const x of [274.72,282.21]){
    const {white:b,plain:p}=cones[x];
    assert.equal((b.ni+p.ni)/3,74);
    const point=(mesh,i)=>mesh.P.slice(i*3,i*3+3);
    for(let i=0;i<7;i++)for(let j=0;j<4;j++){
      const a=i*16+j*4,next=i*16+(j+1)%4*4;
      assert.deepEqual(point(b,a+1),point(b,next));
      assert.deepEqual(point(b,a+2),point(b,next+3));
      if(!i)assert.deepEqual(point(b,a),point(p,j*4+3));
      if(i<6)assert.deepEqual(point(b,a+3),point(b,a+16));
      else assert.deepEqual(point(b,a+3),point(p,16+j*4));
    }
    const top=point(p,32);
    assert.ok(Math.abs(top[1]-point(p,16)[1]-.124)<.0001);
    assert.ok(Math.abs(top[1]-W.ground(x,865.97)-.86)<.0001);
  }
});
