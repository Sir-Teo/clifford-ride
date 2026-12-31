// The opening photograph of Exit B shows pale flecked granite, fine
// joints and three green-headed notices on the stair side of the glass.
// Mip the aggregate separately from the approach's larger interlock.
import * as T from './lib/three.module.min.js';

function stoneMap(paving){
  const size=128,d=new Uint8Array(size*size*4);
  let seed=173;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let z=0;z<size;z++)for(let x=0;x<size;x++){
    const i=(z*size+x)*4;
    let light;
    if(paving){
      const y=z%32,a=(x+(z%64<32?0:32))%64;
      const joint=Math.min(a,y),chip=noise()>.97?12:0;
      light=(joint<2?115:joint===2?216:185)+noise()*33-chip;
    }else{
      const flake=noise();
      light=flake<.1?62+noise()*98:192+noise()*63;
    }
    d[i]=light;d[i+1]=light;d[i+2]=light-3;d[i+3]=255;
  }
  const map=new T.DataTexture(d,size,size);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.anisotropy=4;
  map.repeat.setScalar(paving?2.52:5.5);
  map.needsUpdate=true;
  return new T.MeshStandardMaterial({vertexColors:true,map,roughness:paving?.87:.68});
}

export function metroStone(mats){
  mats.metroGranite??=stoneMap(false);
  mats.metroBlock??=stoneMap(true);
}

// The three sheets carry original travel reminders. Preserve the two
// faces for riders looking along the wall and towards the stairs.
export function noticeStrip(g,w,h){
  g.save();
  g.scale(w/450,h/200);
  for(const [j,title] of ['市广路站','乘车须知','安全提示'].entries()){
    const x=j*150;
    g.fillStyle='#f6f6e9';g.fillRect(x+2,0,146,200);
    g.fillStyle='#286845';g.fillRect(x+2,0,146,23);
    g.fillStyle='#fff';g.font='bold 16px sans-serif';g.fillText(title,x+75,12);
    g.fillStyle='#a82c2b';g.font='bold 14px sans-serif';
    g.fillText(['22号线','先下后上','握紧扶手'][j],x+75,40);
    for(let i=0;i<6;i++){
      const y=i*22+56;
      g.fillStyle=i%2?'#617064':'#946e55';
      g.beginPath();g.arc(x+17,y+4,5,0,Math.PI*2);g.fill();
      for(let k=0;k<2;k++){
        g.fillStyle='#526362';g.fillRect(x+29,y+k*6,k?73+(i*j*31)%27:102,2);
      }
    }
  }
  g.restore();
}

// Only the new finishes respond to the ceiling strips. The finishes
// use existing maps and no extra live lights.
export function metroBFinish(mats,night){
  metroStone(mats);
  if(!night||mats.metroBlue)return;
  mats.metroBlue=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,
    emissive:'#174279',emissiveIntensity:.39});
  mats.metroSteel=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,
    roughness:.37,emissive:'#e5efe8',emissiveIntensity:0});
  // Preserve the different reflectance of the magenta frames, steel
  // fittings and dark rubber where light reaches them from the soffit.
  mats.metroSteel.shareKey='metro-steel';
  mats.metroSteel.customProgramCacheKey=()=>'metro-steel';
  mats.metroSteel.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=diffuseColor.rgb;');
  };
  mats.metroBlock.emissive.set('#eed8bf');
  mats.metroBlock.emissiveMap=mats.metroBlock.map;
  mats.metroGranite.emissive.set('#ffefd8');
  mats.metroGranite.emissiveMap=mats.metroGranite.map;
  night.push([mats.metroGranite,.184,.095],[mats.metroBlue,.48,.47],
    [mats.metroSteel,.336,.097],[mats.metroBlock,.067,.01]);
}
