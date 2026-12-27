import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,inside,lin} from '../world.js';
import {eastPad,fourth,third,second,first,plazaLevel} from '../mingwang-site.js';
import {makeMingwangCourt} from '../mingwang-court.js';
import {makeMingwangLinks,linkRings,escalatorRing,escalatorBCRing} from '../mingwang-links.js';

const boxes=[],walls=[],night=[],mats={},buffers={};
const site={box:(...q)=>boxes.push(q),buf:m=>buffers[m]??=new Buf(),lin,walls,mats,night};
makeMingwangLinks(site);
const close=(a,b)=>Math.abs(a-b)<1e-5;
const between=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v));

test('four overhead links terminate on the mapped commercial buildings',()=>{
  assert.equal(linkRings.length,4);
  for(const [i,[a,b,c,d]] of linkRings.entries()){
    const [start,end]=[[eastPad,fourth],[fourth,third],[third,second],[second,first]][i];
    assert.ok(close(Math.hypot(a[0]-d[0],a[1]-d[1]),4.1));
    for(const [p,q] of [[a,b],[d,c]]){
      assert.ok(inside(start,...between(p,q,-.001)));
      assert.ok(inside(end,...between(p,q,1.001)));
    }
    assert.ok(!inside(start,...between(a,c,.5))&&!inside(end,...between(a,c,.5)));
  }
});

test('each glass wall has a single reflection spanning all panes, leaving space at the escalator',()=>{
  const {nv,P,N,C,U,I,ni}=buffers.courtGlass;
  assert.ok(mats.courtGlass.transparent&&mats.courtGlass.opacity<.6&&!mats.courtGlass.depthWrite);
  assert.ok(!boxes.some(([m])=>m==='foyer'));
  for(const [i,[a,b,c,d]] of linkRings.entries()){
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(const v of [-1,1]){
      const side=[];
      for(let j=0;j<nv;j++){
        const x=P[j*3],y=P[j*3+1],z=P[j*3+2],u=U[2*j];
        const [X,Z]=between(between(a,b,u),between(d,c,u),.5+v*1.94/4.1);
        if(Math.hypot(x-X,z-Z)>.001)continue;
        assert.ok(y>=38.67&&y<=42.86);
        const dot=((d[0]-a[0])*N[4*j]+(d[1]-a[1])*N[4*j+2])/(4.1*127);
        assert.ok(v*dot>.99,'normal faces out of the bridge');
        if(i%2&&v>0)assert.ok(u*L<3.461||u*L>6.939);
        side.push({u,blue:C[j*4+2]});
      }
      assert.ok(side.length>20);
      const peak=f=>Math.max(...side.filter(({u})=>f(u)).map(p=>p.blue));
      const edge=peak(u=>u===0||u===1);
      assert.ok(edge>0&&peak(u=>u>.25&&u<.75)>2*edge);
    }
  }
  for(let k=0;k<ni;k+=3){
    if(P[3*I[k]+1]<38.67)continue; // Escalator guard panels share this buffer.
    const us=[0,1,2].map(j=>U[2*I[k+j]]);
    assert.ok(Math.max(...us)-Math.min(...us)<.17,'glass crosses an opening');
  }
});

test('fire passage stays clear under the illuminated soffits and glazed bridge decks',()=>{
  for(const [,x,y,z,w,h,d,,...angles] of boxes){
    assert.ok([x,y,z,w,h,d,...angles].every(Number.isFinite)&&Math.min(w,h,d)>0);
    if(y-plazaLevel<5.3){
      const [,,a,b]=escalatorBCRing;
      const toe=Math.hypot(x-(a[0]+b[0])/2,z-(a[1]+b[1])/2)<1.1&&y+h<plazaLevel;
      assert.ok(toe||inside(escalatorRing,x,z)||inside(escalatorBCRing,x,z));
    }
  }
  for(const ring of linkRings){
    const lamps=boxes.filter(([m,x,y,z])=>m==='courtGlow'&&inside(ring,x,z)&&y>42);
    assert.ok(lamps.length>=8);
    const fixtures=boxes.filter(([m,x,y,z])=>m==='courtGlow'&&inside(ring,x,z)&&y<38);
    assert.ok(fixtures.length>=6);
  }
  assert.equal(walls.length,8);
  for(const [j,ring] of [escalatorRing,escalatorBCRing].entries()){
    for(const [i,p] of ring.entries()){
      assert.deepEqual(walls[4*j+i],[...p,...ring[(i+1)%4]]);
      for(const poly of [fourth,third,second,first])assert.ok(!inside(poly,...p));
    }
  }
});

for(const [j,[a,b,c,d]] of [escalatorRing,escalatorBCRing].entries())
  test(`both outdoor escalators reach the plaza east of bridge ${j?'B–C':'D–E'}`,()=>{
    for(const t of [.258,.742]){
      const track=between(a,b,t),foot=between(d,c,t);
      const points=boxes.filter(([m,x,y,z,w,h])=>m==='metal'&&close(h,.55)&&
        Math.abs((x-track[0])*(foot[1]-track[1])-(z-track[1])*(foot[0]-track[0]))<.05);
      assert.equal(points.length,35);
      let last=plazaLevel;
      for(const [,x,y,z,w,h] of points){
        assert.ok(w>.32&&w<.4);
        assert.ok(y+h-last>.17&&y+h-last<.19);
        last=y+h;
      }
      assert.ok(close(last,38.5));
    }
  });

test('the separate bridges share lamps and glazing with the sunken court',()=>{
  const glass=mats.courtGlass;
  makeMingwangCourt({...site,walls:[],box(){}});
  assert.equal(mats.courtGlass,glass);
  assert.equal(night.length,1);
  assert.equal(night[0][0],mats.courtGlow);
});
