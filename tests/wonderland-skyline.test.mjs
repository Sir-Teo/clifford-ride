import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import {Triangle,Vector3} from '../lib/three.module.min.js';
import {lin,rng,pts} from '../world.js';
import {schoolFace,wonderlandSkyline} from '../wonderland-skyline.js';
import {shoppingCentre} from '../architecture.js';

const surfaces=[];
for(let id=926;id<=949;id++){
  const p=pts(data.buildings[id][4]);
  p.forEach((a,i)=>{
    const b=p[(i+1)%p.length];
    if(schoolFace(id,i,a,b))surfaces.push([id,i,a,b]);
  });
}

test('eleven towers expose the expected faces toward the field, 18街, inner court and southern street',()=>{
  assert.deepEqual(surfaces.map(([id,i])=>[data.buildings[id][3],i]),
    [['13座',2],['13座',3],['14座',0],['14座',1],
     ['22座',2],['22座',3],['21座',0],['21座',3],['23座',0],['23座',1],
     ['20座',0],['20座',2],['20座',7],['19座',0],['19座',1],['25座',10],['24座',0],['24座',1],['24座',10],
     ['10座',0],['10座',2],['10座',7],['9座',0],['9座',1]]);
  for(const [id,i,a,b] of surfaces){
    assert.ok(b[0]>a[0]&&Math.abs(b[1]-a[1])<.5||b[1]>a[1]&&Math.abs(b[0]-a[0])<.5);
    assert.ok(!schoolFace(id,i,b,a));
    assert.ok(!schoolFace(id,(i+1)%4,a,b));
    assert.ok(!schoolFace(id,i,a,[b[0],b[1]+.1]));
  }
});

test('the lower lobby stays clear and the two tall vents step above each twin block',()=>{
  const base=42.079-shoppingCentre.parapet+shoppingCentre.finish+shoppingCentre.threshold;
  const roof=base+31*3.1+1.4;
  for(const [id,i,a,b] of surfaces){
    const quads=[],seeds=new Set();
    const buf=m=>({quad:(...args)=>quads.push([m,...args])});
    wonderlandSkyline({buf,lin,rng},id,i,a,b,base,3.1,31,1.4);
    const u=b[0]-a[0],v=b[1]-a[1],length=Math.hypot(u,v);
    const front=u>17,side=v>15;
    let tall=0,short=0,guards=0;
    for(const [m,A,B,C,D,N,uv,col,seed] of quads){
      assert.ok([A,B,C,D,N,uv,col].flat(2).every(Number.isFinite));
      const [a0,b0,c0,d0,n]=[A,B,C,D,N].map(p=>new Vector3(...p));
      for(const t of [new Triangle(a0,b0,c0),new Triangle(a0,c0,d0)]){
        assert.ok(t.getNormal(new Vector3()).dot(n)>0,`reversed ${m} at ${A}`);
      }
      if(m==='glass'){assert.ok(Number.isInteger(seed));seeds.add(seed)}
      for(const [x,y,z] of [A,B,C,D]){
        const d=((z-a[1])*u-(x-a[0])*v)/length;
        const s=((z-a[1])*v+(x-a[0])*u)/length;
        assert.ok(s>=-1e-5&&s<=length+.00001);
        assert.ok(d<1.31&&d>=-3.81);
        assert.ok(y>base+2.9&&y<roof+4.83);
      }
      if((id===932&&A[2]< -636.8||id===929&&A[2]< -755.2)&&i===0){
        // Both pairs meet at the western return. Projecting detail here
        // would pierce its wall at the shared part of the west face.
        assert.equal(m,'plain');
        assert.ok(Math.abs(A[0]-a[0])<.01);
      }
      if(m==='foyer'&&C[1]<roof)guards++;
      if(m==='foyer'&&C[1]>roof+4)tall++;
      if(m==='foyer'&&C[1]>roof&&C[1]<roof+4)short++;
    }
    if(front){
      assert.equal(tall,u<30?1:2);
      assert.equal(short,2*tall);
      assert.ok(seeds.size>=tall*3);
      assert.ok(guards>=30*tall);
    }else if(side){
      assert.equal(tall+short,0);
      const stair=id>=928&&id<=932;
      assert.equal(guards,stair?30:0);
      const joined=id===929||id===932;
      assert.equal(seeds.size,joined?1:stair?2:3);
    }else{
      assert.equal(tall,0);
      assert.equal(short,2);
      assert.equal(guards,30);
      assert.equal(seeds.size,3);
    }
    assert.ok(quads.length<2250);
  }
});

