import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {spatialHash} from '../navigation.js';
import {litterModels} from '../models.js';
import {coverRoads,coverCount,coverLayer,leafMargin,grassMargin} from '../ground-cover.js';

test('cover includes all possible kerb and villa margins in a patch, even at negative grid boundaries',()=>{
  for(const c of [-26,-22,-2,2,22,26]){
    const index=spatialHash(24);
    const edge=(i,d)=>{
      const a=c+2+(2+d)/Math.SQRT2;
      const road=[[a,a],[a+5,a+5],{i,w:4}];
      index.put(c,c,c,c,road);
      return road;
    };
    const a=edge(1,2.15),b=edge(649,3.45);
    edge(1,2.2);edge(649,3.5);
    for(const u of [-2,1.99999])for(const v of [-2,1.99999])
      assert.equal(index.get(c+u,c+v),index.get(c,c));
    assert.deepEqual(coverRoads(index,c,c),[a,b]);
    assert.deepEqual(coverRoads(index,c+24,c+24),[]);
  }
});
test('only the latest live colour and matrix prefixes need uploading',()=>{
  const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),12);
  m.setColorAt(0,new T.Color());
  for(const n of [12,4,0,2,9]){
    const v=m.instanceMatrix.version;
    coverCount(m,n);
    assert.equal(m.count,n);
    assert.equal(m.instanceMatrix.version,v+Number(n>0));
    if(n)for(const b of [m.instanceColor,m.instanceMatrix])
      assert.deepEqual(b.updateRanges,[{start:0,count:n*b.itemSize}]);
  }
});

function patchBatch(max,pad){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),max);
  mesh.setColorAt(0,new T.Color());
  const batch=coverLayer(mesh,pad);
  const add=(...xs)=>{
    const m=new Float32Array(xs.length*16),c=new Float32Array(xs.length*3);
    xs.forEach((x,i)=>{
      new T.Matrix4().makeTranslation(x,0,0).toArray(m,16*i);
      c[3*i]=x;
    });
    batch.add(m,c);
  };
  const view=new T.Frustum().setFromProjectionMatrix(new T.Matrix4());
  function visible(expected){
    assert.equal(mesh.count,expected.length);
    for(const [i,x] of expected.entries()){
      assert.equal(mesh.instanceMatrix.array[16*i+12],x);
      assert.equal(mesh.instanceColor.getX(i),x);
    }
  }
  return {...batch,mesh,add,view,visible};
}
test('the selected patch budget and order are independent of direction and include swaying tips',()=>{
  const {add,view,visible,draw,mesh,reset}=patchBatch(6,grassMargin);
  add(-7,-8);add(1.75);add(2,3);add(-.5,0);add(1);
  draw(view);visible([1.75,1]);
  const version=mesh.instanceMatrix.version;
  draw(view);assert.equal(mesh.instanceMatrix.version,version);
  view.planes[0].constant=5;
  draw(view);visible([1.75,1,2,3]);
  draw();visible([-7,-8,1.75,2,3,1]);
  draw(view);visible([1.75,2,3,1]);
  reset();add(-9,-.75);draw(view);visible([-9,-.75]);
  reset();draw(view);visible([]);
});
test('newly visible kerb heaps reuse a stable prefix and retain unflushed colour and position changes',()=>{
  const {add,view,visible,draw,mesh,reset}=patchBatch(12,leafMargin);
  add(0,.75);add(1.5,1.75);add(2.25);add(-.25);
  draw(view);visible([0,.75,-.25]);
  const attrs=[mesh.instanceMatrix,mesh.instanceColor];
  for(const a of attrs)a.clearUpdateRanges();
  view.planes[0].constant=1.5;
  draw(view);visible([0,.75,-.25,1.5,1.75]);
  view.planes[0].constant=3;
  draw(view);visible([0,.75,-.25,1.5,1.75,2.25]);
  for(const a of attrs)assert.deepEqual(a.updateRanges,[{start:3*a.itemSize,count:3*a.itemSize}]);
  draw(view);visible([0,.75,-.25,1.5,1.75,2.25]);
  reset();add(0,.75);add(-.25);
  view.planes[0].constant=-3;
  draw(view);visible([]);
  view.planes[0].constant=1;
  draw(view);visible([0,.75,-.25]);
  for(const a of attrs)assert.deepEqual(a.updateRanges,[{start:0,count:3*a.itemSize}]);
});

test('the largest tilted leaf in a kerb heap and wind-blown grass tips remain in the padded bounds',()=>{
  const {leaf,grass}=litterModels(),tip=new T.Vector3();
  const points=leaf.attributes.position;
  for(let i=0;i<points.count;i++)assert.ok(tip.fromBufferAttribute(points,i).length()*2.1<leafMargin);
  const blades=grass.attributes.position;
  for(let i=0;i<blades.count;i++){
    const {x,y,z}=tip.fromBufferAttribute(blades,i);
    assert.ok(Math.hypot(Math.abs(x)+.18*y,z)*2.46<grassMargin);
    assert.ok(y*2.05<grassMargin);
  }
  const {add,draw,view,mesh}=patchBatch(1,leafMargin);
  const transform=new T.Matrix4().makeRotationFromEuler(new T.Euler(.01,.02,-.305))
    .scale(new T.Vector3().setScalar(2.09)).setPosition(-1.082,0,0);
  assert.ok(view.containsPoint(tip.fromBufferAttribute(points,3).applyMatrix4(transform)));
  add(-1.082);draw(view);
  assert.equal(mesh.count,1);
});
