import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import {compactPlates} from '../qingyi-fronts.js';

test('青怡居 compact address tiles stay distinct and upright across the sixteenth-column wrap',()=>{
  for(const n of [1,6,12,16,17,21,32,33,166]){
    const plans=Array.from({length:n},(_,j)=>({qingyi:{street:'青怡六街',address:'六街'+(j+1)+'栋'}}));
    const tiles=[],mats={},pen={
      setTransform(x,b,c,y){assert.deepEqual([x,b,c,y],[.5,0,0,.5]);},
      fillRect(){},strokeRect(){},
      fillText(text,x,y){if(/^\d+$/.test(text))tiles.push([text,x/2,y/2]);}
    };
    const plates=compactPlates({cv:(w,h)=>[{width:w/4,height:h/4},pen],
      tx:t=>new Texture(t),mats,night:[]},plans);
    const {width,height}=mats.qingyiNumber.map.image;
    assert.ok(width<=1024&&height<=1024);
    assert.ok(width*height<(n+height/64)*64*64);
    assert.equal(plates.size,n);
    assert.equal(new Set(tiles.map(([,x,y])=>[x,y].join())).size,n);
    for(const [i,p] of plans.entries()){
      const [[l,b],[r],[,t]]=plates.get(p.qingyi.address);
      assert.ok(l>0&&r<1&&b>0&&t<1);
      assert.ok(Math.abs((r-l)*width-62)<1e-8&&Math.abs((t-b)*height-62)<1e-8);
      const [text,x,y]=tiles[i];
      assert.equal(text,String(i+1));
      assert.ok(l*width<x&&x<r*width&&(1-t)*height<y&&y<(1-b)*height);
    }
  }
});
