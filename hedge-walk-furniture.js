// Across the parked row in Photo 2 the tiled ridge ends in a pale
// gable above an arch. Keep both roof slopes and a real opening at eye level.
export function oppositeGate({box,ground,solid},point){
  const [x,z]=point(23.25,-3.78),y=ground(x,z);
  const stone='#d9cfc1',lip='#e9ddce',shadow='#887e72',iron='#47463f';
  for(const s of [-1,1]){
    const a=x+s*1.38;
    box('plain',a,y-.22,z,.43,2.25,.74,stone);
    box('plain',a,y-.22,z,.51,.59,.79,shadow);
    box('plain',a,y+1.89,z,.53,.11,.85,lip);
    box('plain',a,y+2,z,.46,.71,.74,stone);
    box('plain',x+s*2.1,y-.21,z,1.04,1.81,.31,'#beb4a6');
    box('plain',x+s*2.1,y+1.6,z,1.06,.09,.41,lip);
    for(let i=0;i<4;i++){
      box('plain',x+s*(.94-i*.25),y+1.85+.73*Math.sqrt(1-(.74-.17*i)**2),z,
        .28,.32,.74,stone);
    }
    // The footpath to the walk-up passes under the arch. Both
    // grilles stand over the flanking walls, outside the opening.
    for(let j=0;j<=6;j++)box('metal',x+s*(1.63+.15*j),y+1.69,z,.033,.34,.065,iron);
    box('metal',x+s*2.08,y+2.02,z,1.03,.044,.07,iron);
    solid(x+s*1.86,z,1.54,.8);
    // Sloping tile fields, verge boards, and rounded ridge.
    const slope=-s*.36;
    box('plain',x+s*.94,y+3.056,z,2.06,.107,1.33,'#7f4137',0,0,slope);
    for(let j=-4;j<=4;j++)box('white',x+s*.94,y+3.131,z+j*.153,
      2.06,.052,.059,j%2?'#aa5645':'#9a4e41',0,0,slope);
    box('white',x+s*.94,y+2.96,z+.578,2.05,.092,.12,lip,0,0,slope);
  }
  // Tangent arch stones. A stepped backing to the pediment is hidden
  // by the eaves viewed from the footway.
  for(let i=-6;i<=6;i++){
    const angle=i*Math.PI/13;
    box('plain',x+1.24*Math.sin(angle),y+1.81+.816*Math.cos(angle),z,
      Math.hypot(.31*Math.cos(angle),.21*Math.sin(angle)),.18,.88,
      i%2?lip:stone,0,0,-Math.atan2(.816*Math.sin(angle),1.24*Math.cos(angle)));
  }
  box('plain',x,y+2.62,z,3.4,.11,1.01,shadow);
  for(let i=0;i<5;i++)box('plain',x,y+2.73+i*.11,z,3.24-i*.592,.11,.8,stone);
  box('white',x,y+3.45,z,.15,.096,1.41,'#bd6151');
}

// The photograph resolves a triangular yellow panel but no lettering.
export function uphillFurniture({buf,ground,cyl,box,mats},point){
  const [x,z]=point(26.55,2.88),y=ground(x,z);
  cyl('metal',x,y,z,.041,2.54,'#94938b',8);
  const b=buf('metal',x,z);
  for(const [dx,r,col] of [[-.052,.367,[.024,.022,.015]],[-.061,.265,[.99,.55,.014]]]){
    const k=b.nv;
    for(const [u,h] of [[-1,-.58],[0,1.16],[1,-.58]])
      b.v(x+dx,y+2.17+h*r,z+u*r,-1,0,0,0,0,...col);
    b.tri(k,k+2,k+1);
  }
  const [a,c]=point(38.2,-2.71),h=ground(a,c);
  cyl('metal',a,h-.05,c,.067,4.69,'#b9b8ab',9,.039);
  cyl('metal',a,h-.05,c,.099,.53,'#636459',9);
  box('metal',a,h+4.69,c+.58,.07,.071,1.22,'#c3c4bd',0,-.18);
  box('metal',a,h+4.777,c+1.32,.202,.081,.49,'#888981');
  box(mats?.hedgeGlobe?'hedgeGlobe':'white',a,h+4.74,c+1.37,.17,.039,.36,'#e9e5d6');
}
