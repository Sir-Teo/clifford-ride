// The estate's seven photographed surfaces at their full scanned size.
//
// world.js paints with 1K copies of seven CC0 scans from Poly Haven. Here
// the same scans return at 4K and 8K with their measured height, normals,
// roughness and occlusion. See docs/surfaces.md. If the files or the GPU
// features are missing the ride keeps its earlier materials.
import {surfaceLevel} from './surface-level.js';
import {surfaceCache} from './neural-pages.js';
import {scanned,useCache,scan} from './scan-shading.js';
import {pageFeedback} from './page-feedback.js';

const files=['concrete','asphalt','paving','plaster','grass','rooftile','bark'];
// Brightness, tint and contrast are those which world.js and models.js give
// the 1K copies. Slab grids keep random shifts on the joints.
const styles={
  lane:['asphalt_04',{look:[150,.35,1.15],cells:1.6,tiling:1,relief:.005}],
  road:['clean_asphalt',{look:[92,.6,1.25],cells:1.4,tiling:1,relief:.004}],
  pave:['rectangular_paving',{look:[150,.75,1.05],tiling:3,joints:[10,5],relief:.006}],
  plain:['white_plaster_02',{look:[240,.5,.4],cells:1.1,tiling:2,relief:.003,bump:.8}],
  tile:['clay_roof_tiles_03',{look:[116,1,1.05],cells:.5,tiling:2,joints:[12,4],relief:.05}],
  academyTurf:['leafy_grass',{look:[156,.82,1.52],cells:1.7,tiling:1,relief:.04}],
  terrain:['leafy_grass',{look:[1,.5,.95],cells:1.7,tiling:1,relief:.06,detail:true,mask:'lawn',uv:'vTurf.xy*.5',bump:1}]
};
styles.bark=['japanese_camphor_bark',{look:[150,.68,1.08],tiling:0,relief:.015}];
// Painted façades keep their sheets. The plaster scan adds its grain and
// hollows by position on the wall, everywhere but on the glass.
const wall=['white_plaster_02',{look:[1,.5,.55],cells:1.1,tiling:2,relief:.003,bump:.7,detail:true,
  uv:'(abs(vNo.y)>.7?vP.xz:abs(vNo.x)>abs(vNo.z)?vP.zy:vP.xy)',
  mask:'(1.-smoothstep(.08,.35,texture2D(metalnessMap,vMapUv).r))*(1.-smoothstep(45.,80.,length(vViewPosition)))'}];
// Squares and paths painted as one picture. The grain goes on all but the
// painted grass, and ends where a screen pixel is wider than the grains.
const painted=([w,d])=>['asphalt_04',{look:[1,.3,.7],cells:1.6,tiling:1,relief:.004,detail:true,fit:[w/4.04,d/4.04],uv:'(vMapUv*scanFit)',
  mask:'(1.-smoothstep(1.06,1.2,diffuseColor.g/max(max(diffuseColor.r,diffuseColor.b),1e-3)))*(1.-smoothstep(40.,70.,length(vViewPosition)))'}];
const same={kerb:'plain'};
const STEPS=[[0,0],[0,0],[5,0],[8,4]];           // relief and sun steps by surface level

export async function loadRealSurfaces(renderer,{compact=false,base='./tex/scan/'}={}){
  const q=new URLSearchParams(location.search).get('surface');
  if(q==='0')return null;
  const gl=renderer.getContext();
  if(!(gl instanceof WebGL2RenderingContext)||gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)<16)return null;
  try{
    // 18 x 18 pages take 2 x 23 MB. The phone has 9 x 9, 2 x 6 MB.
    const cache=await surfaceCache(renderer,files.map(f=>base+f+'.ntc'),{side:compact?9:18,perFrame:compact?2:3});
    useCache(cache);
    scan.scanSteps.value.set(compact?4:8,compact?2:4);
    const feedback=pageFeedback(renderer,cache,{every:compact?4:3});
    let last=null;
    return {cache,feedback,scan,
      seen(...view){
        // The governor trims relief before it lowers the resolution.
        scan.scanSteps.value.fromArray(STEPS[surfaceLevel.value]);
        last=view;feedback.update(...view)},
      settle:()=>feedback.settle(...last),
      install(scene,mats){
        const by=new Map(),maps=new Map(),done=new Set();
        for(const k in styles)if(mats[k]){by.set(mats[k],styles[k]);if(mats[k].map&&k!=='terrain')maps.set(mats[k].map,styles[k])}
        by.set(mats.paint,null);                       // reads the road picture as a wear mask
        for(const k in same)if(mats[k])by.set(mats[k],styles[same[k]]);
        for(const m of Object.values(mats))if(m?.metalnessMap&&!by.has(m))by.set(m,wall);   // only façades mark their glass
        scene.traverse(o=>{
          if(!o.isMesh)return;
          for(const m of [o.material].flat()){
            // Clones share the picture, not the hook.
            const style=by.has(m)?by.get(m):m.name==='bark'?styles.bark:((m.isMeshStandardMaterial&&!m.transparent&&maps.get(m.map))||(m.userData.ground&&painted(m.userData.ground)));
            if(!style||done.has(m))continue;
            done.add(m);
            scanned(m,cache,...style);
            m.needsUpdate=true;
          }
        });
        feedback.mark(scene);
        return done.size;
      }};
  }catch(e){
    console.warn('Using the smaller surface pictures',e);
    return null;
  }
}
