import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {atEastApron,eastApronLift,wonderlandEast} from '../wonderland-east.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const boxes=[],quads=[],signs=[],solids=[],cylinders=[];
wonderlandEast({
  ground:W.ground,lin:W.lin,box:(...a)=>boxes.push(a),sign:(...a)=>signs.push(a),
  solid:(...a)=>solids.push(a),cyl:(...a)=>cylinders.push(a),
  buf:m=>({quad:(...a)=>quads.push([m,...a])})
},42.079);

test('福华路 looks west to the E sign, between Starbucks and the 2019 juice bar',()=>{
  const gate=signs.find(([t])=>t==='动感乐园 E 东门');
  assert.equal(gate[3],-749.25);
  assert.ok(signs.find(([t])=>t==='STARBUCKS COFFEE')[3]>gate[3]);
  assert.ok(signs.find(([t])=>t==='HIMAN JUICE')[3]<gate[3]);
  assert.ok(signs.every(([,x,,,a])=>Math.sin(a)>.99&&x>570.7));
  assert.equal(cylinders.length,3);
  assert.equal(quads.filter(([m])=>m==='streetWindow').length,4);
  const triangles=12*boxes.length+quads.length*2+cylinders.reduce((n,a)=>n+4*a[7],0);
  assert.ok(triangles<=1874);
});

test('the 2019 menu clears the offset juice-bar glass and both café badges share their labels',()=>{
  const cafes=signs.filter(([text])=>text==='HIMAN JUICE'||text==='STARBUCKS COFFEE');
  let area=0;
  for(const [text,,,,,w,h,options] of cafes){
    const arcs=[],labels=[];
    const g=new Proxy({arc:(...a)=>arcs.push(a),fillText:(...a)=>labels.push(a)},
      {get:(o,k)=>o[k]??(()=>{})});
    const width=Math.round(w*options.pixelsPerMetre),height=Math.round(h*options.pixelsPerMetre);
    area+=width*height;
    options.draw(g,width,height);
    assert.equal(labels[0][0],text);
    assert.ok(arcs[1][0]+arcs[1][2]<labels[0][1]-labels[0][3]/2);
  }
  assert.ok(area<=132055);
  const z=cafes.find(([text])=>text==='HIMAN JUICE')[3];
  const [,l,r]=quads.find(([m,a])=>m==='streetWindow'&&a[2]<z+4&&a[2]>z);
  const menu=quads.filter(([m,a])=>m==='plain'&&a[0]>=571.635&&a[0]<=571.67&&a[2]>z);
  assert.equal(menu.length,33);
  for(const [,a,b] of menu)assert.ok(a[2]<z+9.55/2&&b[2]>l[2]);
  const pulls=boxes.filter(([,,,u,w,h])=>Math.abs(u-z)<3&&w===.12&&h===1.02);
  assert.equal(pulls.length,2);
  for(const [,,,u] of pulls)assert.ok(u>r[2]&&u<(r[2]+l[2])/2);
});

test('five stone risers meet the player height even on the tapered returns',()=>{
  const z=-749.25;
  const faces=new Set();
  for(const [m,a,b,c,d,n] of quads){
    if(m==='white'&&n[0]===1&&a[2]>=z&&b[2]<z){
      assert.ok(Math.abs(c[1]-b[1]-.166)<1e-6);
      faces.add(a[0]);
    }
    if(m!=='pave'||n[1]!==1)continue;
    const mid=(a[0]+d[0])/2;
    for(const [x,y,v] of [a,b,c,d])
      assert.ok(Math.abs(y-W.ground(x,v)-eastApronLift(mid,v))<1e-6);
  }
  assert.equal(faces.size,5);
  assert.ok(Math.abs(eastApronLift(575,z)-.942)<1e-6);
  assert.equal(eastApronLift(586,z),.112);
  for(const [x,v] of [[569,z],[595,z],[580,-768],[580,-736]])assert.equal(eastApronLift(x,v),0);
});

test('the along-street walk, upper terrace and central approach all have clearance',()=>{
  const props=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const removed=props.filter(atEastApron);
  assert.deepEqual([0,1,2].map(k=>removed.filter(t=>t.k===k).length),[7,2,12]);
  assert.equal(removed.length,21);
  const clear=(x,z)=>{
    for(const [a,b,w,d] of solids)assert.ok(Math.abs(a-x)>w/2+.39||Math.abs(b-z)>d/2+.39);
  };
  for(let z=-764;z<=-738;z+=.1)for(const x of [576,585])clear(x,z);
  for(let x=571.37;x<=589;x+=.1)clear(x,-749.25);
});
