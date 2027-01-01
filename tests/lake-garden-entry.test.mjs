import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {boothCycle,boothStep,boothVerge,gardenEntry,gardenApron,gardenBridge} from '../lake-garden-entry.js';

W.setData(data);
W.prepRoads();

test('booth 55 and the BBQ Garden marker keep the walk, bridge and avenue clear',()=>{
  const solids=[],boxes=[],labels=[],text=[],discs=[];
  gardenEntry({ground:W.ground,lin:W.lin,buf:()=>new W.Buf(),box:(...a)=>boxes.push(a),cyl(){},
    solid:(...a)=>solids.push(a),sign:(title,x,y,z,angle,w,h,style)=>{
      labels.push(title);
      if(style.draw){
        assert.equal(style.bg,undefined);
        assert.ok(w*style.pixelsPerMetre*h*style.pixelsPerMetre<26000);
        style.draw({save(){},restore(){},scale(){},translate(){},rotate(){},fillRect(){},
          beginPath(){},arc:(x,y,r)=>discs.push([x,y,r]),fill(){},fillText:t=>text.push(t)},121,209);
      }
    }});
  assert.equal(solids.length,2);
  assert.ok(labels.includes('55'));
  assert.equal(text.join(''),'烧烤园BBQ Garden');
  assert.equal(labels.length,2);
  assert.deepEqual(discs,[[75,19,15],[75,19,13]]);
  assert.ok(boxes.length<22);
  for(const [x,z,w,d,a] of solids)for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
    const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
    for(const i of [620,713,717]){
      const r=W.roads[i];
      for(let j=1;j<r.p.length;j++)
        assert.ok(segmentDistance(X,Z,r.p[j-1],r.p[j])>r.w*.5+.1,[X,Z,i]);
    }
  }
});

test('the garden step clears the door and gives way to the higher 620 pavement',()=>{
  const plants=data.items.filter(([x,z,k])=>k===2&&Math.abs(x-5490)<30&&Math.abs(z-5940)<12);
  let moved=0;
  for(const [x,z,k] of plants){
    const t={x:x/10,z:z/10,k};
    boothVerge(t);
    if(t.x!==x/10||t.z!==z/10)moved++;
    assert.ok(Math.hypot(t.x-550.34,t.z-594.7)>1.65);
    assert.ok(Math.hypot(t.x-546.88,t.z-595.18)>1);
  }
  assert.equal(moved,4);
  const r=W.roads[620],i=r.p.findIndex(([x,z])=>x===550.9&&z===575.4);
  for(let x=549.74;x<551.5;x+=.01){
    const z=594.7-(x-550.34)*.326;
    assert.equal(boothStep(x,z),segmentDistance(x,z,r.p[i-1],r.p[i])>=r.w/2+2.1);
  }
});

test('55 faces the avenue next to the two window panes below the sloping beacon roof',()=>{
  const surface=new W.Buf(),boxes=[];
  let plate,beacon;
  gardenEntry({ground:()=>0,lin:W.lin,buf:()=>surface,solid(){},
    box:(...a)=>boxes.push(a),cyl:(...a)=>{beacon=a},
    sign:(title,...a)=>{if(title==='55')plate=a}});
  const [,x,y,z,w,,d,,a]=boxes.find(([m,,,,w])=>m==='white'&&w===1.43);
  const C=Math.cos(a),S=Math.sin(a);
  const local=(X,Y,Z)=>[(X-x)*C-(Z-z)*S,Y-y+.04,(X-x)*S+(Z-z)*C];
  const [u,b,v]=local(...plate);
  assert.ok(u>w/2&&u<w/2+.02&&b>1.99&&v>.45+plate[4]/2&&v<d/2-plate[4]/2);
  assert.equal(plate[3],a+Math.PI/2);
  let slopes=0,panes=0,divider=0;
  const paper=[];
  for(let i=0;i<surface.nv;i+=4){
    const q=Array.from({length:4},(_,j)=>local(...surface.P.subarray(3*(i+j),3*(i+j)+3)));
    if(q[0][1]>2.4&&q[0][1]<2.45){
      assert.ok(q.slice(2).every(([u,b,v])=>Math.hypot(u,v)<.16&&Math.abs(b+.142-beacon[2])<.001));
      slopes++;
    }
    if(q.every(([u])=>Math.abs(u-.783)<.001)&&q[2][1]-q[0][1]>1){
      assert.ok(q.every(([,,v])=>v>-.093&&v<-.052));
      divider++;
    }
    if(q.every(([u,b,v])=>u>.78&&b>.88&&b<.93&&v<-.2))paper.push(q);
    if(q.every(([u])=>Math.abs(u-.774)<.001)&&q[2][1]-q[0][1]>1)panes++;
  }
  assert.equal(slopes,4);
  assert.equal(panes,2);
  assert.equal(divider,1);
  assert.equal(paper.length,2);
  const [sheet,fold]=paper;
  assert.deepEqual(sheet[1],fold[0]);
  assert.deepEqual(sheet[2],fold[3]);
  assert.ok(sheet[0][1]>.905&&sheet[1][1]>sheet[0][1]);
  assert.ok(fold[0][0]>.859&&fold[1][1]<.905);
  assert.ok(boxes.length*12+surface.ni/3<=180);
});

