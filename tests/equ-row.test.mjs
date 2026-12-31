import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {layout} from '../equ-plan.js';
import {equRow,rowDoors,stairSlot} from '../equ-row.js';

W.setData(data);
const rows=layout().filter(s=>s.side).map((s,index)=>({...s,index,seed:7171+index,
  floors:s.k==='V'?3:4,base:W.ground(s.x,s.z)+.16}));
const near=(x,y)=>Math.abs(x-y)<1e-6;

function inspect(s){
  const co=Math.cos(s.a),si=Math.sin(s.a),w=s.w/s.n,b=s.d/2;
  const local=([x,y,z])=>[(x-s.x)*co+(z-s.z)*si,y,((z-s.z)*co-(x-s.x)*si)*s.side];
  const doors=rowDoors(s,W.ground),rooms=[],fits=[],glass=[],lights=[],cases=[],feet=[];
  let tris=0,curves=0;
  const arches=[];
  let area=0,facets=0;
  const buf=m=>({
    v(x,y,z,nx,ny,nz,u,v){
      assert.equal(m,'bquTile');
      assert.ok(near(local([x,y,z])[2],b));
      assert.ok(near(nx,-si*s.side)&&ny===0&&near(nz,co*s.side));
      return arches.push([u*2.56,v*2.56])-1;
    },
    tri(i,j,k){
      const [[x,y],[X,Y],[a,h]]=[arches[i],arches[j],arches[k]];
      const signed=((X-x)*(h-y)-(a-x)*(Y-y))*s.side/2;
      assert.ok(signed>0);
      area+=signed;
      facets++;
      tris++;
    },
    quad(A,B,C,D,n,uv,col,key){
      tris+=2;
      assert.ok(near(Math.hypot(...n),1)&&col.every(Number.isFinite));
      const p=[A,B,C,D].map(local);
      for(const [u,y,v] of p)
        assert.ok(Math.abs(u)<=s.w/2+.036&&v>=-b-.13&&v<=b+.3&&Number.isFinite(y));
      const [x,y,v]=p[0],[X,Y,V]=p[2];
      if(m==='dquPane'){
        assert.ok(Number.isInteger(key)&&key>=0&&key<65535);
        assert.ok(uv.every(pair=>pair.every(c=>c>0&&c<.25)));
        rooms.push([(x+X)/2,(y+Y)/2,(v+V)/2,key]);
      }
      if(m==='foyer')glass.push([(x+X)/2,Math.min(y,Y),v]);
      if(m==='bquTile'&&n[1]<-.05&&n[1]>-.9999)curves++;
      if(m==='pave'&&near(v,V)&&near(y,p[1][1]))feet.push([Math.min(x,X),Math.max(x,X),v,Math.min(y,Y),Math.max(y,Y)]);
    }
  });
  const box=(m,X,y,Z,W,H,D,c,angle)=>{
    tris+=12;
    const [u,,v]=local([X,y,Z]);
    if(m==='white'){
      assert.ok(near(v-D/2,b-.065+.148)&&near(v+D/2,b+.095));
      assert.ok(W<.15&&H<.386);
      lights.push([u,y]);
    }
    if(m==='metal'&&near(H,.386)){
      assert.ok(near(v-D/2,b-.065)&&near(D,.148)&&near(W,.15));
      cases.push([u,y]);
    }
    assert.ok(Math.min(W,H,D)>0&&near(angle,-s.a));
    assert.ok(Math.abs(u)+W/2<=s.w/2+.001&&v+D/2<=b+.3&&v-D/2>=-b-.13);
    for(const door of doors)if(v+D/2>b-.5&&y<door.base+2.12&&y+H>door.base+.01)
      assert.ok(Math.abs(u-door.u)-W/2>=(s.k==='V' ? .53:.8));
  };
  equRow({box,buf,mats:{bquTile:{}},fits,ground:W.ground,lin:W.lin,rng:W.rng},s);
  assert.equal(arches.length,s.k==='V'?s.n*15:0);
  assert.equal(facets,arches.length/15*13);
  // Compare each fan pair to the area of the original twelve strips.
  let reference=0;
  for(let i=0;i<arches.length;i+=15){
    const top=arches[i][1];
    for(let j=i+2;j<i+14;j++){
      const [x,y]=arches[j],[X,Y]=arches[j+1];
      reference+=(X-x)*(top-(Y+y)/2);
    }
  }
  assert.ok(near(area,reference));
  assert.equal(doors.length,s.n);
  assert.equal(lights.length,2*s.n);
  assert.equal(cases.length,lights.length);
  for(const [i,d] of doors.entries()){
    const left=w*i-s.w/2;
    assert.ok(near(d.v*s.side,b-.65)&&d.u>left+.8&&d.u<left+w-.8);
    for(const side of [-1,1]){
      const lamp=d.u+side*(s.k==='V'?.77:1.01);
      assert.ok(cases.some(([u,y])=>near(u,lamp)&&near(y,d.base+1.573)));
      assert.ok(lights.some(([u,y])=>near(u,lamp)&&near(y,d.base+1.675)));
    }
    assert.equal(glass.filter(([u,y,v])=>Math.abs(u-d.u)<.5&&near(y,d.base+.33)&&near(v,b-.637)).length,2);
    if(s.k==='V')assert.ok(near(d.u,left+(i%2 ? .87:w-.87)));
    else assert.ok(near(d.u,left+w/2));
    for(let j=0;j<s.floors;j++)for(const sign of [-1,1]){
      assert.ok(rooms.some(([u,y,v])=>u>left&&u<left+w&&v*sign>2.5&&Math.floor((y-d.base)/3.05)===j));
    }
    for(let j=0;j<=10;j++)for(const V of [b-1.41,-b]){
      const u=left+j*w/10,v=V*s.side,grade=W.ground(s.x+co*u-si*v,s.z+si*u+co*v);
      assert.ok(feet.some(([l,r,t,y,Y])=>near(Y,d.base)&&near(t,V)&&u>=l-1e-6&&u<=r+1e-6&&y<grade&&grade<Y));
    }
  }
  for(const [kind,x,y,z,angle] of fits){
    const [u,,v]=local([x,y,z]);
    assert.ok(kind===3&&Math.abs(u)+.42<s.w/2&&Math.cos(angle)*v*s.side>0);
  }
  return {tris,doors,rooms,fits,curves};
}

