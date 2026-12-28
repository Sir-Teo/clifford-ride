// Photo 1. The jetty and fabric shelter both sit on a continuous dark
// bank. Keep the boat launch, deck and low hip roofs free of trunks.
export function farBank(site,level){
  const {items,ground,box}=site;
  willow(site,level);
  // Explicit poses keep the extra trees from consuming the random sequence
  // for the rest of the estate. Two rows of lower growth close the gaps
  // under the high branches at a distance where shrubs are no longer drawn.
  const dark=[.31,.39,.34],olive=[.47,.56,.39],deep=[.245,.33,.28];
  function tree(x,z,s,stretch,c=dark,crown=0){
    items.push({x,z,s,k:0,stretch,c,crown,azimuth:x*4.291+z*.178});
  }
  // The tallest crowns in the photograph fill the foot of the sixth
  // gold-panel tower. The upper outline dips towards the rotunda.
  for(const [x,z,s,h] of [
    [421,815,2.24,1.01],[430,820,2.71,.97],[447,818,2.42,.99],
    [454.84,820.64,2.33,.93],[397,817,1.47,.78],[411,815,1.81,.83],
    [529,818.1,1.69,.99],[545,810,1.77,1.12],[573,808,2.48,1.04],
    [583,801,1.95,1.09],[597,784,2.32,1.03],[591,766,2.34,1.11],
    [589,719,2.15,.98],[575,738,1.89,.92],[596.7,789.6,2.11,1.07]
  ])tree(x,z,s,h);

  // At the narrow eastern bend the lower row crosses to the inland
  // bank. Fit each trunk between the rail, the paving and its neighbours.
  const lower=[[570.08,713.28],[567.67,718],[569.58,722],[571.5,726],
    [573.41,730],[574.96,734],[576.15,738],[577.34,742],[578,746],
    [578.65,750],[582.72,754],[583.88,758],[583.3,762],[584.5,766]];
  for(const [i,[x,z]] of lower.entries()){
    tree(x,z,1.06+.18*Math.cos(i*1.21),.53,deep);
  }
  // Stagger the two denser rows on either side of the path. The crowns
  // still overlap when viewed from the opposite bank.
  const bend=[
    [574.61,722.8,576.24,724.55],[576.56,726.76,572.68,728.51],
    [578.48,730.72,579.07,732.47],[575.85,735.22,576.23,736.43],
    [581.65,738.64,581.33,740.39],[577.57,744.04,582.58,744.35],
    [582.31,746.56,582.69,748.31],[583.05,750.52,578.69,752.27],
    [578.3,754.48,582.35,756.23],[582.17,758.44,582.99,760.19],
    [581.5,762.4,581.09,765.05]
  ];
  for(let i=0;i<24;i++){
    const z=703+3.96*i;
    const x=z>783?577:z>741?581:570+(z-703)*.255;
    const [u,v,U,V]=bend[i-5]??[x+1.3*Math.sin(i*3.67),z,x+2*Math.cos(i*2.7),z+1.75];
    tree(u,v,1.36+.37*Math.cos(i*1.88),.67,i%4?dark:olive,i%2);
    tree(U,V,.94+.23*Math.sin(i*1.31),.47,deep);
  }
  for(let i=0;i<8;i++){
    const z=712+4*i;
    tree(562+(z-712)*.472,z,1.23+.17*Math.cos(i*2.04),.63);
  }
  // Screen the rear of the arcade. Keep open water below its ten arches.
  for(const [x,z] of [[570,797],[571,804],[567,805],[563,806],[558,806],[553,807],[548,808]]){
    tree(x,z,1.69,.74);
    tree(x===553?551.62:x+.78,z+1.5,.91,.54,deep,1);
  }
  // A dark band of leaf cover remains visible below the trunks behind
  // the shelter and the boats.
  const thicket={0:[581.62,760.7],1:[585.04,762.59],2:[583.6,767.18],6:[577.88,785.72]};
  for(let i=0;i<11;i++){
    const [x,z]=thicket[i]??[i>=6?575:580,758+i*4.59];
    tree(x,z,1.19+.19*Math.sin(i*3.8),.44,deep);
  }
  // Keep the view open along the southern approach to the twin peaks.
  for(const [x,z] of [[372,815],[374.7,812.9],[374.9,817.2],[376.7,825.04],
    [394.1,815.8],[392.84,818.1],[391.5,825.04],[396.1,816.3]])tree(x,z,.92,.56,deep);
  // Greenery along the south bank, including the thicket which screens
  // most of the second peak and continues down to the water's edge.
  for(let i=0;i<25;i++){
    const x=395.2+6.05*i,z=x<447?812.4:x<505?817:816-.156*(x-505);
    tree(x,z+.86*Math.sin(i),1.24+.31*Math.cos(i*.788),.67,i%3?dark:olive);
  }
  for(let i=0;i<10;i++){
    const x=350+i*2.77,z=810.72+Math.sin(i*1.66);
    tree(x,z,1.09+.14*Math.sin(1.4*i),.86,i%3?dark:olive);
    tree(x+.38,z-.94,.82+.21*Math.sin(i),.68,deep,1);
  }
  for(const [x,z,s,h] of [[374.48,808.48,1.22,.9],[374.73,808.14,.85,.56],
    [372.42,807.71,1.03,.57],[374.1,814.9,1.13,.94],[395.22,818.36,1.27,.85],
    [393.3,812,1.31,.68],[395,814,.97,.66],[398,812,.74,.62]
  ])tree(x,z,s,h);

  tree(373.6,806.84,.79,1.19,dark,1);
  tree(373.86,807.48,.86,.66,deep);

  // A slightly raised bed, below the crown and behind the path. The
  // surrounding low stone edge continues up to the platform.
  for(let j=0;j<8;j++){
    const x=350+j*3.25,z=809.68-.128*(x-350);
    box('plain',x,level-.82,z,3.28,1.27,.66,'#95816e',.127);
    box('hedge',x,Math.max(ground(x,z+1.24)-.18,level+.26),z+1.24,
      3.36,.94+.23*Math.sin(j*1.78),2.13,'#87947d',.127);
  }
  box('plain',374.45,level-1.16,806.56,3.84,1.67,.55,'#95816e',.127);
  box('hedge',374.45,level+.4,807.42,3.92,.86,1.66,'#76876c',.127);
}