test('two covers are flush with the sloping apron and clear of the bridge lane',()=>{
  const plain=new W.Buf(),iron=new W.Buf(),ring=W.pts(data.estate[0]);
  gardenApron({ground:W.ground,buf:k=>({plain,iron})[k],lin:W.lin});
  assert.equal(iron.nv,8);
  assert.equal((plain.ni+iron.ni)/3,50);
  for(let i=0;i<iron.nv;i++){
    const [x,y,z]=iron.P.subarray(i*3,i*3+3);
    assert.ok(W.inside(ring,x,z)&&boothStep(x,z));
    assert.ok(Math.abs(y-W.ground(x,z)-.159)<.001);
    assert.ok(segmentDistance(x,z,[495,607.2],[558.5,597.8])>3.2);
  }
  for(let x=544;x<550;x+=.08)assert.ok(boothStep(x,607.2-(x-495)*9.4/63.5-3.7));
});

test('parked cycle sits between the marker and booth with both tyres on the grass',()=>{
  const metal=new W.Buf();
  let footprint;
  boothCycle({ground:W.ground,buf:()=>metal,box(){},solid:(...args)=>footprint=args});
  const [x,z,w,d,a]=footprint,c=Math.cos(a),s=Math.sin(a);
  for(const h of [-w/2,w/2])for(const b of [-d/2,d/2]){
    const X=x+c*h+s*b,Z=z-s*h+c*b;
    assert.ok(W.inside(W.pts(data.estate[0]),X,Z));
    assert.equal(boothStep(X,Z),false);
    assert.ok((X-546.88)*Math.cos(.917)-(Z-595.18)*Math.sin(.917)>.755/2);
    assert.ok((X-549.92)*Math.cos(.315)-(Z-593.41)*Math.sin(.315)<-.83);
  }
  for(const u of [-.563,.563]){
    const X=x+c*u,Z=z-s*u,Y=W.ground(X,Z);
    let min=Infinity;
    for(let i=0;i<metal.nv;i++){
      const k=i*3,P=metal.P;
      min=Math.min(min,Math.hypot(P[k]-X,P[k+1]-Y,P[k+2]-Z));
    }
    assert.ok(min<.017,'tyre contact '+min);
  }
});

test('717 infill follows the kerbs, meets the bright rails and leaves the drive clear',()=>{
  const bars=new W.Buf(false),walls=[],posts=[];
  gardenBridge({...W,walls,details:{batch:m=>{assert.equal(m,'metal');return bars}},
    box:(m,x,y,z,w,h)=>{if(w===.081)posts.push([x,y+h,z])},
    beam(){},V:(...p)=>p,cyl(){}});
  assert.equal(posts.length,32);
  for(const [x,y,z] of posts)assert.ok(y>W.ground(x,z)+1.3);
  assert.equal(bars.nv,60*8);
  assert.equal(bars.ni/3+posts.length*12,624);
  for(let i=0;i<bars.nv;i++){
    const [x,y,z]=bars.P.slice(3*i,3*i+3);
    const line=walls[i<bars.nv/2?0:2];
    assert.ok(segmentDistance(x,z,line.slice(0,2),line.slice(2))<.015);
    const height=y-W.ground(x,z);
    if(i%4<2)assert.ok(height>.135&&height<.15);
    else assert.ok(Math.abs(height-1.221)<.02);
  }
});
