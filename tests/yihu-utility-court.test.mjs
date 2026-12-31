import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {trike} from '../yihu-utility-court.js';
import {yardPoint} from '../yihu-utility-plan.js';
import {northPoint} from '../yihu-north-plan.js';

W.setData(data);
W.prepRoads();

for(const [p,a,cover] of [[yardPoint(196.55,4.328),2.48],
  [northPoint(26.627,5.747),1.443,'#548786'],[northPoint(55.41,8.859),2.994,'#225646']]){
  test('covered cart has paired rear-facing mirrors at '+p.join(),()=>{
    const u=new Vector3(Math.cos(a),0,-Math.sin(a)),v=new Vector3(Math.sin(a),0,Math.cos(a));
    const hub=new Vector3(p[0],W.ground(...p),p[1]);
    const glass=[new Set(),new Set()];
    let panels=0;
    trike({ground:W.ground,box(){},solid(...q){assert.deepEqual(q,[...p,1.257,2.684,a])},
      buf:()=>({quad(A,B,C,D,N){
        if(A[1]<hub.y+1)return;
        panels++;
        const [l,r,s,t,n]=[A,B,C,D,N].map(q=>new Vector3(...q));
        assert.ok(Math.abs(n.length()-1)<1e-7);
        for(const [b,c] of [[r,s],[s,t]])
          assert.ok(b.clone().sub(l).cross(c.clone().sub(l)).dot(n)>0);
        if(n.dot(v)>-.9)return;
        for(const q of [l,r,s,t]){
          const offset=q.sub(hub).dot(u);
          assert.ok(Math.abs(offset)>.62&&Math.abs(offset)<.77);
          assert.ok(n.dot(u)*offset<0);
          glass[Number(offset>0)].add(q.toArray().join());
        }
      }})
    },p,a,cover);
    assert.equal(panels,28);
    assert.deepEqual(glass.map(q=>q.size),[8,8]);
  });
}
