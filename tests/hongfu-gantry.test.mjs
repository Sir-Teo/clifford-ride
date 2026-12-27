import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {hongfuRoute} from '../hongfu-route.js';
import {hongfuGantry} from '../hongfu-gantry.js';

W.setData(data);
const route=hongfuRoute(data,W.ground);
const close=(a,b)=>Math.abs(a-b)<.001;
function build(compact){
  const boxes=[],posts=[],signs=[],buffers={},mats={},words=[];
  const g={fillText:t=>words.push(t),scale(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},
    fill(){},stroke(){},fillRect(){}};
  const site={ground:W.ground,lin:W.lin,mats,box:(...p)=>boxes.push(p),cyl:(...p)=>posts.push(p),
    sign:(...p)=>signs.push(p),buf:m=>buffers[m]??=new W.Buf(),cv:(w,h)=>[{w,h},g],tx:c=>c};
  hongfuGantry(site,route,compact);
  return {signs,boxes,posts,buffers,mats,words,g};
}

test('Hongfu inscriptions face the descending lanes above all five square projector brackets',()=>{
  const {signs,boxes}=build(false);
  const q=route.sample(route.entry),left=-q.v,right=q.u;
  const titles=signs.filter(([t])=>t);
  assert.deepEqual(titles.map(([t])=>t.replaceAll(' ','')),['鸿福隧道','GrandTunnel']);
  for(const [,x,y,z,yaw,w,h] of titles){
    assert.ok(close(Math.sin(yaw),-q.u)&&close(Math.cos(yaw),-q.v));
    assert.ok(close(x,q.x-q.u*.025)&&close(z,q.z-q.v*.025));
    assert.ok(y-h/2>q.y+5.3&&y+h/2<W.ground(x,z)+1);
    assert.ok(w<6.4);
  }
  assert.ok(titles[0][2]>titles[1][2]);
  const supports=boxes.filter(([,x,y,z,w])=>w===.136&&Math.hypot(x-q.x,z-q.z)<4);
  assert.equal(supports.length,5);
  for(const [i,[,x,y,z]] of supports.entries())
    assert.ok(close((x-q.x)*left+(z-q.z)*right,1.285*(i-2)));
});

test('both lanes read 客车专用 in order and follow the 5% descending bed',()=>{
  for(const compact of [true,false]){
    const {mats,words,signs,buffers,g}=build(compact);
    assert.deepEqual(words,['用','专','车','客']);
    const {P,U,nv}=buffers.hongfuText;
    assert.equal(nv,8);
    assert.equal(mats.hongfuText.map.w,compact?96:144);
    for(let i=0;i<nv;i++){
      const q=route.nearest(P[i*3],P[i*3+2]);
      assert.ok(q.s>13&&q.s<24&&Math.abs(P[i*3+1]-q.y-.012)<.001);
      assert.ok(i<4?q.o<-.86:q.o>.86);
      assert.ok(U[i*2+1]?q.s>23:q.s<14);
    }
    const [,x,,z,yaw,w,,draw]=signs.find(([s])=>!s);
    const pole=route.nearest(x,z);
    assert.ok(close(pole.s,23.8)&&close(pole.o,3.4));
    assert.ok(Math.abs(Math.cos(yaw+pole.h)*w/2)<.2);
    draw.draw(g,100,134);
    assert.deepEqual(words.slice(4),['慢','5%','陡坡','慢行']);
  }
});

test('mast, green mesh and warning stripes stay above the walls and leave the lanes clear',()=>{
  for(const compact of [true,false]){
    const {boxes,posts,buffers}=build(compact);
    const clearance=(x,y,z)=>{
      const q=route.nearest(x,z);
      assert.ok(q);
      if(Math.abs(q.o)<3.18)assert.ok(y-q.y>=4.85,String([q.s,q.o,y-q.y]));
      assert.ok(Math.abs(q.o)<3.625);
    };
    for(const [,x,y,z,w,h,d,,yaw] of boxes){
      for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])
        clearance(x+a*Math.cos(yaw)+b*Math.sin(yaw),y,z-a*Math.sin(yaw)+b*Math.cos(yaw));
    }
    for(const [,x,y,z,r] of posts){
      const q=route.nearest(x,z);
      for(const a of [-r,r])clearance(x-q.v*a,y,z+q.u*a);
    }
    for(const key of ['white','metal']){
      const {P,nv}=buffers[key];
      for(let i=0;i<nv;i++){
        const [x,y,z]=P.subarray(i*3,i*3+3),q=route.nearest(x,z);
        if(key==='white'&&Math.abs(q.o)<2.6){
          assert.ok(q.s>=23.99&&q.s<29&&Math.abs(y-q.y-.012)<.003,String([q.s,y-q.y]));
        }else clearance(x,y,z);
      }
    }
    const mast=posts.find(([,x,y,z,r])=>r===.11);
    const q=route.nearest(mast[1],mast[3]);
    assert.ok(close(q.o,-3.4)&&close(q.s,route.length-8));
    assert.ok(boxes.filter(([,x,y,z,w,h])=>h===1.89&&w===.094).length>38);
  }
});
