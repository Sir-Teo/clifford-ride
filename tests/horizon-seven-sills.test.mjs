import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {sevenWall,wingDetail,sevenDatum} from '../horizon-seven.js';

W.setData(data);
const p=W.pts(data.buildings[1152][4]),[x,z]=p[8],[X,Z]=p[9];
const length=Math.hypot(X-x,Z-z),a=(X-x)/length,b=(Z-z)/length;
const u=(i,j)=>(i-x)*a+(j-z)*b;
const near=(i,j)=>assert.ok(Math.abs(i-j)<1e-6);

test('one projecting sill spans both garage-side casements and the louvres',()=>{
  const sills=[],bands=[];
  const site={...W,buf:m=>({quad(A,B,C){
    if(m==='plain'&&Math.abs(C[1]-A[1]-.092)<1e-6)
      bands.push([u(A[0],A[2]),u(B[0],B[2])]);
  }}),box(m,X,y,Z,w,h,d){
    if(h!==.081)return;
    const center=u(X,Z),front=(Z-z)*a-(X-x)*b+d/2;
    if(center>3.8)assert.ok(front>.232);
    sills.push([center-w/2,center+w/2]);
  }};
  wingDetail(site,p,8,sevenDatum,8,false,{opening:true});
  sevenWall(site,p,8,sevenDatum,73.15,false);
  for(const [rows,count] of [[sills,4],[bands,10]]){
    assert.equal(rows.length,3*count);
    const joined=rows.filter(([l,r])=>l<3.85&&r>7.525);
    assert.equal(joined.length,count);
    for(const [l,r] of joined){
      near(l,3.789);
      near(r,7.5855);
    }
  }
});
