import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {hupanEnv} from '../hupan-kit.js';
import {hupanSites,fitHupan} from '../hupan-site.js';
import {hupanWest,hupanWestDoor} from '../hupan-west.js';
import {hupanTerrace} from '../hupan-terrace.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const western=hupanSites.filter(s=>s.front===1).map(s=>fitHupan(s,W.ground));
const near=(a,b)=>Math.abs(a-b)<.0001;

function build(site,draw){
  const boxes=[],layers={},terrace=draw===hupanTerrace;
  const {x,z,width,base,depth}=site;
  const bounds=(u,y,v)=>{
    assert.ok(Number.isFinite(u+y+v));
    assert.ok(Math.abs(u)<width/2-(terrace?.10:0),[site.index,u]);
    if(terrace){
      assert.ok(v<=-depth/2+.0001&&v>=-depth/2-5.88,v);
      if(site.pool)assert.ok(x+v>site.pool.bounds[2]+.88);
    }else assert.ok(Math.abs(v)<depth/2+.8,v);
  };
  function box(m,X,Y,Z,d,h,w,c,yaw){
    assert.ok([d,h,w].every(n=>n>0)&&c.every(Number.isFinite));
    const u=Z-z,y=Y-base,v=X-x,co=Math.abs(Math.cos(yaw)),si=Math.abs(Math.sin(yaw));
    for(const s of [-1,1])bounds(u+s*(w*co+d*si)/2,y,v+s*(d*co+w*si)/2);
    boxes.push({m,u,y,v,d,h,w,c});
  }
  const buf=m=>layers[m]??=new W.Buf();
  draw(hupanEnv({buf,box,lin:W.lin,rng:W.rng},site),site);
  let tris=boxes.length*12;
  for(const {P,N,U,nv,ni} of Object.values(layers)){
    tris+=ni/3;
    for(let i=0;i<nv;i++){
      bounds(P[3*i+2]-z,P[3*i+1]-base,P[3*i]-x);
      assert.ok(Math.abs(Math.hypot(...N.subarray(4*i,4*i+3))-127)<1);
      assert.ok(Number.isFinite(U[2*i]+U[2*i+1]));
    }
  }
  return {boxes,layers,tris};
}

test('west entrances meet the landing beside the garage and the tall wing stays off the side terrace',()=>{
  assert.equal(western.length,46);
  const roofs=new Set();
  for(const site of western){
    const {boxes,tris}=build(site,hupanWest);
    assert.ok(tris<=4500,tris);
    const u=hupanWestDoor(site),b=site.depth/2;
    assert.ok(u>1.5&&u<site.width/2-1.6);
    const door=boxes.find(p=>p.m==='metal'&&near(p.u,u)&&near(p.y,0)&&p.h>2.5);
    assert.ok(door&&door.v<b-.57&&door.v>b-.7);
    assert.ok(boxes.some(p=>p.m==='white'&&p.u<0&&p.v>b-.05&&p.w>4&&p.y>2.4));
    assert.ok(!boxes.some(p=>Math.abs(p.u-u)<.63&&p.y+p.h>.01&&p.y<2.1&&p.v>b-.39));
    const cap=boxes.find(p=>p.m==='pave'&&p.y>12);
    assert.ok(cap&&cap.u<0&&cap.u+cap.w/2<site.width*.15);
    roofs.add(cap.c.join(','));
    assert.ok(Math.max(...boxes.map(p=>p.y+p.h))<13.2);
    assert.ok(boxes.filter(p=>p.v< -b+.5&&near(p.w,.848)&&p.y>3).length>=2);
  }
  assert.ok(roofs.size>=4);
});

test('the garage threshold follows the drive below the entry without the plinth hiding the door',()=>{
  const counts=new Set();
  for(const site of [...western,...[0,2].map(i=>({...western[i],garageY:0}))]){
    const {boxes,layers}=build(site,hupanWest);
    const {garageY:y,depth,width,index,x,base}=site;
    const b=depth/2,u=-width*.19,w=width*.46;
    const frame=boxes.find(p=>p.m==='metal'&&near(p.u,u)&&near(p.w,w)&&near(p.y,y));
    assert.ok(frame&&near(frame.y+frame.h,2.51)&&frame.v+frame.d/2>b+.012,index);
    for(const s of [-1,1]){
      const jamb=boxes.find(p=>p.m==='white'&&near(p.u-s*(w+p.w)/2,u)&&near(p.y,y));
      assert.ok(jamb&&jamb.y+jamb.h>2.51&&jamb.v+jamb.d/2>frame.v+frame.d/2,index);
    }
    if(index%5===2){
      const sill=boxes.find(p=>p.m==='plain'&&near(p.u,u)&&near(p.y,y)&&p.v>b);
      assert.ok(sill&&sill.w>w-.01);
      const {P,N,nv}=layers.dquPane;
      let panes=0;
      for(let i=0;i<nv;i+=4){
        if(N[i*4]!==127||P[i*3+1]-base>2.5)continue;
        assert.ok(P[i*3]-x>frame.v+frame.d/2);
        assert.ok(near(P[i*3+1]-base,y+.114)&&near(P[(i+2)*3+1]-base,2.401));
        panes++;
      }
      assert.equal(panes,5);
    }else{
      const slats=boxes.filter(p=>p.m==='metal'&&near(p.u,u)&&near(p.w,w-.126));
      assert.ok(near(slats[0].y,y+.03)&&near(slats.at(-1).y+slats.at(-1).h,2.447));
      assert.ok(slats.every(p=>p.v+p.d/2>frame.v+frame.d/2&&p.h>.25&&p.h<.32));
      if(y<-1)assert.ok(slats.length>10);
      counts.add(slats.length);
    }
  }
  assert.ok(counts.size>=3);
});

