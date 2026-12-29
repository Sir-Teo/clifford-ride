// Fang's uphill view places the glazed booth on the left of the drive
// when facing the south tower. Dimensions and parked models are inferred.
const ink='#364441',cream='#e5dfd5',sand='#b6a28f',metal='#949b9b';
const boothX=-623.5,boothZ=857.9;
export const xiaofengApron=[[-624.6,852.35],[-624.6,861.8],[-618.12,861.8],[-618.12,852.35]];
export const xiaofengParking=[[-624.6,867],[-624.6,907],[-622.22,907],[-622.22,867]];

function booth({box,ground,solid}){
  const x=boothX,z=boothZ,y=ground(x,z)+.61;
  const block=(m,u,h,v,w,H,d,c)=>box(m,x+u,y+h,z+v,w,H,d,c);
  const trim=(...args)=>block('metal',...args);
  block('plain',0,-1.5,0,2.93,1.51,3.28,'#88796b');
  block('plain',0,0,0,2.66,.68,3.04,sand);
  block('white',0,.68,0,2.85,.11,3.23,cream);
  block('white',0,.79,0,2.5,1.62,2.92,'#1d2b31');
  for(const s of [-1,1]){
    block('foyer',0,.81,s*1.49,2.23,1.55,.047,'#687f8a');
    block('foyer',s*1.28,.81,0,.048,1.55,2.67,'#75878e');
    for(const t of [-1,1]){
      block('plain',1.208*s,.73,1.39*t,.256,1.74,.27,sand);
      trim(1.02*s,.79,1.527*t,.06,1.59,.072,cream);
      trim(1.329*s,.79,.53*t,.07,1.59,.057,metal);
    }
    for(const h of [.78,2.07,2.33]){
      trim(0,h,s*1.526,2.14,.061,.063,cream);
      trim(s*1.327,h,0,.05,.061,2.69,cream);
    }
    trim(0,.81,s*1.529,.044,1.55,.04,ink);
    // Thin wall sconces flank the windows.
    trim(s*1.21,1.43,-1.55,.092,.34,.095,cream);
  }
  block('plain',0,2.39,0,2.75,.28,3.12,sand);
  trim(0,2.62,0,2.95,.056,3.27,metal);
  block('white',0,2.68,0,3.21,.15,3.47,cream);
  block('plain',0,2.83,0,2.95,.22,3.24,sand);
  trim(0,3.05,0,3.81,.1,4.04,metal);
  trim(0,3.15,0,3.88,.086,4.11,cream);
  block('plain',0,3.23,0,3.62,.044,3.92,'#767776');
  solid?.(x,z,2.94,3.31);
  // Closed arm faces the side lane. The uphill portion on the
  // western side of the cabin is kept open for the through ride.
  const X=x+1.84,Z=z-1.56,h=ground(X,Z);
  box('metal',X,h-.37,Z,.48,1.76,.53,'#335444');
  box('white',X,h+1.39,Z,.51,.051,.56,'#293e37');
  box('metal',X,h+.69,Z-.274,.29,.49,.038,ink);
  const end=X+3.76,H=h+1.15,Y=ground(end,Z);
  for(let i=0;i<12;i++)box('metal',X+.156+i*.313,H,Z,.314,.09,.058,i%3===1?'#a04939':cream);
  box('plain',end,Y-.12,Z,.43,H-Y+.88,.49,sand);
  box('white',end,H+.76,Z,.55,.125,.62,cream);
  solid?.((X+end)/2,Z,end-X+.45,.43);
  block('white',0,-.12,-1.68,2.93,.15,.187,cream);
  block('plain',0,-1.1,-1.72,2.92,.99,.26,ink);
  const gate=ground(x,z-2.3);
  block('plain',0,gate-y-.5,-2.23,2.66,.76,.76,sand);
  block('hedge',0,gate-y+.21,-2.23,2.67,.38,.742,'#a3bd79');
  // Service door on the side away from cyclists.
  trim(1.367,.03,.27,.068,2.33,1.14,cream);
  trim(1.408,.082,.27,.03,2.19,1.02,ink);
  trim(1.436,1.05,-.12,.061,.23,.032,cream);
  trim(-1.338,.84,.03,.031,.076,2.64,metal);
}

