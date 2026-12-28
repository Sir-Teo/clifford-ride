// The 17th Street parking terrace ends one grid cell from the downhill
// lane. Spread the remaining rise to 18th over three cells. Estimates in
// metres, with the narrow edge of each cross street left on its old level.
export function funingGardenGrade(D,{nx,nz,step,H,h},box){
  if(nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900)return false;
  const key=(x,z)=>(x-box[0])/12+(z-box[2])/12*nx;
  if(h[key(1166,8)]!==551||h[key(1178,20)]!==531||
    ![[48,8.5,-451726656],[708,5.5,348808039],[709,5.5,124599208]].every(([i,w,id])=>
      D.roads?.[i]?.[1]===w&&D.roads[i][5].reduce((a,b)=>a*31+b|0,0)===id))return false;
  // Start after setbackParking has seated the row on 17th.
  if(Math.abs(H[key(1178,8)]-29.3)>.02)return false;
  for(const [i,[upper,lower]] of [
    [27.78,26.75],[28.03,26.89],[28.21,27.03],
    [28.56,27.2],[29.2,27.66],[30.02,28.03]
  ].entries()){
    const x=1154+i*step;
    H[key(x,8)]=upper;
    H[key(x,20)]=lower;
  }
  return true;
}

// Keep a continuous lane past both sets of white garden walls. These
// are unmarked parallel spaces, with no bay record to move or redraw.
export function funingGardenPlan(D,terrain,box){
  if(!D.items||!funingGardenGrade(D,terrain,box))return D;
  const items=[];
  let plant=0;
  for(const row of D.items){
    const [x,z,k,a]=row;
    if(x===11648&&z===61&&k===3)items.push([x,207,k,a]);
    else if(k===4&&x===11728&&(z===176||z===238))items.push([11751,z,k,a]);
    else if(k===4&&x===11729&&(z===486||z===672))items.push([11752,z===672?642:z,k,a]);
    // Move the hedge from the sand and benches to the palm bed. Keep
    // the remaining trees and shrubs in their original order.
    else if(k===0&&x===11628&&z===118)items.push([11423,124,k,a]);
    else if(k===0&&x===11629&&z===195)items.push([11436,247,k,a]);
    else if(k===2&&(x>=11617&&x<=11618&&z>=-9&&z<=319||
      x>=11465&&x<=11573&&z>=0&&z<=155)){
      const t=2*Math.PI*plant++/33;
      items.push([11508+Math.round(52*Math.cos(t)),186+Math.round(47*Math.sin(t)),k,Math.min(a,86)]);
    }else items.push(row);
  }
  return {...D,items,funingGarden:true};
}

export function funingGardenCut(x,z,i){
  return i===48&&x>1173.8&&x<1177&&(z>=0&&z<=26.5||z>=42&&z<=67.7);
}
