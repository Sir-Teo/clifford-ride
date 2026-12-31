import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {trike,utilityCourt} from '../yihu-utility-court.js';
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

test('the five bins meet the incline, with the large pale triangle at the uphill end',()=>{
  const bins=[],marks=[],solids=[];
  utilityCourt({ground:W.ground,sign(){},cyl(){},ball(){},
    box(m,x,y,z,w,h,d,c,a){
      if(c==='#292d2f'||c==='#284e88')bins.push({x,y,z,w,h,d,c,a});
    },
    solid(x,z,w,d,a){if(w===.528)solids.push([x,z,w,d,a])},
    buf:()=>({quad(a,b,c,d,n,uv,col){
      if(col[0]===.49)marks.push({a,b,c,d,n});
    }})
  });
  assert.equal(bins.length,15);
  assert.equal(solids.length,5);
  for(let i=0;i<5;i++){
    const [{x,y,z,w,h,d,c,a},lid,top]=bins.slice(3*i);
    assert.deepEqual([x,z],yardPoint(208.45+i*.628,3.552));
    assert.deepEqual(solids[i],[x,z,.528,.59,a]);
    assert.equal(c,[2,4].includes(i)?'#292d2f':'#284e88');
    assert.ok(lid.w>w&&lid.d>d&&top.w<w&&top.d<d);
    assert.ok(Math.abs(lid.y-y-h)<1e-6&&Math.abs(top.y-lid.y-lid.h)<1e-6);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
      const depth=W.ground(X,Z)+.12-y;
      assert.ok(depth>=0&&depth<.1,depth);
    }
  }
  const {x,y,z,a:yaw}=bins[12];
  assert.equal(marks.length,5);
  for(const {a,b,c,d,n} of marks){
    assert.ok(n[0]<0&&n[2]<0);
    for(const [X,Y,Z] of [a,b,c,d]){
      assert.ok(Math.abs((X-x)*Math.sin(yaw)+(Z-z)*Math.cos(yaw)+.274)<1e-6);
      assert.ok(Y>y&&Y<bins[13].y);
    }
  }
});
