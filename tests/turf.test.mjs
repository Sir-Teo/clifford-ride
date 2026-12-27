import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import {turfDetail,turfMaterial,marginMask} from '../turf.js';
import {rng} from '../world.js';
import {fuhuaLighting} from '../fuhua-light.js';
import {parkRoute} from '../park-walk.js';

test('one small seamless tile holds grass density, two signed gradients and blade tone',()=>{
  const a=turfDetail(rng(7524)),b=turfDetail(rng(7524));
  const {width:w,height:h,data}=a.image;
  assert.equal(w,256);assert.equal(h,256);
  assert.equal(data.byteLength,256*1024);
  assert.deepEqual(data,b.image.data);
  assert.equal(a.wrapS,T.RepeatWrapping);assert.equal(a.wrapT,T.RepeatWrapping);
  assert.equal(a.minFilter,T.LinearMipmapLinearFilter);
  const mean=[0,0,0,0],variation=[0,0,0,0];
  for(let i=0;i<data.length;i++){
    mean[i%4]+=data[i]/(w*h);
    variation[i%4]+=Math.abs(data[i]-128)/(w*h);
  }
  assert.ok(mean.every(v=>v>120&&v<136));
  assert.ok(variation.every(v=>v>20));
  // First and last texels lie one sample apart in each direction.
  const pixel=(x,y)=>data[(y*w+x)*4];
  let horizontal=0,vertical=0;
  for(let i=0;i<w;i++){
    horizontal+=Math.abs(pixel(0,i)-pixel(w-1,i));
    vertical+=Math.abs(pixel(i,0)-pixel(i,h-1));
  }
  assert.ok(horizontal/w<8&&vertical/h<8);
});

test('margins follow streets, sidewalks, Qianse walk and building outlines at both resolutions',()=>{
  for(const s of [1536/4700,4096/4700]){
    const calls=[];
    const ctx={
      save(){},restore(){},scale(x,y){assert.equal(x,s);assert.equal(y,s)},
      translate(x,z){assert.deepEqual([x,z],[2350,1900])},
      beginPath(){this.path=[]},lineTo(x,y){this.path.push([x,y])},
      closePath(){this.path.push(this.path[0])},
      stroke(){
        assert.equal(this.globalCompositeOperation,'destination-out');
        calls.push([this.lineWidth,this.path]);
      }
    };
    const line=[[-7,9],[8,2]],plot=[[1,1],[2,1],[1,2]];
    marginMask(ctx,s,[-2350,2350,-1900,1860],[[7,4.6,0,line],[5,10,1,line]],[plot]);
    assert.deepEqual(calls[0][1],line);
    assert.ok(Math.abs(calls[0][0]-5.86)<1e-6);
    assert.ok(Math.abs(calls[1][0]-15.12)<1e-6);
    assert.deepEqual(calls[2][1],parkRoute);
    assert.deepEqual(calls.at(-1),[2.4,[...plot,plot[0]]]);
  }
});

test('Fu Hua night illumination and the terrain detail use the same opaque material',()=>{
  const terrain=new T.MeshStandardMaterial({map:new T.Texture()}),photo=new T.Texture();
  const shader={...T.ShaderLib.standard,uniforms:{}};
  turfMaterial(terrain,photo,rng(7524));
  fuhuaLighting({terrain},()=>18).setLevel(.78);
  terrain.onBeforeCompile(shader);
  assert.equal(shader.uniforms.fuLevel.value,.78);
  assert.equal(shader.uniforms.turfPhoto.value,photo);
  assert.equal(shader.uniforms.turfTile.value.image.width,256);
  assert.equal(terrain.transparent,false);
  assert.ok(shader.fragmentShader.includes('diffuseColor.a=opacity'));
  assert.ok(shader.fragmentShader.includes('irradiance+=pool.rgb'));
  assert.equal(shader.fragmentShader.match(/texture2D\(turf/g).length,5);
});
