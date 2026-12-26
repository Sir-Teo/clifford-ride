import test from 'node:test';
import assert from 'node:assert/strict';
import {CanvasTexture,SRGBColorSpace} from '../lib/three.module.min.js';
import {makeMingwangShops} from '../mingwang-shops.js';

function build(){
  const cells=[],maps=[],night=[],mats={};
  function cv(width,height){
    const canvas={width,height};
    let cell;
    const gradient=()=>({addColorStop(offset){assert.ok(offset>=0&&offset<=1)}});
    const ctx={
      translate(x,y){assert.equal(y,0);cells.push(cell={x,labels:new Set(),marks:0})},
      rect(x,y,w,h){cell.bounds=[x,y,w,h]},clip(){cell.clipped=true},
      fillText(s,x,y){if(y<35)cell.labels.add(s)},restore(){},
      createLinearGradient:gradient,createRadialGradient:gradient,
      drawImage(c){canvas.source=c}
    };
    for(const k of ['save','fill','beginPath','ellipse','lineTo','closePath','fillRect'])
      ctx[k]=(...a)=>{
        assert.ok(a.every(Number.isFinite));
        if(cell&&k==='fillRect')cell.marks++;
      };
    return [canvas,ctx];
  }
  const tx=c=>{
    maps.push(c);
    const t=new CanvasTexture(c);
    t.colorSpace=SRGBColorSpace;
    return t;
  };
  const W={cv,tx,night,mats};
  makeMingwangShops(W);
  return {W,cells,maps,material:mats.mingShops};
}

test('one clipped storefront per sixteenth with eight quieter, unlettered bays',()=>{
  const {cells,maps,material}=build();
  const {width,height}=maps[0];
  assert.equal(material.map.image,maps[0]);
  assert.ok(material.map.flipY);
  assert.equal(cells.length,16);
  assert.ok(width<=4096&&height<=256);
  for(const [i,c] of cells.entries()){
    assert.ok(c.clipped&&c.marks>60);
    assert.deepEqual(c.bounds,[0,0,width/16,height]);
    assert.equal(c.x,i*width/16);
    if(i<8){
      assert.ok([...c.labels].some(s=>/[A-Z]/.test(s)));
      assert.ok([...c.labels].some(s=>/\p{Script=Han}/u.test(s)));
    }else assert.equal(c.labels.size,0);
  }
  assert.equal(new Set(cells.slice(0,8).map(c=>[...c.labels].join(''))).size,8);
});

test('daylight and night share a single material and a reduced lamp map',()=>{
  const {W,maps,material}=build();
  makeMingwangShops(W);
  assert.equal(maps.length,2);
  assert.equal(W.night.length,1);
  const [[shop,night,day]]=W.night;
  assert.equal(shop,material);
  assert.ok(material.emissiveIntensity===day&&night>day);
  assert.equal(shop.emissiveMap.image.source,shop.map.image);
  assert.equal(maps[1].width/maps[0].width,maps[1].height/maps[0].height);
  assert.ok(maps[1].width<=maps[0].width/4);
  assert.ok(shop.emissive.r>shop.emissive.b);
});
