import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {fitBqu,bquSites,bquDoor} from '../bqu-site.js';
import {bquBlock} from '../bqu-block.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8')));
const sites=fitBqu(bquSites,W.ground),near=(x,y)=>Math.abs(x-y)<1e-6;

function inspect(s){
  const fits=[],rooms=[],doors=[],arches=[],slopes=[],steps=[],boxes=[],hood=[];
  const a=s.width/2,door=bquDoor(s);
  let triangles=0;
  function local([x,y,z]){
    return [x-s.x,y-s.base,(z-s.z-s.slope*(x-s.x))*s.side];
  }
  const buf=m=>({v(){},tri(){triangles++;},quad(A,B,C,D,n,uv,c,id){
    triangles+=2;
    assert.ok(near(Math.hypot(...n),1)&&c.every(Number.isFinite));
    const p=[A,B,C,D].map(local);
    for(const [u,y,v] of p){
      assert.ok(Math.abs(u)<=a+.159&&v>=-.63&&v<=11.82);
      assert.ok(y>=s.foundation-s.base-.001&&y<=10.82);
    }
    const [x,y,z]=p[0],[X,Y,Z]=p[2];
    if(m==='dquPane'){
      assert.ok(uv.flat().every(v=>v>0&&v<.25));
      assert.ok(Number.isInteger(id)&&id>=0&&id<65535);
      rooms.push({x:(x+X)/2,y:(y+Y)/2,v:(z+Z)/2,n:s.side*n[2],id});
    }
    if(m==='foyer')doors.push(p);
    if(m==='tile'&&p.some(([,h,v])=>h<3&&v>11.7))hood.push(p);
    if((m==='tile'||m==='metal')&&Math.abs(X-x)>s.width-.001&&p.every(([,h])=>h>=9.249))
      slopes.push({p,m,n});
    if(m==='bquTile'){
      if(near(Math.abs(x),a)&&near(X,x)&&near(Math.abs(Z-z),9.23))
        steps.push({x,y:Math.min(y,Y),Y:Math.max(y,Y)});
      if(n[1]<-.05&&p.some(v=>near(v[2],11.4))&&p.some(v=>near(v[2],11.193)))arches.push(p);
    }
  }});
  const box=(m,x,y,z,w,h,d,c,yaw)=>{
    const [u,H,v]=local([x,y,z]);
    assert.ok(Math.min(w,h,d)>0&&c.every(Number.isFinite));
    assert.ok(near(yaw,-Math.atan(s.slope)));
    assert.ok(Math.abs(u)+w/2<=a+.16&&v+d/2<11.82&&v-d/2>-.63);
    assert.ok(H>=s.foundation-s.base-.001&&H+h<=10.82);
    if(v+d/2>11&&H<2.4&&H+h>.01)assert.ok(Math.abs(u-door)-w*.5>=.5);
    boxes.push({m,u,H,v,w,h,d});
    triangles+=12;
  };
  bquBlock({mats:{bquTile:{}},box,buf,lin:W.lin,rng:W.rng,fits},s);
  return {triangles,rooms,fits,slopes,arches,steps,boxes,doors,hood};
}

