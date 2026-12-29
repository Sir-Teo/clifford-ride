// The residential lane west of 学院路 is just 18 m away. Use the
// verge between them as the height reference. Keep the northern deck
// and the garden steps on the west side of the service lane unchanged.
const hash=p=>p?.reduce((s,v)=>s*31+v|0,0);
const cap=v=>Math.max(0,Math.min(1,v));
export function xueyuanSouth(data,{nx,nz,step,H,h},bounds){
  if(nx!==392||nz!==314||step!==12||bounds[0]!==-2350||bounds[2]!==-1900)return;
  const key=(x,z)=>(z+1900)/step*nx+(x+2350)/step;
  if(hash(data.roads?.[192]?.[5])===66022353&&hash(data.roads?.[635]?.[5])===67293170&&
    h[key(242,-220)]===632){
    for(let z=-340;z<=68;z+=step){
      const level=H[key(230,z)]+.12;
      const weight=cap((z+352)/36)*cap((80-z)/64);
      for(let x=230;x<=254;x+=step){
        const i=key(x,z);
        H[i]+=weight*(level+.024*(x-236)-H[i]);
      }
    }
    // The tree-lined drive at Gate 5 is visible through the entrance.
    // The street correction above used to leave a rise of over 3 m in
    // the next 12 m cell. Distribute that grade along the avenue, keeping
    // the gate, buildings, sports courts and 小广场 at their own levels.
    if(data.academy&&[-316,-304].every((z,j)=>[266,278,290].every(x=>
      Math.abs(H[key(x,z)]-[31.65,32.95][j])<.002))){
      for(const z of [-316,-304]){
        const start=H[key(254,z)],rise=H[key(290,z)]-start;
        H[key(266,z)]=start+rise/3;
        H[key(278,z)]=start+rise*2/3;
      }
    }
  }
  if(hash(data.roads?.[620]?.[5])!==-171658198||hash(data.roads?.[624]?.[5])!==-187153502||
    hash(data.roads?.[717]?.[5])!==153479755||h[key(554,572)]!==541)return;
  // 环湖北路 and 倚湖街 share the narrow bank between the lake
  // causeway and the hill. Grid rows from north to south, in metres.
  // Left/right limits, reference x, elevation and eastward slope.
  const levels=[
    [530,566,549,25.35,.02],[530,566,549,25.03,.02],
    [530,566,549,24.92,.02],[530,566,548,24.95,.02],
    [530,566,548,25,.02],[530,566,547,25.06,.02],
    [530,566,546,25.12,.02],[530,566,546,25.19,.02],
    [530,566,545,25.27,.02],[530,566,545,25.36,.02],
    [530,566,544,25.48,.02],[530,566,544,25.6,.02],
    [530,566,544,25.8,.02],[530,566,545,26.05,.018],
    [530,578,547,26.3,.012],[542,578,550,26.55,.009],
    [542,578,554,26.9,.012],[554,590,558,27.28,.016],
    [554,590,562,27.86,.022],[554,602,566,28.48,.03],
    [554,602,570,29.05,.034],[554,602,574,29.53,.044],
    [566,590,578,29.08,.038],[566,602,583,27.91,.018],
    [578,602,589,26.78,.014],[578,614,597,25.76,.012]
  ];
  for(const [row,[west,east,axis,level,slope]] of levels.entries()){
    const z=392+row*step;
    for(let x=west;x<=east;x+=step)H[key(x,z)]=level+(x-axis)*slope;
  }
  // Blend the two diverging bends where the parking row turns uphill.
  H[key(578,656)]=29.35;
  H[key(578,668)]=28.22;
  H[key(590,668)]=28.67;
  H[key(590,656)]=29.99;
  H[key(602,656)]=31.20;
  H[key(614,644)]=31.64;
  H[key(614,656)]=31.9;
  // The upper row climbs to the court. Keep the two occupied
  // terraces on their existing levels, above and below this street.
  if(data.eastCourt&&data.lakeside){
    const crest=[37.12,39.03,41.13,43.39,45.66,47.93,50.2,52.47,54.74,57.01,59.4,59.4,59.4];
    for(const [j,y] of crest.entries()){
      const x=650+step*j;
      // Spread the last rise over six more cells and ease into the
      // turning head without moving either occupied terrace.
      H[key(x,632)]=x===770?59.21:y+(x>770?0:.14);
      H[key(x,644)]=y+(x>686&&x<770?(j-3)*.018:0);
      if(x<=686)H[key(x,656)]=y-.42;
    }
  }
  // Keep the island and the underwater terrain vertices unchanged.
  H[key(530,596)]=22.95;
  H[key(530,608)]=22.74;
  H[key(542,596)]=25.26;
  H[key(542,608)]=25.14;
}
