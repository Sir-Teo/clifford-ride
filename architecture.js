// Hospital plan and name matches in docs/qifu-references.md. These signatures
// pin the source outlines, including vertex order, in decimetres. Keep the
// export untouched and skip the overlay if a future map needs review.
// Map data © OpenStreetMap contributors, ODbL.
const campus=[
  [918,'',5,24.5,'-4374,-6526,-4375,-6160,-3916,-6158,-3915,-6524'],
  [919,'二号楼',25,99.9,'-1913,-7182,-2045,-7181,-2045,-7205,-2089,-7205,-2089,-7248,-2758,-7245,-2758,-7201,-2802,-7201,-2802,-7177,-2933,-7177,-2930,-6475,-2799,-6476,-2798,-6408,-2672,-6408,-2675,-6944,-2169,-6947,-2167,-6411,-2040,-6412,-2041,-6480,-1910,-6480'],
  [920,'',19,78,'-3273,-7062,-3352,-7338,-3555,-7295,-3762,-7279,-3969,-7290,-4173,-7328,-4246,-7048,-4053,-7010,-3857,-6992,-3759,-6991,-3562,-7004,-3369,-7038'],
  [921,'一号楼',4,20,'-3256,-7611,-3356,-7575,-3459,-7547,-3486,-7541,-3556,-7506,-3626,-7482,-3703,-7467,-3777,-7462,-3851,-7466,-3924,-7480,-3995,-7504,-4065,-7538,-4092,-7543,-4195,-7571,-4295,-7606,-4403,-7095,-4246,-7048,-4053,-7010,-3857,-6992,-3759,-6991,-3660,-6995,-3465,-7019,-3273,-7062,-3118,-7114'],
];

export function campusModel(data){
  const source=data.buildings;
  if(!campus.every(([i,name,,,key])=>{
    const b=source[i];
    return b?.[0]===8 && b[3]===name && b[4].join(',')===key;
  }))return data;

  const buildings=source.slice();
  for(const [i,,floors,height] of campus){
    const b=buildings[i]=source[i].slice();
    b[1]=floors;
    b[6]={height,podium:i===919?6:0};
  }

  // Fill the inside of the U up to level six. Reverse the shared edges
  // so that the new ring winds like the adjoining tower.
  const infill=buildings[919][4].slice(26,34);
  const court=[];
  for(let j=6;j>=0;j-=2)court.push(infill[j],infill[j+1]);
  buildings.push([8,6,1,'',court,0,{height:6*(99.9-1)/25,base:919}]);

  // The east side of the dining hall drops one floor. Its width is
  // estimated from the plan. Split the rectangle along the existing edges.
  const ring=buildings[918][4];
  const cut=(i,j)=>[0,1].map(k=>ring[i+k]+.83*(ring[j+k]-ring[i+k]));
  const north=cut(0,6),south=cut(2,4);
  buildings[918][4]=[...ring.slice(0,4),...south,...north];
  buildings.push([8,4,1,'',[...north,...south,...ring.slice(4)],0,{height:19.8,base:918}]);
  return {...data,buildings};
}

export function buildingProfile(building,zone){
  if(isWonderland(building))return {...shoppingCentre,podium:0,crown:false};
  const [style,levels,estate,name,,,part]=building;
  const floors=Math.max(1,Math.round(levels));
  const crown=style===2 && estate===1 && floors===54 && zone==='祈福·名望天下' && /^[1-5]座$/.test(name);
  return {floors,podium:part?.podium||0,height:part?.height,crown};
}

// These atlases have an entrance in the bottom row. Above that use only
// rows 1, 2 and 3. Keep whole texture repeats in the coordinate for the
// interior shader so the same windows on successive bands are independent.
export function hasEntrance(kind){
  return /^(old[23]?|mid2?|villa)$/.test(kind);
}

export function facadeRow(floor,entrance,offset){
  if(!entrance)return floor+offset;
  return floor===0?0:floor+Math.floor((floor-1)/3);
}

export function facadeBands(first,end,entrance,offset,emit){
  while(first<end){
    const row=facadeRow(first,entrance,offset);
    const next=entrance?Math.min(end,first+4-row%4):end;
    emit(first,next,row,row+next-first);
    first=next;
  }
}

// A stable seed per exterior wall, or per group of projecting panes.
// Avoid advancing the random streams used by street furniture and fittings.
export function wallSeed(building,edge,bay=-1){
  let h=Math.imul(building+1,73856093)^Math.imul(edge+1,19349663)^Math.imul(bay+1,83492791);
  h=Math.imul(h^(h>>>16),0x45d9f3b);
  return (h^(h>>>16))&65535;
}

// A box may straddle a notch even with all four corners on the roof.
// In roof coordinates require an interior centre and reject any edge
// intersecting the box, using the two box axes and the edge normal.
export function roofSupport(points,{ux,uz}){
  const ring=points.map(([x,z])=>[x*ux+z*uz,z*ux-x*uz]);
  return (s,t,w,d)=>{
    let inside=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const a=ring[j][0]-s,b=ring[j][1]-t,c=ring[i][0]-s,e=ring[i][1]-t;
      if((b>0)!==(e>0) && a-b*(c-a)/(e-b)>0)inside=!inside;
      if(Math.min(a,c)>w || Math.max(a,c)<-w ||
         Math.min(b,e)>d || Math.max(b,e)<-d)continue;
      if(Math.abs(a*e-b*c)<=Math.abs(e-b)*w+Math.abs(c-a)*d)return false;
    }
    return inside;
  };
}

// 祈福缤纷汇 sits on the shopping centre. The export gives the commercial
// shell a generic four-level estimate and the towers 33 levels each.
// See docs/wonderland-evidence.md and docs/wonderland-model.md.
export function isWonderland(b){
  return b?.[0]===3&&b[1]===4&&b[2]===1&&b[3]==='祈福缤纷世界'&&
    b[4]?.join(',')==='2958,-8385,2959,-8288,2592,-8284,2614,-6287,2683,-6220,5638,-6249,5714,-6326,5690,-8717,5609,-8795,3804,-8775,2956,-8570';
}
export const shoppingCentre={floors:2,height:12,parapet:1,finish:.05,threshold:.12};
