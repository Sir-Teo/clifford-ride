import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {fitCqu,cquSites} from '../cqu-site.js';
import {cquBlock} from '../cqu-block.js';
import {terraceSurvey,tileRepair} from '../cqu-roofs.js';
import {bquBlock} from '../bqu-block.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8')));
const sites=fitCqu(cquSites,W.ground);
const near=(x,y)=>Math.abs(x-y)<1e-6;

function inspect(s,mats={bquTile:{}}){
  const a=s.width/2,fits=[],lights=[],tiles=[],sheets=[],arches=[],steps=[],door=[],brows=[],boxes=[],slots=[];
  const top=s.floors*3.12;
  let triangles=0;
  function local([x,y,z]){
    return [x-s.x,y-s.base,(z-s.z-s.slope*(x-s.x))*s.side];
  }
  const buf=m=>({quad(A,B,C,D,n,uv,c,id){
    triangles+=2;
    assert.ok(near(Math.hypot(...n),1)&&c.every(Number.isFinite));
    const p=[A,B,C,D].map(local);
    for(const [u,y,v] of p){
      assert.ok(Math.abs(u)<a+.16&&v>=-.12&&v<=12.441);
      assert.ok(y>=s.foundation-s.base-.001&&y<=(s.pitched?7.98:11.33));
    }
    if(m==='tile'||m==='bquTile'&&(near(p[0][2]+p[2][2],23.326)||near(p[0][2]+p[2][2],23.766)))tiles.push(p);
    if(m==='metal'&&p.some(([,y])=>y>top+1.54)&&p.some(([,y])=>near(y,top)))sheets.push(p);
    if(m==='metal'&&p.every(([x,,v])=>near(Math.abs(x),.224)&&near(v,11.373)))slots.push(p);
    if(m==='dquTrim'||m==='bquTile'&&p.every(([,y,v])=>v>11.4&&y>2.7&&y<3.2)&&n[1]===0)brows.push(p);
    if(m==='foyer'||m==='metal'&&p.every(v=>near(v[2],10.826)))door.push(p);
    if(m==='dquPane'){
      assert.ok(uv.flat().every(u=>u>0&&u<.25));
      assert.ok(Number.isInteger(id)&&id>=0&&id<65535);
      const [x,y,z]=p[0],[X,Y]=p[2];
      lights.push({x:(x+X)/2,y:(y+Y)/2,v:z,n:s.side*n[2],id});
    }
    if(m==='bquTile'){
      const [x,y,z]=p[0],[X,Y]=p[2];
      if(near(Math.abs(x),a)&&near(X,x)&&near(z,10.86)&&near(p[1][2],0)||
         near(Math.abs(x),a)&&near(X,x)&&near(z,0)&&near(p[1][2],10.86)){
        steps.push({x,y:Math.min(y,Y),Y:Math.max(y,Y)});
      }
      if(n[1]<-.05&&p.some(v=>near(v[2],11.4)))arches.push(p);
    }
  }});
  const box=(m,x,y,z,w,h,d,c,yaw)=>{
    const [u,H,v]=local([x,y,z]);
    assert.ok(Math.min(w,h,d)>0&&c.every(Number.isFinite));
    assert.ok(near(yaw,-Math.atan(s.slope)));
    assert.ok(Math.abs(u)+w/2<=a+.14&&v+d/2<11.78&&v-d/2>-.12);
    assert.ok(H>=s.foundation-s.base-.001&&H+h<=(s.pitched?7.98:11.33));
    if(v+d/2>11&&H<2.41&&H+h>.01)assert.ok(Math.abs(u)-w*.5>=.77);
    boxes.push({m,u,H,v,w,h,d});
    triangles+=12;
  };
  cquBlock({mats,box,buf,rng:W.rng,lin:W.lin,fits},s);
  return {triangles,fits,tiles,sheets,lights,arches,door,steps,brows,boxes,slots};
}

test('C区 school-facing roofs keep east and west aligned across both sides of the court',()=>{
  let open=0,covered=0;
  const hatches=[],patches=[];
  for(const s of sites.filter(s=>s.n<=5)){
    const survey=terraceSurvey(s),repair=tileRepair(s);
    if(!survey&&!repair)continue;
    assert.ok(s.n>=2&&s.n<=5);
    const {boxes,sheets,tiles}=inspect(s);
    if(repair){
      const [side]=repair;
      patches.push(side*s.index);
      const clay=tiles.filter(p=>p.some(([,y])=>y>7.78));
      for(const [faces,d] of [[sheets,side],[clay,-side]]){
        assert.equal(faces.length,2);
        for(const face of faces){
          const us=face.map(([u])=>u*d);
          assert.ok(near(Math.min(...us),0)&&near(Math.max(...us),s.width/2));
        }
      }
      continue;
    }
    const hatch=boxes.find(b=>near(b.H,9.36)&&near(b.w,1.37));
    if(near(hatch.v,8.26))hatches.push(s.index);
    else assert.ok(near(hatch.v,5.36));
    const roofs=boxes.filter(b=>b.m==='metal'&&near(b.H,11.22)&&near(b.h,.09)&&near(b.d,9.36));
    for(const [mark,d] of [[survey.west,-1],[survey.east,1]]){
      if(mark==='?')continue;
      const half=roofs.filter(b=>b.u*d>b.w/2);
      assert.equal(half.length,mark==='.'?0:1);
      if(mark==='.')open++;
      else covered++;
    }
  }
  assert.equal(open,84);
  assert.equal(covered,33);
  assert.deepEqual(hatches,[34,39,44,49]);
  assert.deepEqual(patches,[-65,88,99,-133,162]);
});

