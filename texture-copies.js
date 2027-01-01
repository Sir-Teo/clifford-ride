import {Source} from './lib/three.module.min.js';
import {releasePaint} from './static-paint.js';
import {loadImage} from './loading.js';

// The person being played can also be one of the crowd. Textures with one
// Source and the same settings share a decoded picture and its upload.
export const walkerModel='male_adult_06';
const people=new Map();
export async function loadPicture(path){
  if(!/male_/.test(path))return new Source(await loadImage(path));
  let entry=people.get(path);
  if(!entry){
    entry={users:0,source:loadImage(path).then(image=>new Source(image))};
    people.set(path,entry);
    const mine=entry;
    entry.source.catch(()=>{if(people.get(path)===mine)people.delete(path)});
  }
  entry.users++;
  return entry.source;
}
// Let go of a picture after the last figure using it is gone.
export function dropPicture(path){
  const entry=people.get(path);
  if(entry&&--entry.users<=0)people.delete(path);
}

// Opt in model artwork at its owner. Never assume that an arbitrary
// CanvasTexture attached to a scene mesh (e.g. the speedometer) is fixed.
const artwork=new WeakSet();
export function fixedArtwork(texture){
  artwork.add(texture);
}

export function releasePixels(texture){
  // Keep the DataTexture source and its dimensions for Three. The ride
  // rebuilds the scene after context loss instead of reusing this upload.
  texture.image.data=null;
  texture.onUpdate=null;
}

// Run once after the static materials and model instances have been built.
// The district registry contains immutable surface maps. Wetness, lighting
// and the scrolling fountain change uniforms or UVs, not the pixels.
export function releaseSurfaceCopies(materials,scene){
  const fixed=new Set(Object.values(materials)),seen=new Set(),images=new Map();
  function visit(texture,eligible){
    if(!texture?.isTexture||!texture.image)return;
    const image=texture.image;
    // An emissive layer and its colour often share *one* texture. Different
    // texture objects, even clones sharing a Source, can have different GL
    // sampler keys and upload separately. Leave those images alone.
    if(images.has(image)&&images.get(image)!==texture)images.set(image,null);
    else if(eligible||artwork.has(texture))images.set(image,texture);
    else images.set(image,null);
  }
  function inspect(m){
    if(!m||seen.has(m))return;
    seen.add(m);
    if(Array.isArray(m)){m.forEach(inspect);return}
    for(const key of ['map','emissiveMap','normalMap','bumpMap','metalnessMap','roughnessMap','alphaMap'])
      visit(m[key],fixed.has(m));
    if(m.uniforms)for(const u of Object.values(m.uniforms))visit(u?.value,false);
  }
  fixed.forEach(inspect);
  scene.traverse(o=>inspect(o.material));
  for(const [image,t] of images){
    if(!t||t.onUpdate||!t.version)continue;
    // Some sites pass a decoded HTMLImageElement through CanvasTexture.
    // Only the actual drawing surfaces can have their backing store freed.
    if((t.isCanvasTexture||artwork.has(t))&&typeof image.getContext==='function')
      t.onUpdate=releasePaint;
    else if(t.isDataTexture&&ArrayBuffer.isView(image.data))t.onUpdate=releasePixels;
  }
}
