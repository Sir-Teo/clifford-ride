import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import {fittingModels} from '../fittings.js';

const models=fittingModels();
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} vs ${b}`);
const point=(attr,index)=>new Vector3().fromBufferAttribute(attr,index);

test('all wall fittings stay in the original instance and triangle budgets',()=>{
  const repeat=fittingModels();
  for(const [name,limit] of Object.entries({win:40,bare:358,pots:448,ac:196})){
    const [g,m]=models[name];
    assert.ok(m.vertexColors && !Array.isArray(m) && !g.groups.length);
    assert.ok(g.index.count/3<=limit);
    const {position,normal,color}=g.attributes;
    assert.equal(position.count,normal.count);
    assert.equal(position.count,color.count);
    for(const [key,a] of Object.entries(g.attributes)){
      assert.ok(a.array.every(Number.isFinite));
      assert.deepEqual(a.array,repeat[name][0].attributes[key].array);
    }
    for(let i=0;i<g.index.count;i+=3){
      const [a,b,c]=g.index.array.subarray(i,i+3);
      const p=point(position,a),n=point(normal,a);
      near(n.length(),1);
      const cross=point(position,b).sub(p).cross(point(position,c).sub(p));
      assert.ok(cross.lengthSq()>1e-12 && cross.normalize().dot(n)>.999,`${name} triangle ${i/3}`);
    }
  }
});

test('the shelf meets the sill and all three planters sit on it, behind the bars',()=>{
  const bars=models.bare[0].attributes.position;
  const planted=models.pots[0].attributes.position;
  assert.deepEqual(planted.array.subarray(0,bars.array.length),bars.array);
  // The cage sits 20 mm off the facade and the stonework starts at 5 mm.
  const shelf=[];
  for(let i=0;i<bars.count;i++)if(bars.getY(i)<-.574)shelf.push(bars.getZ(i));
  near(Math.min(...shelf)+.02,.17+.005);
  const feet=new Set();
  for(let i=bars.count;i<planted.count;i++){
    const {x,y,z}=point(planted,i);
    assert.ok(Math.abs(x)<.51 && y>=-.560001 && y<.5 && z>.17 && z<.4);
    if(Math.abs(y+.56)<1e-6)feet.add(Math.round(x*3));
  }
  assert.deepEqual([...feet].sort(),[-1,0,1]);
});

test('the condenser has two wall rails, an 845 × 595 × 300 mm case and a shallow fan guard',()=>{
  const p=models.ac[0].attributes.position;
  const rails=new Set(),body=[];
  for(let i=0;i<p.count;i++){
    const v=point(p,i);
    if(v.z<0){
      near(v.z+.01,0);
      rails.add(Math.sign(v.x));
    }
    if((v.y>-.298 && v.z>.05 && v.z<.356) || v.y>.29)body.push(v);
    assert.ok(v.y>=-.35 && v.z<.374);
  }
  assert.equal(rails.size,2);
  for(const [axis,size] of Object.entries({x:.845,y:.595,z:.3})){
    const coords=body.map(v=>v[axis]);
    near(Math.max(...coords)-Math.min(...coords),size);
  }
});