test('C区 paired homes preserve all three stair variants, street glazing and service courts',()=>{
  let total=0;
  const variants=new Set();
  for(const s of sites){
    const {triangles,fits,tiles,lights,arches,door,steps,brows,boxes,slots}=inspect(s);
    // Include the condenser instances in the detail budget.
    total+=triangles+fits.length*186;
    const south=s.n>=17,slot=!s.pitched&&s.n>=3&&s.n<=8,top=s.floors*3.12;
    assert.equal(slots.length,slot?15:0);
    variants.add([s.pitched,s.side,south].join());
    assert.ok(door.some(p=>p.every(([u,,v])=>Math.abs(u)<.95&&(near(v,10.817)||near(v,10.826)))));
    assert.ok(tiles.some(p=>p.some(([,y,v])=>v>11.7&&y>2.4&&y<3)));
    assert.equal(tiles.some(p=>p.some(([,y])=>near(y,7.864))),s.pitched);
    assert.equal(boxes.some(b=>near(b.u,0)&&near(b.H,9.36)&&near(b.w,1.37)),!s.pitched);
    for(const d of [-1,1]){
      const next=d<0?s.westBase:s.eastBase;
      if(next==null||next<s.base)assert.ok(steps.some(p=>p.x*d>0&&near(p.Y,top)&&
        near(p.y,next==null?s.foundation-s.base:top+next-s.base)));
      const curve=arches.filter(p=>p[0][0]*d>0).flat();
      const levels=curve.map(p=>p[1]);
      if(slot)assert.equal(levels.length,0);
      else{
        assert.ok(Math.max(...levels)-Math.min(...levels)>.8);
        assert.ok(levels.every(y=>Math.floor(y/3.12)===(south||s.pitched?1:2)));
      }
      assert.equal(brows.some(p=>p.some(([u,y,v])=>u*d>1&&v>(slot?11.46:12.2)&&y<3.2)),!s.pitched);
      for(let j=0;j<s.floors;j++){
        const windows=lights.filter(p=>p.x*d>1&&Math.floor(p.y/3.12)===j);
        assert.ok(windows.some(p=>p.n>.99&&p.v>9&&p.v<11.4));
        assert.ok(windows.some(p=>p.n<-.99&&p.v<0));
      }
    }
    for(const [kind,x,y,z,angle] of fits){
      assert.equal(kind,3);
      const v=(z-s.z-s.slope*(x-s.x))*s.side;
      assert.ok(near(v,10.869)||near(v,-.011)||s.pitched&&near(v,11.339)&&near(x,s.x));
      assert.ok(Math.cos(angle)*v*s.side>0);
      assert.ok(y-s.base>0&&y-s.base<top);
    }
  }
  assert.equal(variants.size,6);
  assert.ok(total/sites.length<1200,total+' triangles across '+sites.length+' entrances');
});

test('one shared mosaic per scene and repeatable balcony and terrace details',()=>{
  let count=0;
  const env={mats:{},lin:W.lin,rng:W.rng,buf:()=>({quad(){}}),box(){},
    cv(w,h){assert.ok(w>0&&w===h);count++;return [{},{fillRect(){}}]},tx:()=>({})};
  for(const n of [1,6,9,14,20]){
    const s=sites.find(s=>s.n===n);
    cquBlock(env,s);
    assert.deepEqual(inspect(s),inspect(s));
  }
  // The wall is drawn by the shader, with no sheet of its own.
  assert.equal(count,0);
  assert.ok(env.mats.bquTile.customProgramCacheKey());
});

test('A/B/C walls share one material and batch key in either build order',()=>{
  const draws=[[bquBlock,W.D.aqu.sites[0]],[bquBlock,W.D.bqu.sites[0]],[cquBlock,sites[0]]];
  for(const sequence of [draws,draws.slice().reverse()]){
    let canvases=0;
    const env={mats:{},lin:W.lin,rng:W.rng,box(){},
      cv(){canvases++;return [{},{fillRect(){}}]},tx:()=>({})};
    for(const [build,site] of sequence){
      const used=new Set();
      build({...env,buf(m){used.add(m);return new W.Buf()}},site);
      assert.ok(used.has('bquTile'));
      assert.ok(!used.has('cquTile'));
    }
    assert.equal(canvases,0);
    assert.ok(env.mats.bquTile);
  }
});

