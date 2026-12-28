// Keep the sampler layout fixed even when a facade is outside the view.
// Paint a small distant copy on the first draw, then upload the detail once
// at street range. Each canvas belongs to one texture and can be released.
import {MeshStandardMaterial,Texture,SRGBColorSpace} from './lib/three.module.min.js';
import {releasePaint} from './static-paint.js';

export function facadePaint(cv,x,z,options,draw){
  const map=new Texture(),light=options.emissive?new Texture():null;
  const material=new MeshStandardMaterial({...options,map,emissiveMap:light});
  const layers=light?[map,light]:[map];
  for(const t of layers){
    t.colorSpace=SRGBColorSpace;
    t.anisotropy=8;
  }
  material.onBeforeRender=(_renderer,_scene,{position:p})=>{
    const near=(x-p.x)**2+(z-p.z)**2+(p.y-18)**2<250**2;
    if(map.image&&!near)return;
    function canvas(w,h){
      if(near)return cv(w,h);
      const [c,g]=cv(w/4,h/4);
      g.scale(.25,.25);
      return [c,g];
    }
    const images=draw(canvas);
    layers.forEach((t,i)=>{
      if(t.image)t.dispose();
      t.image=images[i];
      t.needsUpdate=true;
      t.onUpdate=releasePaint;
    });
    if(near)delete material.onBeforeRender;
  };
  return material;
}
