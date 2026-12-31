const legacy=[['track',259,-578,352,-405],['courts',358,-580,395,-412],['courts',341,-388,392,-339]];

// Take ownership of the three legacy patches together, only on the matching
// map. Keep the original area centres and dimensions, rectifying slight skew.
export function sportsLayout(data){
  const old=legacy.map(t=>data?.sport?.find(a=>a.length===5&&t.every((v,i)=>a[i]===v)));
  if(old.some(r=>!r))return;
  const courts=[];
  let hash=0;
  for(let i=67;i<=83;i++){
    const [k,p,kind]=data.areas?.[i]||[];
    if(k!==2||p?.length!==8||kind!==(i===83?'tennis':i===73||i===74?'volleyball':'basketball'))return;
    for(const n of p)hash=Math.imul(hash,31)+n|0;
    const [x,z,X,Z]=[0,1,0,1].map((axis,j)=>{
      const v=p.filter((_,index)=>index%2===axis);
      return (j<2?Math.min(...v):Math.max(...v))/10;
    });
    courts.push({x:(x+X)/2,z:(z+Z)/2,w:X-x,d:Z-z,kind,east:i>=73,half:i>=70&&i<=72});
  }
  if(hash!==1778527675)return;
  return {old,courts};
}

// Measure 400 m at 30 cm from the kerb on the 93 by 173 m oval.
export const laneWidth=(46.5+.30-(400-2*80)/(2*Math.PI))/8;
export const sideline=-341.34;

// Preserve the surveyed end with the basket and three-point arc. The
// older area polygons include the margin and path in the practice strip.
export function paintedCourt(q){
  if(!q.half)return q;
  const far=q.z-q.d/2,edge=sideline-.78;
  return {...q,z:(edge+far)/2,d:edge-far};
}

// From the covered hall walk to the rose tiles along the practice courts.
export const hallPost=338.82,firstPost=-388.31,postStep=5.87;
export const postZ=i=>i===9?-337.29:firstPost+i*postStep;
export const tileBands=[.049,1.302,2.731],crossBands=[22.4,39.4,51.1,53.36];
export const binX=[344.98,379],binZ=-338.456;
