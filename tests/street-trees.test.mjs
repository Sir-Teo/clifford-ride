import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {streetTree,streetBark,companionTree,barkNormals,horizonPalm,fanCrown} from '../street-trees.js';
import {shrubShoots} from '../shrub-shoots.js';
import {rng} from '../world.js';

const types=[[17,0],[38,0],[29,1],[58,1],[43,2]];
test('every leader of each street tree grows from wood and ends in a cluster',()=>{
  for(const [seed,type] of types){
    const t=streetTree(seed,type,rng);
    const base=t.W[0][0],nodes=new Set([base]);
    assert.ok(base.y<0);
    assert.deepEqual(t,streetTree(seed,type,rng));
    for(const [a,b,r0,r1] of t.W){
      assert.ok(nodes.has(a)&&!nodes.has(b));
      assert.ok(r0>0&&r1>=0&&b.distanceTo(a)>.1);
      nodes.add(b);
    }
    assert.ok(t.tips.every(p=>nodes.has(p)&&p.y>2.2&&p.y<8.2));
    const top=Math.max(...t.tips.map(p=>p.y));
    assert.ok(top>(type===2?5.4:7.5));
    const forks=t.paths.filter(p=>p.level===2);
    assert.ok(new Set(forks.map(p=>p.points[0].y)).size>=3);
  }
});

test('three detail levels reach the same secondary forks without changing the distant profile',()=>{
  for(const [seed,type] of types){
    const tree=streetTree(seed,type,rng),original=JSON.stringify(tree);
    for(const [close,compact,limit] of [[false,false,220],[true,true,450],[true,false,960]]){
      const g=streetBark(tree,close,compact),{position:p,normal:n}=g.attributes;
      assert.ok(g.index.count/3<=limit);
      if(close){
        // Rings close after eight or ten sides. Check the flare joins
        // the ground within the original trunk clearance radius.
        const sides=compact?8:10;
        assert.ok(Math.abs(p.getX(0)-p.getX(sides))<1e-6);
        assert.ok(Math.abs(p.getZ(0)-p.getZ(sides))<1e-6);
        const radius=i=>Math.hypot(p.getX(i),p.getZ(i));
        const ring=start=>Array.from({length:sides},(_,j)=>radius(start+j));
        const mean=row=>row.reduce((a,b)=>a+b,0)/row.length;
        assert.ok(mean(ring(0))>mean(ring(2*(sides+1)))*1.2);
        assert.ok(Math.max(...ring(0))<.5);
        const cut=p.count-1;
        assert.ok(p.getY(cut)>1&&p.getY(cut)<2.3);
        assert.ok(radius(cut)<.5);
      }
      const vertices=Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i));
      for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
      for(let i=0;i<n.count;i++)assert.ok(Math.abs(new Vector3().fromBufferAttribute(n,i).length()-1)<1e-5);
      const ix=g.index.array;
      for(let i=0;i<ix.length;i+=3){
        const a=vertices[ix[i]],b=vertices[ix[i+1]],c=vertices[ix[i+2]];
        assert.ok(a&&b&&c);
        assert.ok(b.clone().sub(a).cross(c.clone().sub(a)).length()>1e-7);
      }
      const layer=close&&!compact?4:3;
      for(const [a,b,r0,r1,k] of tree.W){
        if(k!==layer)continue;
        assert.ok(vertices.some(v=>v.distanceToSquared(b)<1e-10));
      }
      assert.equal(JSON.stringify(tree),original);
      g.dispose();
    }
  }
});

test('tree form follows the planting, independent of the order in the district',()=>{
  const spots=[-562.5,-555.4,-547.3,-541.6,-535.2].map(z=>({x:232.3,z}));
  const forms=spots.map(companionTree);
  assert.deepEqual(spots.slice().reverse().map(companionTree).reverse(),forms);
  assert.deepEqual(new Set(forms),new Set([0,1]));
});

test('tree and shrub leaf sprays paint repeatably within their shared texture budget',()=>{
  function draw(options){
    let count=0,total=0;
    const g={createLinearGradient:()=>({addColorStop(){}}),fill(){count++}};
    for(const name of ['save','restore','rotate','translate','beginPath','moveTo','lineTo','stroke','bezierCurveTo'])
      g[name]=(...args)=>{for(const v of args)total+=v};
    shrubShoots(g,rng,options);
    assert.ok(Number.isFinite(total)&&count>520&&count<965);
    return {count,total};
  }
  const garden=draw(),street=draw({seed:275,hue:85,density:29,width:1.08});
  assert.deepEqual(garden,draw());
  assert.notDeepEqual(garden,street);
  assert.notDeepEqual(street,draw({seed:220,hue:96,density:31,width:1.13}));
});

test('normal field follows the bark photo across the horizontal seam without extra canvases',()=>{
  for(const width of [256,512,1024]){
    const data=new Uint8Array(width*width*4);
    for(let y=0;y<width;y++)for(let x=width-3;x<width;x++)data[(y*width+x)*4+1]=100;
    const {size,pixels}=barkNormals({width,data});
    assert.equal(size,Math.min(width,512));
    assert.equal(pixels.byteLength,size*size*4);
    assert.ok(pixels[0]>170);
    assert.deepEqual(Array.from(pixels.slice(20,24)),[128,128,255,255]);
  }
});

test('the north drive has nine fan palms with a continuous crown profile in both modes',()=>{
  const row=data.items.filter(([x,z,k])=>k===1&&horizonPalm({x:x/10,z:z/10}));
  assert.equal(row.length,9);
  assert.equal(horizonPalm({x:1272.5,z:227.8}),false);
  let previous;
  for(const close of [true,false]){
    const g=fanCrown(close,rng),{position:p,uv}=g.attributes;
    assert.ok(g.index.count/3<=(close?430:180));
    assert.ok(g.index.array.every(i=>i>=0&&i<p.count));
    assert.ok(uv.array.every(v=>v>=0&&v<=1));
    assert.ok(p.array.every(Number.isFinite));
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    assert.ok(max.y>6.9&&max.y<7.5&&min.y>1.1);
    if(previous)assert.ok(Math.abs(previous-max.y)<.04);
    previous=max.y;
    g.dispose();
  }
});
