import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin,rng} from '../world.js';
import {hupanEnv} from '../hupan-kit.js';
import {hupanEast,hupanEastDoor,hupanEastGarage} from '../hupan-east.js';

function villa(index){
  const width=index>=6&&index<14?17.5:index%2?11.8:12.6;
  const site={width,depth:25.2,index,seed:24000+index,levels:3,
    x:180,z:350+15*index,front:-1,base:3,foundation:-.58};
  const boxes=[],layers={};
  const buf=m=>layers[m]??=new Buf();
  function box(m,x,y,z,d,h,w,c,yaw){
    assert.ok([x,y,z,w,h,d,yaw,...c].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0);
    const u=site.z-z,v=site.x-x;
    assert.ok(Math.abs(u)+w/2<=width/2);
    assert.ok(v+d/2<=site.depth/2+.9&&v-d/2>=-site.depth/2-2.45);
    boxes.push({m,u,y:y-site.base,v,w,h,d,c});
  }
  hupanEast(hupanEnv({box,buf,lin,rng},site),site);
  return {site,boxes,layers};
}

test('east houses keep the street clear and stay inside the side walls and rear balcony allowance',()=>{
  for(let i=0;i<32;i++){
    const {site,boxes,layers}=villa(i);
    let triangles=boxes.length*12;
    for(const {nv,ni,P,N,U} of Object.values(layers)){
      triangles+=ni/3;
      for(let k=0;k<nv;k++){
        const v=site.x-P[3*k],u=site.z-P[3*k+2];
        assert.ok(v<site.depth/2+.9&&v> -site.depth/2-2.45);
        assert.ok(Math.abs(u)<site.width/2);
        assert.ok(Number.isFinite(P[k*3+1]+U[k*2]+U[k*2+1]));
        assert.ok(Math.abs(Math.hypot(N[k*4],N[k*4+1],N[k*4+2])-127)<1);
      }
    }
    assert.ok(triangles<6000,triangles);
  }
});

test('the front door, garage and arched lintels line up with the driveway, with three levels of framed glazing',()=>{
  for(const i of [1,5,6,11,20,31]){
    const {site,boxes,layers}=villa(i);
    const {x,base,depth,z}=site,b=depth/2;
    const door=hupanEastDoor(site),garage=hupanEastGarage(site);
    assert.ok(garage>door+2);
    assert.ok(boxes.some(p=>p.y<.03&&p.h<.09&&Math.abs(p.u-door)<.01&&p.v>b+.3));
    assert.ok(boxes.some(p=>Math.abs(p.u-garage)<.01&&p.w>4&&p.h>2.45&&p.v>b));
    const arch=layers.plain;
    for(const [center,radius] of [[garage,site.width*.175],[door,.86]]){
      const lintel=[];
      for(let k=0;k<arch.nv;k++){
        const u=z-arch.P[k*3+2],y=arch.P[k*3+1]-base;
        if(Math.abs(u-center)<radius+.002&&y>2&&y<2.75&&x-arch.P[k*3]>b+.4)lintel.push(y);
      }
      assert.ok(Math.max(...lintel)-Math.min(...lintel)>.22);
    }
    const {P,N,C,nv}=layers.dquPane,frames=layers.metal;
    const levels=[new Set(),new Set(),new Set()];
    for(let k=0;k<nv;k+=4){
      const y=P[k*3+1],v=x-P[k*3];
      const direction=N[k*4]?Math.sign(N[k*4]):2*Math.sign(N[k*4+2]);
      levels[Math.floor((y-base)/3.2)].add(direction);
      assert.ok(Math.abs(v)<b||v*direction<0);
      assert.ok(C[k*4+3]<65535);
      // A real frame sits behind every pane, with the same outward normal.
      assert.ok(Array.from({length:frames.nv/4},(_,j)=>j*4).some(j=>{
        const p=frames.P;
        if(frames.N[j*4]!==N[k*4]||frames.N[j*4+2]!==N[k*4+2])return false;
        const dist=((P[k*3]-p[j*3])*N[k*4]+(P[k*3+2]-p[j*3+2])*N[k*4+2])/127;
        return Math.abs(dist-.011)<.00015&&Math.abs(p[j*3+1]-y+.059)<.00015;
      }));
    }
    for(const level of levels)assert.deepEqual(level,new Set([-2,-1,1,2]));
    const rail=layers.rail;
    const reach=new Set();
    for(let k=0;k<rail.nv;k++){
      const extension=rail.P[k*3]-x-b;
      if(extension>.5)reach.add(Math.round(100*extension));
    }
    assert.ok(reach.size>4);
  }
});

test('bowed balcony slabs face outward and rail caps share both edges of each mitre',()=>{
  for(const i of [1,2,6,31]){
    const {site,layers:{metal,white}}=villa(i);
    const ends=new Map();
    for(let j=0;j<metal.nv;j++){
      if(metal.N[j*4+1]!==127)continue;
      const [x,y,z]=metal.P.slice(j*3,j*3+3);
      const h=y-site.base;
      if(Math.min(Math.abs(h-4.182),Math.abs(h-7.382))>.001)continue;
      const id=[x,y,z].join();
      ends.set(id,(ends.get(id)??0)+1);
    }
    const rails=i%5===2?5:6;
    // Only the four corners touching the wall can occur just once.
    assert.equal([...ends.values()].filter(n=>n===1).length,4*rails);
    assert.equal([...ends.values()].filter(n=>n===2).length,18*rails);
    const {P,I,N,ni}=white;
    let triangles=0;
    for(let j=0;j<ni;j+=3){
      const [a,b,c]=I.slice(j,j+3);
      if(Math.abs(N[a*4+1])!==127)continue;
      const x=k=>P[k*3]-P[a*3],z=k=>P[k*3+2]-P[a*3+2];
      if(Math.abs(site.x-P[a*3])<site.depth/2-.001)continue;
      if(![3.2,6.4,9.6,3,6.2,9.4].some(y=>Math.abs(P[a*3+1]-site.base-y)<.001))continue;
      assert.ok((z(b)*x(c)-x(b)*z(c))*N[a*4+1]>0);
      triangles++;
    }
    assert.equal(triangles,9*2*9);
  }
});