test('distant glazing stays ahead of its solid back wall at grazing angles',()=>{
  for(const [id,i,a,b] of surfaces){
    const u=b[0]-a[0],v=b[1]-a[1],length=Math.hypot(u,v);
    const local=([x,y,z])=>[((x-a[0])*u+(z-a[1])*v)/length,y,((z-a[1])*u-(x-a[0])*v)/length];
    const plaster=[],glass=[];
    const buf=m=>({quad:(A,B,C,D,N)=>{
      if(m!=='plain'&&m!=='glass')return;
      const [l,y,d]=local(A),[h,Y]=local(C);
      if(N[2]*u-N[0]*v<length-.001)return;
      (m==='glass'?glass:plaster).push([l,h,y,Y,d]);
    }});
    wonderlandSkyline({buf,lin,rng},id,i,a,b,41.25,3.1,31,1.4);
    for(const [l,h,y,Y,d] of glass){
      const x=(l+h)/2,z=(y+Y)/2;
      // Sample the window centre, ignoring overlapping sills and fins.
      const walls=plaster.filter(([L,H,a,A,D])=>L<x&&x<H&&a<z&&z<A&&D<d);
      assert.ok(walls.length>0);
      const gap=d-Math.max(...walls.map(w=>w[4]));
      assert.ok(gap>.159,`tower ${id} edge ${i} glass clearance ${gap}`);
    }
  }
});

test('the 24座 and 25座 slit windows face the notch beside paired open balconies',()=>{
  for(const [id,i,a,b] of surfaces.filter(([id,i])=>id===940||id===941&&i===1)){
    const narrow=[],rails=[];
    const buf=m=>({quad:(A,B)=>{
      if(m==='glass'&&Math.abs(B[0]-A[0]-1.7)<.001)narrow.push(A);
      if(m==='rail')rails.push(A);
    }});
    wonderlandSkyline({buf,lin,rng},id,i,a,b,41.25,3.1,31,1.4);
    assert.equal(narrow.length,30);
    assert.equal(rails.length,60);
    assert.ok(narrow.every(([x])=>id===940?x>528&&x<529:x>518&&x<520));
    assert.ok(rails.every(([x])=>id===940?x>536&&x<546:x>503&&x<513));
  }
});

test('compact balconies and screens follow the 24 surveyed edges with no extra building sheets',async()=>{
  const {default:roofs}=await import('../data/compact.json',{with:{type:'json'}});
  const {compactWonderland}=await import('../compact-wonderland.js');
  const {schoolPlan}=await import('../wonderland-skyline.js');
  const matched=[],screens=[];
  let quads=0,innerQuads=0,outerPair=0,south=0;
  for(const t of roofs){
    const solid=[],windows=[];
    const batch=out=>({quad:(...a)=>{out.push(a);quads++}});
    const edge=compactWonderland(t,batch(windows),batch(solid),lin);
    if(!edge)continue;
    const {id}=schoolPlan(t.p);
    for(let i=0;i<t.p.length;i++){
      const before=quads;
      if(!edge(i,t.lo))continue;
      if(id===940||id===941&&i===1){
        south+=quads-before;
        const slit=windows.find(([a,b])=>Math.abs(b[0]-a[0]-1.7)<.001);
        assert.ok(slit&&(id===940?slit[0][0]<529:slit[0][0]>518));
      }
      matched.push([id,i]);
      const copy=structuredClone(t);
      copy.p[i][0]+=.01;
      assert.equal(schoolPlan(copy.p),undefined);
    }
    if(id===928||id===929)innerQuads+=windows.length+solid.length;
    if(id===930||id===932)outerPair+=windows.length+solid.length;
    const roof=t.top;
    for(const [a,b,c,d,n,uv,col] of [...windows,...solid]){
      assert.ok([a,b,c,d,n,uv,col].flat(2).every(Number.isFinite));
      assert.ok(a[1]>=t.lo&&c[1]<=roof+4.52);
      if(Math.abs(c[1]-roof-4.47)<.001&&a[1]===roof&&n[2]>.99)
        screens.push([id,...[a[0],b[0]]]);
    }
    for(const [a,b,c,d,n,uv,col,seed] of windows){
      // Two more storeys over the low front of the podium.
      const rows=uv[2][1];
      assert.ok(rows===30||rows===32&&a[2]>-656,[rows,a].join());
      assert.ok(Math.abs(a[1]+3.1*rows+1.4-roof)<1e-5);
      assert.equal(seed&15,0);
      assert.ok([0,2].includes((uv[0][0]+(seed>>4))%4));
    }
    assert.equal(compactWonderland({...t,floors:32}),undefined);
  }
  assert.deepEqual(matched.sort(),surfaces.map(([id,i])=>[id,i]).sort());
  assert.equal(screens.length,14);
  assert.ok(south<=36);
  assert.equal(innerQuads,outerPair);
  assert.ok(innerQuads<=77);
  assert.ok(quads-innerQuads-south<=242,'original street faces stay within the cost of the generic window and roof fins');
});
