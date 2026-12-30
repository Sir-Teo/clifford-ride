import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {mingjiaModel,mingjiaBlocked,mingjiaMap,mingjiaLift,makeMingjia} from '../mingjia.js';

W.setData(data);
W.prepRoads();
const {mingjia}=W.D;
const sin=Math.sin(21.3*Math.PI/180),cos=Math.cos(21.3*Math.PI/180);
const p=(u,v)=>[960+u*cos-v*sin,-572+u*sin+v*cos];
const near=(a,b,eps=.002)=>assert.ok(Math.abs(a-b)<=eps,a+' vs '+b);

test('the three-level placeholder is preserved as source and replaced only at this surveyed site',()=>{
  const d=mingjiaModel(data);
  assert.equal(d.buildings,data.buildings);
  assert.equal(d.mingjia.old,data.buildings[5365]);
  assert.equal(mingjia.old,W.D.buildings[5365]);
  assert.equal(mingjiaModel(d),d);
  assert.equal(data.mingjia,undefined);
  assert.deepEqual(mingjia.plan,d.mingjia.plan);
  assert.deepEqual(mingjia.plan.map(b=>b[1]),[3,2,1,2]);
  const buildings=data.buildings.slice(),old=buildings[5365].slice();
  buildings[5365]=old;
  old[4]=old[4].slice();
  old[4][0]++;
  for(const raw of [{...data,buildings},{...data,pois:[]},{...data,roads:[]}]){
    assert.equal(mingjiaModel(raw),raw);
  }
});

const mesh={},parts=[],signs=[],solid=[],posts=[],walls=[],tops=[];
const plants=makeMingjia({walls,tops,buf:k=>mesh[k]??=new W.Buf(),lin:W.lin,ground:W.ground,
  box:(...a)=>parts.push(a),solid:(...a)=>solid.push(a),sign:(...a)=>signs.push(a),
  cyl:(...a)=>posts.push(a)},mingjia);
function *edges(ring){
  for(const [i,[x,z]] of ring.entries()){
    const [X,Z]=ring[(i+1)%ring.length],steps=Math.ceil(Math.hypot(X-x,Z-z)/.3);
    for(let j=0;j<steps;j++)yield [x+(X-x)*j/steps,z+(Z-z)*j/steps];
  }
}
test('four independent roof plans clear the roads and leave the play courts open',()=>{
  assert.equal(tops.length,4);
  for(const [i,t] of tops.entries()){
    const b=mingjia.plan[i];
    assert.ok(t.mingjia&&t.floors===b[1]&&t.top>t.lo+3*t.floors);
    assert.deepEqual(t.p,W.pts(b[4]));
    assert.ok(b[4].every(Number.isInteger));
    for(const q of edges(t.p)){
      assert.ok(W.roadGap(...q)>5);
      assert.ok(tops.every(s=>s===t||!W.inside(s.p,...q)));
      assert.ok(mingjiaBlocked({x:q[0],z:q[1]}));
    }
  }
  for(const q of [p(-5,-8),p(6,19),p(35,-16)])assert.ok(tops.every(t=>!W.inside(t.p,...q)));
  for(const poly of [...mingjiaMap.decks,...mingjiaMap.courts,...mingjiaMap.beds]){
    for(const q of edges(poly))assert.ok(W.roadGap(...q)>2.12);
  }
  assert.ok(walls.length>80&&walls.every(w=>w.length===4&&w.every(Number.isFinite)));
  for(const [x,z,X,Z] of walls){
    assert.ok(W.roadGap(x,z)>3&&W.roadGap(X,Z)>3);
  }
});

test('the powder blue entrance faces west, with two name bands and gridded teaching windows',()=>{
  assert.equal(signs.length,2);
  assert.equal(solid.length,3);
  const [binX,binZ]=solid[2];
  assert.ok(Math.hypot(binX-solid[1][0],binZ-solid[1][1])>.63);
  assert.ok(Math.hypot(binX-p(-37.08,-17.5)[0],binZ-p(-37.08,-17.5)[1])>3.7);
  for(const [name,x,y,z,a] of signs){
    assert.equal(name,'祈福名家幼儿园');
    near((z+572)*cos-(x-960)*sin,-17.5,.1);
    near(Math.sin(a),-cos,.004);
    near(Math.cos(a),-sin,.004);
    assert.ok(y<tops[0].top);
  }
  assert.ok(Math.hypot(solid[0][0]-solid[1][0],solid[0][1]-solid[1][1])>6);
  for(const [,x,y,z,w,h,d] of parts){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
    assert.ok(y+h<=tops[0].top+.001);
  }
  const glass=mesh.dquPane;
  assert.ok(glass.nv>720);
  const keys=new Set();
  for(let j=0;j<glass.nv;j+=4)keys.add(glass.C[j*4+3]);
  assert.ok(keys.size>=185);
  let tris=parts.length*12+posts.reduce((n,a)=>n+4*a[7],0);
  for(const b of Object.values(mesh)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    tris+=b.ni/3;
  }
  assert.ok(tris<19000,String(tris));
});