// A single drooping silhouette breaks the low wall to the left of the
// fabric shelter. Model hanging sprays instead of scaling a street tree.
function willow({buf,ground,cyl,solid,mats},level){
  const x=446.8,z=812.16,y=ground(x,z);
  cyl('plain',x,y-.25,z,.274,6.92,'#4c463b',9,.135);
  solid(x,z,.39,.39);
  // Each narrow group of leaves arches from the fork then hangs under
  // its own weight. Shorter growth falls over the long outer branches.
  mats.lakeWillow=mats.hedge;
  const B=buf('lakeWillow',x,z);
  for(let i=0;i<142;i++){
    const a=i*2.399,c=Math.cos(a),s=Math.sin(a);
    const long=i%3!==0;
    const spread=(long?4.28:3.26)+.58*Math.sin(i*4.53);
    const top=y+(long?6.12:6.91)+.41*Math.sin(i*2.1);
    const tip=Math.max(ground(x+c*spread,z+s*spread)+.18,
      level+.87+.51*Math.sin(i*1.53))+(long?0:.86);
    const width=.153+.055*Math.cos(i*2.3);
    const tone=.69+.24*Math.sin(i*2.6);
    for(let k=0;k<=10;k++){
      const t=k/10,d=spread*(1-(1-t)**3.4),h=top-(top-tip)*t*t-.69*(1-t)**10;
      const u=width*(.89+.17*Math.cos(i+k))*(1-t**6*.98);
      const b=.34*t*Math.sin(i+3*t);
      const ny=.76*(1-t)+.1,w=Math.sqrt(1-ny*ny);
      const g=tone*(1-.45*t);
      for(const side of [-1,1]){
        const dx=x+c*d+s*(u*side+b),dz=z+s*d-c*(u*side+b);
        B.v(dx,h,dz,c*w,ny,s*w,.14*side,h*.24,g*.88,g*.84,g*1.22);
      }
      const p=B.nv-2;
      if(k)B.tri(p-2,p-1,p,p-1,p+1,p);
    }
  }
}
