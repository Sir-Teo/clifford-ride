// Ground lobby and fifth-floor balcony in campus coordinates. The service wall closes the
// north side of the hedge. See docs/grad-backgrounds.md for the film cuts.
export function drawAtrium(g,s,upper=false){
  const rect=(x,z,w,d)=>g.fillRect(x-w/2,z-d/2,w,d);
  g.fillStyle='#eadfbd';
  if(!upper)rect(304.5,-336.575,8.6,9.85);
  rect(304.5,-342.9,34,2.84);
  rect(292.78,-347.15,3.44,5.86);
  rect(318.02,-347.15,7.04,5.86);
  g.fillStyle='#425e56';
  if(!upper){
    rect(304.5,-333.65,4.68,.53);
    for(const s of [-1,1]){
      rect(304.5+4.03*s,-336.62,.43,5.78);
      rect(304.5+2.25*s,-330.91,.63,.63);
    }
  }
  for(const s of [-1,1])rect(304.5+7.15*s,-343.76,1.8,.48);
  g.fillStyle='#138379';
  for(const z of [-342.21,-343.79])rect(289.55,z,1.15,1);
  // Upstairs, the parapet encloses an open drop. Leave the void dark.
  if(upper){
    g.fillStyle='#a8b4a6';
    rect(304.5,-347.21,20.35,6.04);
    g.fillStyle='#233a35';
    rect(304.5,-347.21,19.62,5.38);
    return;
  }
  g.fillStyle='#d9d9ae';
  rect(304.5,-347.21,20,5.86);
  if(s<4){
    rect(304.5,-347.21,19.4,5.32);
    return;
  }
  // Three nested turns, simplified from the 3D garden at walking scale.
  g.fillStyle='#58885b';
  for(const s of [-1,1]){
    rect(304.5,-347.21+s*2.44,19.4,.48);
    rect(304.5+s*9.02,-347.21,1.33,4.9);
    rect(304.5,-347.21+s*1.6,13.38,.46);
    rect(304.5+s*6.43,-347.21,.64,3.2);
    rect(304.5+s*4.64,-347.21-s*.77,.52,1.51);
  }
  rect(304.5,-347.21,9.6,.52);
}