test('B区 homes meet the correct private doorstep and retain a third-floor setback on both sides of the road',()=>{
  let total=0;
  const variants=new Set(),roofs=new Set();
  for(const s of sites){
    const {triangles,rooms,fits,slopes,arches,steps,doors,hood}=inspect(s);
    const wide=s.width>=7,x=bquDoor(s);
    total+=triangles;
    variants.add([s.side,s.count>2?'row':s.count===2?'pair':wide?'wide':'single'].join());
    assert.ok(doors.some(p=>near((p[0][0]+p[2][0])/2,x)&&p.every(([,,v])=>near(v,10.817))));
    assert.ok(hood.some(p=>near((p[0][0]+p[2][0])/2,x)));
    const sections=wide?2:1;
    for(let i=0;i<sections;i++){
      const start=-s.width/2;
      const w=2*Math.abs(x)/sections;
      const curve=arches.flat().filter(([u])=>Math.abs(u*Math.sign(x)-(start+(i+.5)*w))<w/2);
      const heights=curve.map(([,y])=>y);
      assert.ok(curve.length>0&&Math.max(...heights)-Math.min(...heights)>1);
      assert.ok(heights.every(y=>y>4.3&&y<5.9));
      const windows=rooms.filter(p=>p.n>.99&&Math.abs(p.x*Math.sign(x)-(start+(i+.5)*w))<w/2);
      assert.ok(windows.some(p=>p.y<2&&near(p.v,10.703)));
      assert.ok(windows.some(p=>p.y>3&&p.y<6&&p.v>9));
      assert.ok(windows.some(p=>p.y>6&&near(p.v,9.253)));
    }
    for(let i=0;i<3;i++)assert.ok(rooms.some(p=>p.n<-.99&&p.v<0&&Math.floor(p.y/3.11)===i));
    for(const d of [-1,1]){
      const next=d<0?s.westBase:s.eastBase;
      if(next==null||next<s.base)assert.ok(steps.some(p=>p.x*d>0&&near(p.Y,9.25)&&
        near(p.y,next==null?s.foundation-s.base:9.25+next-s.base)));
      assert.ok(slopes.some(q=>q.n[1]>.9&&q.n[2]*s.side*d>.25&&
        q.p.some(([,h,v])=>near(h,10.697)&&near(v,4.67))));
    }
    for(const q of slopes)roofs.add(q.m);
    for(const [kind,X,Y,Z,angle] of fits){
      const u=X-s.x,y=Y-s.base,v=(Z-s.z-s.slope*u)*s.side;
      assert.equal(kind,3);
      assert.ok(Math.cos(angle)*v*s.side>0&&y>2&&y<6);
      assert.ok(Math.abs(u)+.423<s.width/2);
    }
  }
  assert.equal(variants.size,8);
  assert.deepEqual(roofs,new Set(['tile','metal']));
  assert.ok(total<1000*sites.length,total+' static triangles across '+sites.length+' doors');
});

test('one mosaic serves the district and the same seed reproduces each house',()=>{
  let count=0;
  const env={mats:{},lin:W.lin,rng:W.rng,buf:()=>new W.Buf(),box(){},
    cv(w,h){assert.ok(w>0&&w===h);count++;return [{},{fillRect(){}}]},tx:()=>({})};
  for(const n of [1,4,5,7,10,11]){
    const s=sites.find(s=>s.n===n&&s.group===1);
    bquBlock(env,s);
    assert.deepEqual(inspect(s),inspect(s));
  }
  // The wall is drawn by the shader, with no sheet of its own.
  assert.equal(count,0);
  assert.ok(env.mats.bquTile.customProgramCacheKey());
});

test('both districts retain the 18-part arch curve, face area, outward normals and mosaic alignment',()=>{
  W.prepRoads();
  for(const [district,count] of [[W.D.aqu,997],[W.D.bqu,820]]){
    let arches=0;
    for(const s of district.sites){
      const points=[],faces=[],hand=Math.sign(bquDoor(s));
      const buf=m=>({
        quad(){},
        v(x,y,z,nx,ny,nz,u,v){
          assert.equal(m,'bquTile');
          const dx=x-s.x,h=y-s.base;
          assert.ok(near((z-s.z-s.slope*dx)*s.side,11.4));
          assert.ok(near(Math.hypot(nx,ny,nz),1)&&nz*s.side>0&&near(nx+s.slope*nz,0));
          assert.ok(near(u,dx*hand/2.56+(s.seed&63)/64));
          assert.ok(near(v,h/2.56+((s.seed>>>6)&63)/64));
          return points.push([dx,h])-1;
        },
        tri(...indices){faces.push(indices)}
      });
      bquBlock({mats:{bquTile:{}},box(){},lin:W.lin,rng:W.rng,buf},s);
      for(let j=0;j<points.length/21;j++){
        const [l,r,...curve]=points.slice(j*21,j*21+21);
        assert.equal(curve.length,19);
        const mid=(l[0]+r[0])/2,w=(r[0]-l[0])/2,rise=Math.min(1.575,Math.abs(w)*.973);
        let strips=0,area=0;
        for(const [i,[x,y]] of curve.entries()){
          assert.ok(near(x,mid-w*Math.cos(i*Math.PI/18))&&near(y,4.306+rise*Math.sin(i*Math.PI/18)));
          if(i)strips+=Math.abs(x-curve[i-1][0])*(7.25-(y+curve[i-1][1])/2);
        }
        for(const ids of faces.slice(j*19,j*19+19)){
          const [[x,y],[X,Y],[a,b]]=ids.map(i=>points[i]);
          const cross=((X-x)*(b-y)-(Y-y)*(a-x))*s.side;
          assert.ok(cross>0);
          area+=cross/2;
        }
        assert.ok(near(area,strips));
        arches++;
      }
      assert.equal(faces.length,points.length/21*19);
    }
    assert.equal(arches,count);
  }
});