// Feather the hollow behind the public kerb into the 8.3% uphill
// grade. Keep road 20 and all terrain grid heights intact.
export function approachHeight(x,z,ground){
  const floor=ground(x,z)+.08;
  return z<=860||z>=882?floor:Math.max(floor,ground(x,860)+.08-.027*(z-860));
}

export function xiaofengEntrance(W,plants,border){
  const {box,ground}=W;
  booth(W);
  // The landing opposite the booth is darker than the garden paths.
  // Keep the parking row on the shallow grade between elevation samples.
  for(const [i,z] of [870.25,876.65,883.32,896.4,903.28].entries()){
    const paint=['#323739','#d4d3d0','#e1e2e0','#72777a','#e6e6e5'][i];
    plants.push({x:-623.46+.044*Math.cos(i),z,k:4,s:i===3?Math.PI:0,parkModel:[0,2,1,2,4][i],c:W.lin(paint)});
  }
  const runs=[[-631.47,855,906],[-622.15,866.9,907],[-624.54,861,866.9]];
  for(const [x,a,b] of runs){
    const n=Math.ceil((b-a)/1.25);
    for(let i=0;i<n;i++){
      const z=a+(b-a)*i/n,Z=a+(b-a)*(i+1)/n;
      const crest=v=>x< -630?approachHeight(x,v,ground):ground(x,v)+.08;
      border(W,[x,z],[x,Z],crest(z)+.115,crest(Z)+.115,.145,1.24,'#b5aa98');
    }
  }
  // Retaining edge below the uphill grass bank. Break the long hedge
  // into short planted sections with clipped crowns above the masonry.
  for(const [x,a,b,d] of [[-632.09,855,902,-1],[-621.62,866.9,906,1]]){
    for(let i=0;i<b-a;i++){
      const z=a+i+.5,y=d<0?approachHeight(x,z,ground)-.08:ground(x,z),h=.47+.12*Math.cos(i*.59);
      box('plain',x,y-1.17,z,.94,1.31,1.014,'#998e80');
      box('hedge',x,y+.07,z,.92,h,1.04,i%4?'#b8c488':'#cad28e');
      if(i%4===0)plants.push({x:x+d*.28,z,k:2,s:.77,lift:.17,c:[1.22,1.38,.8]});
    }
  }
  for(const [x,z,s] of [[-616,861,1.19],[-614.5,864,1.32],[-618.2,865.5,1.03],
    [-617,871,1.06],[-619.95,881.7,.99],[-619.84,899.5,.89],[-620,905.3,.81]])
    plants.push({x,z,k:1,s,growth:1.2});
  for(const [x,z,s] of [[-634,856,1.12],[-640.6,857,.98],[-635.9,865.5,1.04],
    [-634.8,872.1,1.15],[-633.75,879.7,1.04],[-638.3,882,1.07],[-634.45,895.8,.98],
    [-639,905.3,1.07],[-619.3,886.2,.81],[-619.3,896.4,.78],[-615.6,908.7,1.08],
    [-673,865,.98],[-683.2,864.8,1.02],[-657,863.8,.91],[-606,869,1.16],[-584,864,.94],
    [-550,861,.98],[-558,876,1.07],[-534,864,.94]]){
    plants.push({x,z,k:0,s});
  }
  for(const [x,z,s] of [[-636,934,1.01],[-646.4,936.7,1.08],[-640.7,938,.79],
    [-652.6,951,1.11],[-652,962,1.06],[-632.3,973.9,.97],[-625.8,968.4,.96],
    [-631.9,935.5,.89],[-618.8,933,.87],[-614,947,1.03],[-604.7,929,.92]])
    plants.push({x,z,k:0,s});
}

// Full elevation meshes already include these slab and column details.
export function compactPorticos(W,sites){
  if(!W.solid||!W.tops||W.tops.some(t=>t.xiaofeng))return;
  for(const {x,y,z} of sites){
    for(const s of [-1,1]){
      const X=x+s*3.94;
      W.box('plain',X,y-.22,z-22.99,.53,3.24,.6,'#aa8e79');
      W.solid(X,z-22.99,.54,.61);
    }
    W.box('plain',x,y+2.99,z-22.55,9.16,.22,3.26,'#624c3c');
    W.box('plain',x,y+3.21,z-22.55,9.5,.145,3.44,'#ddc7a2');
  }
}
