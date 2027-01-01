// Western lookout, facing east from 环湖西路. Approximate clearings and
// path widths in game metres from the west bank aerial. The edge of the
// canopy hides parts of both returns to the original narrow footpath.
const outline=[
  [242.24,759.68,765.55],[244.4,759.68,765.55],[248.4,760.05,765.22],
  [253.2,759.84,765.22],[257.6,759.03,765.5],[260.54,756.77,765.61],
  [262.45,755.94,766.02],[266.28,758.27,766.81],[266.9,758.65,769.75],
  [267.62,759.1,773.79],[269.25,760.18,774.93],[271.68,761.87,774.17],
  [274.5,763.4,772.67],[276.6,763.98,771.8]
];
const mix=(a,b,t)=>a+(b-a)*t;
const left=outline[0][0],right=outline.at(-1)[0];
function edges(x){
  let i=1;
  while(i<outline.length-1&&x>outline[i][0])i++;
  const [a,n,s]=outline[i-1],[b,N,S]=outline[i],t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return [mix(n,N,t),mix(s,S,t)];
}
export const westApproach=Array.from({length:67},(_,i)=>{
  const x=mix(left,281.72,i/66);
  const z=x<257?762.6+.046*(x-242.24):x<269?763.28+.251*(x-257):766.292+.134*(x-269);
  return [x,z];
});

// Follow footpath 718 through the clearing and ease both ends back onto
// that surveyed strip. Its original grid is almost 1.5 m below the lookout.
const trail=z=>z<769.1?272.5+(769.1-z)*3.9/57.9:
  z<780.7?272.5-(z-769.1)*6.9/11.6:265.6-(z-780.7)*10.4/12.2;
const start=751,end=789;
const width=z=>z<769.1?1.04:z<780.7?1.2:1.36;
export function approachPaving(x,z,pad=0){
  if(x<left-pad||x>right+pad||z<start-pad||z>end+pad)return false;
  if(Math.abs(x-trail(z))<width(z)+pad)return true;
  const [n,s]=edges(x);
  return z>=n-pad&&z<=s+pad;
}
function ease(x,a,b){
  const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
  return t*t*(3-2*t);
}
export function approachHeight(x,z,g,level,natural){
  if(z<start||z>end||x<left||x>278)return natural;
  // The short strip of turf between both paths also follows the new
  // grade. This avoids a cut into the side of the existing raised walk.
  if(x<trail(z)-1.55&&!approachPaving(x,z,.025))return natural;
  // Start at the dropped east kerb, then meet the existing sidewalk.
  if(x<244.4)return g+.155+.105*ease(x,left,244.4);
  const height=level-1.01+1.62*ease(x,249,275.7);
  const weight=ease(z,start,763)*(1-ease(z,772,end))*(1-ease(x,275,278));
  return mix(natural,Math.max(natural,height),weight);
}

export function approachPlants(items,ground,top){
  // Keep displaced trees in the adjoining beds. Moving them due west
  // would push the first palms into traffic along 环湖西路.
  for(const item of items){
    const {x,z,k}=item;
    if(k>3||!approachPaving(x,z,1.05))continue;
    const [n,s]=edges(x),dir=z>(s+n)/2?1:-1;
    if(Math.abs(x-trail(z))<2.3){
      item.x=trail(z)-2.53-.48*Math.sin(x*z);
      item.z=dir>0?Math.max(z,776.6):Math.min(z,754.4);
      item.x=Math.min(item.x,trail(item.z)-2.8);
    }else item.z=(dir>0?s:n)+dir*(1.32+.54*Math.abs(Math.sin(x)));
    if(x<245)item.x=245.12;
  }
  for(let i=0;i<39;i++)for(const sign of [-1,1]){
    const x=245.48+.742*i;
    const z=edges(x)[sign>0?1:0]+sign*.43;
    if(approachPaving(x,z,.33)||Math.abs(x-trail(z))<1.85||x>273.45)continue;
    const gap=Math.max(0,top(x,z-sign*.45)-ground(x,z)-.11);
    items.push({x,z,k:2,s:.87+.18*Math.sin(x*3.3)+Math.min(.8,gap*.68),
      y:ground(x,z)-.028,azimuth:x*5.13+sign,stretch:.93+Math.min(.58,gap*.48),
      c:[.69+.14*Math.sin(x),.86+.16*Math.sin(z),.53]});
  }
}

