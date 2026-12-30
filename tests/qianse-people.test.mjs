import test from 'node:test';
import assert from 'node:assert/strict';
import {estateWalkers} from '../estate-life.js';
import {positionOnPath} from '../campus-life.js';
import {onMartLink} from '../qianse-mart.js';
import {inQiansePlaza} from '../qianse.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

test('千色园 visitors stay on the court and shop passage through both turns',()=>{
  W.setData(data);
  const group=estateWalkers(W.D,c=>c).filter(o=>['qianse','martLink'].includes(o.path.area));
  assert.equal(group.length,3);
  const [a,b,c]=group.map(o=>o.path);
  for(const p of [a,b,c])assert.ok(p.day);
  for(let t=0;t<36;t+=.05){
    const [u,v,w]=[a,b,c].map(p=>positionOnPath(p,t,{}));
    assert.ok(Math.abs(Math.hypot(u.x-v.x,u.z-v.z)-.96)<1e-6);
    for(const j of [u,v])assert.ok(inQiansePlaza(j.x,j.z));
    for(const side of [-1,1])assert.ok(onMartLink(w.x,w.z+side*(.32+c.dodge)));
  }
});
