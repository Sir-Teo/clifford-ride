import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import {seventhCovers} from '../garden-seventh-covers.js';
import {broadHip} from '../garden-block.js';
import {villas} from '../garden-lane.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();

function covers(v,compact){
  const metal=new W.Buf(), other=new W.Buf();
  const env={lin:W.lin,box(){},buf:k=>k==='metal'?metal:other};
  const base=Math.max(...v.p.map(p=>W.ground(...p)))+.19;
  broadHip(env,v,base+9.577,v.width/2-.12,v.depth/2-.12,compact);
  return {base,metal};
}

test('the three 七街 side covers keep their different heights, meet both walls and leave the kerb clear',()=>{
  const row=villas.filter(v=>v.row===19);
  assert.equal(row.length,4);
  let vertices=0,triangles=0;
  for(const [i,v] of row.entries()){
    const {metal,base}=covers(v,false);
    const {P,nv,ni}=metal;
    assert.deepEqual(P.slice(0,3*nv),covers(v,true).metal.P.slice(0,3*nv));
    if(i===3){assert.equal(nv,0);continue}
    vertices+=nv;triangles+=ni/3;
    const xs=[],ys=[];
    for(let j=0;j<3*nv;j+=3){
      const x=P[j],y=P[j+1],z=P[j+2];
      xs.push(x);ys.push(y);
      assert.ok(z>=v.z-.001&&z<=v.z+v.depth/2&&z<v.edge);
      assert.ok(y-W.ground(x,z)>2.8);
    }
    assert.ok(Math.abs(Math.min(...xs)-(v.x+v.width/2-.12))<.05);
    assert.ok(Math.abs(Math.max(...xs)-(row[i+1].x-v.width/2+.12))<.05);
    assert.ok(Math.abs(Math.max(...ys)-base-[6.48,9.12,3.39][i])<.03);
  }
  assert.deepEqual([vertices,triangles],[168,84]);
});

test('the six awnings shade the south windows above the gardens, leaving the fourth villa bare',()=>{
  for(const [i,v] of villas.filter(v=>v.row===19).entries()){
    const white=new W.Buf(),other=new W.Buf();
    const env={lin:W.lin,buf:k=>k==='white'?white:other};
    seventhCovers(env,v,9.577,v.width/2-.12,v.depth/2-.12);
    // One sloped sheet per coloured section, one hanging lip per awning.
    assert.equal(white.ni/6,[6,9,6,0][i]);
    let lips=0;
    for(let j=0;j<white.nv*3;j+=12){
      const [x,y,z,X,Y,Z]=white.P.slice(j,j+6);
      assert.ok(Math.abs(x-v.x)<v.width/2&&Math.abs(X-v.x)<v.width/2);
      assert.ok(y>8.5&&y<9&&Y>8.5&&Y<9);
      assert.ok(z>v.z+6.3&&z<v.edge&&Z<v.edge);
      if(z===Z)lips++;
      else assert.ok(Z>z&&Y<y);
    }
    assert.equal(lips,[1,3,2,0][i]);
  }
});
