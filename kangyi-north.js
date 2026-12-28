// Nine residences between the unnamed lane and 康怡三街. Only the three
// paired wings face south, with recessed stairs opening into the garden.
// See docs/kangyi-north.md for the aerial fit and street views.
const homes=[
  [992,24,-417.5,625.1,-419.7,625.1],[963,20,-377.7,629.3,-400.3,629.5],
  [964,20,-348.9,629.1,-371.6,629.3],[990,12,-322.2,628.6,-343.2,628.9],
  [986,12,-299.1,629.2,-299.1,622.7],[987,20,-274.8,628.9,-274.8,624.3],
  [985,20,-217.9,628.4,-240.6,628.7],[988,24,-203.9,624.3,-203.9,628.2],
  [989,24,-181.2,624.7,-181.2,628.6]
];
export function northCourt(i,p){
  if(i!==489)return;
  return homes.find(([,n,x,z,X,Z])=>n===p.length&&p[0][0]===x&&p[0][1]===z&&
    p.at(-1)[0]===X&&p.at(-1)[1]===Z)?.[0];
}

export function gardenStair(id,p){
  if(!id||p.length!==24)return;
  const edge=id===992?23:0,[x,z]=p[edge],[X,Z]=p[(edge+1)%24];
  const width=X-x,front=p[(edge+2)%24][1];
  if(width<2.19||width>2.31||Z!==z||Math.abs(front-z-3.9)>.01||front!==p[(edge+23)%24][1])return;
  return {edge,width};
}

// Beyond the short-range road grid. The south-facing staircase axes
// intersect the unchanged north kerb of 490 at this distance.
export const gardenReach=(x,z)=>649.2-(453.1+x)*2.1/301.8-2.45-z;
const south=[-418.6,-202.75,-180.05],north=[-386.07,-360.5,-331.2,-290.4,-259,-232.7];
export function northOpening(i,x,z){
  if(i===490)return z>644.23&&z<647.13&&south.some(u=>Math.abs(x-u)<1.33);
  return i===489&&z>608.54&&z<611.32&&north.some(u=>Math.abs(x-u)<1.33);
}

const moves=[
  [-4194,6450,2,-4209,6448],[-4170,6450,2,-4165,6434],
  [-2034,6435,2,-2056,6416],[-2014,6435,2,-2000,6423],[-2011,6331,0,-1992,6342],
  [-1807,6439,0,-1777,6428],[-1803,6433,2,-1783,6411],[-1785,6314,2,-1781,6305]
];
export function northVerge(D){
  if(!D.kangyiEnds||D.northVerge)return D;
  for(const [id] of homes){
    const b=D.buildings[id];
    if(!b||b[0]!==1||b[1]!==6||b[2]!==1||b[3]!==''||b[5]!==2)return D;
    const p=[];
    for(let i=0;i<b[4].length;i+=2)p.push([b[4][i]/10,b[4][i+1]/10]);
    if(northCourt(489,p)!==id&&northCourt(489,p.reverse())!==id)return D;
  }
  let n=0;
  const items=D.items.map(t=>{
    if(t[1]<6300||t[1]>6460||t[2]>2)return t;
    const q=moves.find(([x,z,k])=>x===t[0]&&z===t[1]&&k===t[2]);
    if(!q)return t;
    n++;
    return [q[3],q[4],...t.slice(2)];
  });
  return n===moves.length?{...D,items,northVerge:true}:D;
}

// Recess and short returns visible from the side cameras. Higher
// shelves repeat the lower pattern where foliage masks the upper wall.
export function sidePocket(i,L,hi,{face,band,trim},bi){
  const dark=[.146,.187,.174],ivory=[.824,.804,.73],glass=[.075,.126,.102];
  const second=bi===999||bi===1000;
  const condenser=(u,y)=>{
    band(u-.076,u+.754,y-.091,y,.458,dark);
    band(u,u+.684,y,y+.515,.361,ivory);
    for(let j=0;j<6;j++)face(u+.055,u+.561,y+.065+j*.067,y+.093+j*.067,.394,dark);
  };
  if(i===7){
    // On Second Street the condenser trays occupy the strip to
    // the left of the grille. Keep the pipe and glass clear of them.
    const windows=second?[[1.249,1.046],[2.531,1.405]]:[[.41,1.41],[2.095,1.685]];
    for(const x of [L-1.17,L-1.02,second?.107:.21])band(x-.045,x+.045,hi-.45,hi+18.62,.19,ivory);
    for(let f=0;f<6;f++){
      const y=hi+3.1*f;
      for(const [l,w] of windows){
        band(l-.086,l+w+.086,y+.759,y+2.493,.087,trim);
        face(l,l+w,y+.849,y+2.42,.095,glass);
        face(l+w*.43,l+w*.43+.041,y+.849,y+2.42,.111,ivory);
        band(l-.126,l+w+.126,y+.67,y+.816,.217,trim);
        if(f<(bi===1000?3:2))for(let k=0;k<10;k++){
          const x=l+w*k/9;
          face(x-.012,x+.012,y+.811,y+2.43,.219,dark);
        }
      }
      if(f<(bi===1021?3:4)){
        if(second)condenser(.296,y+1.441);
        else condenser(L-.842,y+.886);
      }
    }
  }else if(i===8||i===6){
    const x=i===8?1.69:.35;
    for(let f=0;f<6;f++){
      const y=hi+f*3.1;
      face(x,x+1.14,y+.69,y+2.38,.04,glass);
      face(x+.54,x+.588,y+.69,y+2.38,.055,ivory);
      band(x-.09,x+1.23,y+.57,y+.733,.112,trim);
    }
  }else{
    // The end slabs at 1021 are nearly blank. The lower tray is
    // tight against the outer edge of the south wall.
    const trays=bi===1021?(i===4?[0,2]:[1]):second?[1,2]:[0,1,3,4];
    for(const f of trays)condenser(bi===1021?(i===4?.086:L-.81):(L-.69)*.5,hi+1.46+3.1*f);
    for(let k=1;k<6;k++)face(.02,L-.02,hi+3.1*k,hi+3.1*k+.035,.019,dark);
  }
}

// Light square piers with a short black rail over a pale base, inside
// the clipped planting strip. The camera is outside this district.
export function eastGarden({box,walls,buf,ground}){
  const x=-169.32,z0=612.38,span=3.012;
  const iron=buf('walkupIron',x,z0),tint=[.028,.031,.029];
  for(let j=0;j<=6;j++){
    const z=z0+j*span,g=ground(x,z);
    box('plain',x,g-.191,z,.354,1.931,.354,'#e3e4d8');
    box('plain',x,g+1.71,z,.472,.089,.472,'#bbb8a8');
    box('plain',x,g+1.8,z,.512,.08,.512,'#e8e5db');
    if(!j)continue;
    const a=z-span,h=ground(x,a);
    box('plain',x,Math.min(h,g)-.23,z-span/2,.189,.807+Math.abs(h-g),span,'#dbdcd1');
    iron.quad([x,g+.555,z],[x,h+.555,a],[x,h+1.415,a],[x,g+1.415,z],[1,0,0],
      [[0,0],[2.86,0],[2.86,1],[0,1]],tint);
    for(let k=0;k<3;k++){
      const u=x+.582,v=a+span*(k+.5)/3;
      box('hedge',u,ground(u,v)-.111,v,.63,.85,span/3+.022,'#486235');
    }
  }
  walls.push([x,z0,x,z0+6*span]);
}