test('E区 paired stairs, room glazing, foundations and clear entry lines follow the individual grades',()=>{
  let total=0,count=0;
  for(const s of rows){
    const {tris,curves}=inspect(s);
    if(s.k==='V')assert.ok(curves>=s.n*10);
    total+=tris;count+=s.n;
  }
  assert.equal(rows.length,24);
  assert.equal(count,158);
  assert.ok(total/count<1300);
});

test('E区 each run remains reproducible independently of the previous run',()=>{
  for(const k of ['L','S','B','V']){
    const row=rows.find(s=>s.k===k);
    assert.deepEqual(inspect(row),inspect(row));
  }
});

test('glazed stair returns frame three top-hung lights without adding hidden rear faces',()=>{
  for(const [depth,H] of [[-.261,12.38],[-.305,12.42]]){
    const faces=[];
    stairSlot(p=>faces.push(p),depth,H);
    assert.equal(faces.length,20);
    const sloped=faces.filter(([a,b,c])=>a[2]>c[2]&&a[0]!==b[0]);
    assert.equal(sloped.length,3);
    for(const [a,b,c,d] of sloped){
      assert.ok(a[1]>3.5&&c[1]<H-.21&&c[1]>a[1]);
      assert.ok(a[2]-c[2]>.30&&a[2]<=.11);
      assert.ok(faces.some(([p,q,r])=>near(r[1],a[1])&&near(r[2],a[2])&&p[0]<a[0]&&q[0]>b[0]));
      assert.ok(near(a[0],d[0])&&near(b[0],c[0]));
    }
    const ribs=faces.filter(f=>f.every(p=>Math.abs(p[0])>.5));
    assert.equal(ribs.length,6);
    for(const face of ribs)assert.ok(face.some(p=>p[2]>depth+.1));
  }
});