// Lay warm stone strips between the two edge bands. Thin dark margins
// follow the photographed fan, with inset lenses at the outer corners.
export function paveApproach({buf,lin,ground},floor,sources){
  const up=[0,1,0],grout=lin('#665746'),lip=lin('#c5ae8d'),trim=lin('#876d52');
  const pavers=['#cfb798','#c7b098','#c4ab8c','#cdb699','#c6b195'].map(lin);
  const kerb=buf('kerb',258,763),pave=buf('pave',258,763),lens=buf('lakeLens',258,763);
  const flat=(batch,points,tint,shade)=>batch.quad(...points,up,
    points.map(([x,,z])=>[.43*x,.43*z]),tint,undefined,shade);
  function retaining(a,b,sign){
    // Darker near the foot, brighter along the exposed stone coping.
    const x=a[2]-b[2],z=b[0]-a[0],d=Math.hypot(x,z)||1;
    const low=([x,,z])=>[x,ground(x,z)-.04,z];
    const side=[low(a),low(b),b,a],shade=[.37,.42,.77,.81];
    if(sign<0){side.reverse();shade.reverse()}
    kerb.quad(...side,[sign*x/d,0,sign*z/d],side.map(([x,y,z])=>[x+z,y*1.8]),lip,undefined,shade);
  }
  // Cross path cover underneath the fan. End 1 cm above the original
  // 2 m footpath so there is no coplanar surface at either join.
  // Share five vertices per row. Keep the same diagonals and face the sky.
  let prior;
  for(let i=0;i<=(end-start)*4;i++){
    const z=start+i/4,row=[];
    for(let j=0;j<=4;j++){
      const x=trail(z)+width(z)*(j*.5-1),y=floor(x,z)-.004;
      row.push([x,y,z]);
      const k=pave.v(x,y,z,...up,.43*x,.43*z,...pavers[2]);
      if(i&&j)pave.tri(k-6,k,k-5,k-6,k-1,k);
    }
    if(prior)for(const j of [0,4])retaining(prior[j],row[j],j?-1:1);
    prior=row;
  }
  const stations=[left];
  for(let i=1;i<outline.length;i++){
    const x=outline[i-1][0],y=outline[i][0],count=Math.ceil((y-x)/.37);
    for(let j=1;j<=count;j++)stations.push(mix(x,y,j/count));
  }
  // Overlap beneath the main path to avoid a seam
  // between surfaces with different sampling intervals.
  const point=(x,z,dy=0)=>[x,floor(x,z)+dy+.008-.021*ease(x,274.6,275.4),z];
  // Keep the shade against the trees as the paving fans out. Share the
  // surface across stations but retain hard colour breaks at the inlays.
  const vertex=(batch,[x,y,z],tint,f=1)=>batch.v(x,y,z,...up,.43*x,.43*z,
    tint[0]*f,tint[1]*f,tint[2]*f);
  const prev=[],cols=14;
  for(const [i,x] of stations.entries()){
    const [n,s]=edges(x),a=n+.39,b=s-.39;
    const ends=[point(x,a),point(x,b)];
    for(let j=0;j<=cols;j++){
      const p=j===0?ends[0]:j===cols?ends[1]:point(x,mix(a,b,j/cols));
      const f=.69+.32*ease(Math.min(p[2]-a,b-p[2]),0,1.15);
      const k=vertex(pave,p,pavers[(i+Math.floor(j/2))%5],f),l=k-cols-1;
      if(i&&j)pave.tri(l-1,l,k,l-1,k,k-1);
    }
    for(const side of [0,1]){
      const dir=side?1:-1;
      const row=[0,.22,.31].map(w=>point(x,(side?s:n)-dir*w));
      row.push(ends[side]);
      const base=kerb.nv;
      for(let j=0;j<3;j++){
        const col=j===1?trim:lip;
        const k=vertex(kerb,row[j],col,j?1:.67);
        vertex(kerb,row[j+1],col,j?1:.93);
        if(i){
          const l=prev[side].base+2*j;
          if(side)kerb.tri(l,k,k+1,l,k+1,l+1);
          else kerb.tri(l,l+1,k+1,l,k+1,k);
        }
      }
      if(i)retaining(prev[side].edge,row[0],dir);
      prev[side]={base,edge:row[0]};
    }
  }
  for(const [x,dir] of [[246,1],[249,-1],[252,1],[255,-1],[258.5,1],
    [261.6,-1],[264.5,1],[266.4,-1],[268.56,1],[271.42,-1],[274.1,1]]){
    const p=(a,b,y)=>point(x+a,edges(x+a)[dir>0?1:0]-dir*.119+b,y);
    const plate=(batch,a,b,y,tint)=>flat(batch,[p(-a,-b,y),p(-a,b,y),
      p(a,b,y),p(a,-b,y)],tint);
    plate(kerb,.124,.071,.012,grout);
    plate(lens,.089,.042,.018,lin('#f4deab'));
    sources.push(p(0,0,.067));
  }
}