test('ribbon lights face both gardens and streets and side windows look out over the covered courts',()=>{
  for(const site of western){
    const {layers}=build(site,hupanWest);
    const {P,N,C,nv}=layers.dquPane;
    const sides=Array.from({length:4},()=>new Set());
    for(let i=0;i<nv;i+=4){
      const dir=N[4*i]?Math.sign(N[4*i]):2*Math.sign(N[4*i+2]);
      const floor=Math.max(0,Math.floor((P[3*i+1]-site.base)/3.2));
      sides[floor].add(dir);
      assert.ok(C[4*i+3]<65535);
      if(Math.abs(dir)===1)assert.ok((P[3*i]-site.x)*dir>site.depth/2-1.6);
    }
    assert.ok(sides[0].has(-1));
    assert.equal(sides[0].has(-2),site.start);
    assert.equal(sides[0].has(2),site.end);
    for(const floor of sides.slice(1))assert.deepEqual(floor,new Set([1,-1,2,-2]));
    assert.ok(layers.foyer.nv>=4);
  }
});

test('the rear bow stays clear of the pool and each stair or sloped walk reaches its own deck',()=>{
  let ramps=0,steps=0;
  for(const site of western){
    const {boxes,layers,tris}=build(site,hupanTerrace);
    assert.ok(tris<1600,tris);
    const {P,nv}=layers.pave,back=site.back;
    const depths=new Set();
    for(let i=0;i<nv;i++){
      const d=back-P[3*i];
      if(d>4.7&&d<5.8)depths.add(d.toFixed(2));
    }
    assert.ok(depths.size>=6);
    const inside=boxes.filter(p=>p.m==='pave').sort((a,b)=>b.v-a.v);
    assert.ok(near(inside[0].y+inside[0].h,0));
    if(site.deck>-.29){
      ramps++;
      assert.equal(inside.length,1);
      assert.ok(near(P[(nv-1)*3+1],site.base+site.deck));
      assert.ok(near(P[(nv-1)*3],back-5.868));
    }else{
      steps++;
      let height=0;
      for(const p of inside){
        assert.ok(near(p.y+p.h,height));
        height+=site.deck/inside.length;
      }
      const last=inside.at(-1);
      assert.ok(near(last.v-last.d/2,-site.depth/2-5.868));
      assert.ok(last.y+last.h-site.deck<=.165);
    }
  }
  assert.ok(steps&&ramps);
});

test('both west lanterns meet their jambs and close around the flared panes',()=>{
  for(const site of western){
    const {boxes,layers}=build(site,hupanWest);
    for(const side of [-1,1]){
      const u=hupanWestDoor(site)+side*(site.width*.146-.127);
      const x=site.facade+.136,y=site.base+1.945,z=site.z+u;
      const arm=boxes.find(p=>near(p.u,u)&&near(p.h,.042)&&near(p.y,1.889));
      assert.ok(arm&&arm.v-arm.d/2<site.depth/2&&site.x+arm.v+arm.d/2>x);
      const edges=new Set();
      for(const {P,I,ni,N} of [layers.metal,layers.white]){
        let faces=0;
        for(let i=0;i<ni;i+=3){
          const k=I[i];
          if(Math.abs(P[3*k]-x)>.103||Math.abs(P[3*k+2]-z)>.103||Math.abs(P[3*k+1]-y-.13)>.211)continue;
          const [a,b,c]=[k,I[i+1],I[i+2]].map(j=>P.subarray(j*3,j*3+3));
          const [l,m,n]=b.map((t,j)=>t-a[j]),[p,q,r]=c.map((t,j)=>t-a[j]);
          assert.ok((m*r-n*q)*N[4*k]+(n*p-l*r)*N[4*k+1]+(l*q-m*p)*N[4*k+2]>0);
          for(const [v,w] of [[a,b],[b,c],[c,a]]){
            if(!edges.delete(w+'>'+v))edges.add(v+'>'+w);
          }
          faces++;
        }
        assert.equal(faces,8);
      }
      assert.equal(edges.size,0);
    }
  }
});