test('seeded wear changes between homes without moving the grout grid',()=>{
  const collect=seed=>{
    const uv=[];
    cquBlock({mats:{bquTile:{}},lin:W.lin,rng:W.rng,box(){},
      buf:m=>({quad(a,b,c,d,n,tex){
        if(m==='bquTile'&&Math.abs(n[2])>.999&&Math.min(a[1],c[1])<sites[0].base)
          uv.push(...tex.flat());
      }})},{...sites[0],seed});
    return uv;
  };
  const a=collect(1),b=collect(66);
  assert.ok(a.length>0);
  assert.deepEqual(a,collect(1));
  assert.equal(a.length,b.length);
  assert.ok(a.some((v,i)=>!near(v,b[i])));
  assert.ok(a.every((v,i)=>near((v-b[i])*64,Math.round((v-b[i])*64))));
});

test('corner shading is local to a quad and preserves the room ID and UVs',()=>{
  const mesh=new W.Buf(),points=[[0,0,0],[1,0,0],[1,1,0],[0,1,0]];
  const uv=[[0,0],[1,0],[1,1],[0,1]],tint=[1,.5,.25],shade=[.25,.5,.75,1];
  for(const ramp of [shade,undefined])mesh.quad(...points,[0,0,1],uv,tint,65003,ramp);
  for(let i=0;i<8;i++){
    const expected=tint.map(c=>c*32768*(shade[i]??1));
    assert.deepEqual([...mesh.C.slice(i*4,i*4+4)],[...expected,65003]);
    assert.deepEqual([...mesh.U.slice(i*2,i*2+2)],uv[i%4]);
  }
});

test('C区 roof slab has continuous shading and texture across both mirrored faces',()=>{
  for(const s of sites.filter(s=>[2,9,17].includes(s.n)&&s.first&&!s.pitched)){
    const deck=new W.Buf();
    cquBlock({mats:{bquTile:{}},box(){},lin:W.lin,rng:W.rng,
      buf:m=>m==='lane'?deck:{quad(){}}},s);
    const points=new Map();
    assert.ok(deck.nv>4);
    for(let i=0;i<deck.nv;i++){
      const x=deck.P[3*i],z=deck.P[3*i+2],key=x+','+z;
      const y=deck.P[3*i+1]-s.base,v=(z-s.z-s.slope*(x-s.x))*s.side;
      const edge=Math.abs(x-s.x)>s.width/2-.01||v<.01||v>10.85;
      const tex=[...deck.U.slice(i*2,i*2+2)],C=deck.C[i*4];
      assert.ok(Math.abs(y-9.36)<1e-4&&deck.N[i*4+1]>126);
      if(points.has(key))assert.deepEqual(points.get(key),{edge,tex,C});
      points.set(key,{edge,tex,C});
    }
    const tones=edge=>[...points.values()].filter(p=>p.edge===edge).map(p=>p.C);
    assert.ok(tones(false).length&&tones(true).length);
    assert.ok(Math.max(...tones(true))<Math.min(...tones(false)));
  }
});

test('shirts stay above the balcony sills and behind the arches on both streets',()=>{
  for(const road of [261,686])for(const side of [-1,1]){
    let total=0;
    for(const s of sites.filter(s=>s.road===road&&s.side===side)){
      const mesh=new W.Buf();
      cquBlock({mats:{bquTile:{}},box(){},lin:W.lin,rng:W.rng,
        buf:m=>m==='cloth'?mesh:{quad(){}}},s);
      for(let i=0;i<mesh.nv;i++){
        const y=mesh.P[i*3+1]-s.base,x=mesh.P[i*3]-s.x;
        const z=side*(mesh.P[i*3+2]-s.z-s.slope*x);
        assert.ok(y>4&&y<9&&y%3.12>.905&&y%3.12<2.95);
        assert.ok(z>9.31&&z<11.15&&Math.abs(x)>1.04);
      }
      total+=mesh.nv;
    }
    assert.ok(total>0&&total%8===0);
  }
});

test('only exposed loggia floors and inner parapets remain in the 590 sections',()=>{
  let open=0,closed=0,backs=0;
  for(const s of sites){
    const glass=[],floors=[],parapets=[],walls=[];
    const buf=m=>({quad(A,B,C,D){
      const p=[A,B,C,D],v=p.map(([x,,z])=>(z-s.z-s.slope*(x-s.x))*s.side);
      const side=Math.sign(A[0]+C[0]-2*s.x),level=Math.floor(((A[1]+C[1])/2-s.base+.001)/3.12);
      const key=side*(level+1);
      if(m==='dquPane'){
        if(near(v[0],9.334))glass.push(key);
        if(near(v[0],11.135))closed++;
      }
      if(m==='pave'&&near(Math.min(...v),9.31)&&near(Math.max(...v),11.4))floors.push(key);
      if(v.every(t=>near(t,11.107)))parapets.push(key);
      if(v.every(t=>near(t,9.31)))walls.push(side);
    }});
    cquBlock({mats:{bquTile:{}},box(){},lin:W.lin,rng:W.rng,buf},s);
    assert.deepEqual(floors,glass);
    assert.deepEqual(parapets,glass);
    assert.deepEqual(walls,[...new Set(glass.map(Math.sign))]);
    open+=glass.length;
    backs+=walls.length;
  }
  assert.deepEqual([open,closed,backs],[1321,2035,902]);
});