test('three window rows face the lower street without adding an upper storey',()=>{
  const glass=mesh.dquPane,levels=new Set();
  for(let j=0;j<glass.nv*3;j+=12){
    const [x,y,z]=glass.P.subarray(j,j+3);
    const v=(z+572)*cos-(x-960)*sin;
    if(v>43.9&&v<44.3)levels.add(Math.floor(y));
  }
  assert.deepEqual([...levels].sort(),[48,51,55]);
  near(tops[3].top,50.64+2*3.64+.83);
});

test('all terraces clear the slope and the entrance route follows each tread',()=>{
  const h=(x,z)=>W.ground(x,z)+mingjiaLift(x,z,W.ground);
  const treads=parts.filter(a=>a[4]===6&&a[6]===.31);
  assert.equal(treads.length,21);
  let y=tops[0].lo;
  for(const [,x,b,z,,H] of treads){
    near(h(x,z),b+H);
    assert.ok(y-b-H>.12&&y-b-H<.17);
    y=b+H;
  }
  const low=h(...p(-23.4,-44.52));
  assert.ok(y-low>.12&&y-low<.17);
  for(const u of [-26,-23,-21])near(h(...p(u,-44.52)),low,.008);
  const decks=mingjiaMap.decks;
  for(let u=-46.5;u<46;u+=.48)for(let v=-49;v<30;v+=.48){
    const q=p(u,v);
    if(decks.some(t=>W.inside(t,...q)))assert.ok(mingjiaLift(...q,W.ground)>.065);
  }
  for(const q of [p(-53,0),p(43,44),p(-45,0),p(0,-52)])assert.equal(mingjiaLift(...q,W.ground),0);
  for(const t of plants){
    assert.ok(mingjiaBlocked(t));
    assert.ok(W.roadGap(t.x,t.z)>6);
    assert.ok(tops.every(s=>!W.inside(s.p,t.x,t.z)));
    if(t.k===2)near(mingjiaLift(t.x,t.z,W.ground)+.31,t.lift);
  }
});

test('the north stair landing turns west with a level path to the doors',()=>{
  const route=[[-23.4,-35.3],[-40,-35.3],[-40,-17.5],[-36.9,-17.5]];
  for(let j=1;j<route.length;j++){
    const [a,b]=route[j-1],[A,B]=route[j];
    for(let i=0;i<=100;i++){
      const [x,z]=p(a+(A-a)*i/100,b+(B-b)*i/100);
      near(W.ground(x,z)+mingjiaLift(x,z,W.ground),47.2);
      for(const [u,v,U,V] of walls){
        const dx=U-u,dz=V-v;
        const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
        assert.ok(Math.hypot(x-u-dx*t,z-v-dz*t)>.45);
      }
    }
  }
});

test('the mural stays on the southwest bevel with no glazing through it',()=>{
  const [[x,z],[X,Z]]=tops[3].p.slice(1,3);
  const len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len;
  function onFace(b){
    let count=0;
    for(let i=0;i<3*b.nv;i+=3){
      const a=b.P[i]-x,c=b.P[i+2]-z,u=a*dx+c*dz,t=c*dx-a*dz;
      if(u>.05&&u<len-.05&&t>.02&&t<.2&&b.P[i+1]>47.3&&b.P[i+1]<57.8)count++;
    }
    return count;
  }
  assert.ok(onFace(mesh.plain)>=50);
  assert.equal(onFace(mesh.dquPane),0);
});

test('the two west signs reuse their canvases for the side and crown marks',()=>{
  let pixels=0;
  for(const [name,,,,,w,h,{draw,pixelsPerMetre:k}] of signs){
    const arcs=[],letters=[],bands=[];
    draw({clearRect(){},scale(){},beginPath(){},stroke(){},
      arc:(...p)=>arcs.push(p),fillRect:(...p)=>bands.push(p),
      fillText:(...p)=>letters.push(p)},w*k,h*k);
    const [x,y,r]=arcs[0],[[left,top,width,height]]=bands;
    assert.ok(x-r>0&&y-r>0&&x+r<w&&y+r<h);
    assert.equal(letters.map(([s])=>s).join(''),name);
    if(h>1){
      near(x,w/2);
      assert.ok(y+r<letters[0][2]-.38);
    }else assert.ok(x+r<letters[0][1]-.3);
    assert.ok(left>0&&left+width<w&&top+height<h&&top>letters[0][2]);
    pixels+=Math.round(w*k)*Math.round(h*k);
  }
  assert.ok(pixels<=Math.round(5.79*110)*84+Math.round(6.29*110)*103);
});
