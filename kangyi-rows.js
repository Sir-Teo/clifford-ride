// Apartments in the three east–west rows between the two sets of
// deep stair slots. See docs/kangyi-rows.md for the imagery and fit.
// Building, lane, ends of the front wall, wall index, stair bay and
// centre of the opening in the southern kerb. Positions in metres.
const rows=[
  [1007,491,-404.9,695.5,-427.4,695.8,9,3,-416.19],
  [1008,491,-378.4,695.3,-400.9,695.6,9,3,-389.69],
  [1014,491,-346.3,695.2,-374.3,695.5,9,3,-358.58],
  [1013,491,-321.6,694.9,-342.5,695.2,5,2,-330.35],
  [1004,491,-277,695.8,-297.9,696.1,5,2,-285.77],
  [1003,491,-245.2,695.3,-273.2,695.6,9,4,-260.99],
  [1001,491,-218.3,695.3,-240.8,695.6,9,3,-229.6],
  [1002,491,-192.6,694.9,-213.5,695.2,5,3,-204.85],
  [1009,492,-428.2,735.8,-450.7,736.1,9,3,-439.49],
  [1010,492,-401.7,735.6,-424.2,735.8,9,3,-412.98],
  [1023,492,-370.4,735.2,-398.5,735.5,9,3,-382.72],
  [1011,492,-344.6,734.8,-367.1,735.1,9,3,-355.88],
  [1012,492,-319.5,734.2,-340.5,734.5,5,2,-328.28],
  [1018,492,-276.7,735,-297.6,735.3,5,3,-288.94],
  [1005,492,-244.8,734.5,-272.9,734.8,9,3,-257.12],
  [1017,492,-220.3,734.2,-241.3,734.4,5,2,-229.08],
  [1016,492,-195.1,734.3,-216,734.5,5,2,-203.84],
  [1015,492,-170,734.5,-190.9,734.7,5,2,-178.74],
  [960,493,-375.6,777.1,-403.6,777.4,9,4,-391.39],
  [958,493,-348.6,776.7,-371.1,776.9,9,3,-359.88],
  [1019,493,-320.7,776.6,-341.6,776.9,5,3,-332.94],
  [1020,493,-278.2,776.5,-299.1,776.7,5,3,-290.43],
  [1006,493,-252,776.1,-274.5,776.3,9,3,-263.28],
  [956,493,-225,775.8,-247.5,776.1,9,3,-236.29],
  [957,493,-192.4,775.8,-220.5,776.1,9,3,-204.73]
];

export function rowPorch(i,p){
  if(i<491||i>493||p.length!==12&&p.length!==20)return;
  const q=rows.find(([,r,x,z,u,v,j])=>i===r&&x===p[j][0]&&z===p[j][1]&&u===p[j+1][0]&&v===p[j+1][1]);
  if(q)return {bi:q[0],edge:q[6],bay:q[7]};
}

export function rowOpening(i,x,z){
  const edge=i===491?689.9-(x+452.8)*1.9/281.4+2.75:
    i===492?730.6-(x+452.6)*2/281.5+2.3:
    i===493?771.3-(x+452.4)*2/281.5+2.75:0;
  return Math.abs(z-edge)<.6&&rows.some(q=>q[1]===i&&Math.abs(x-q[8])<1.34);
}

// Redistribute generated foliage along the same narrow strips. Keep
// every tree, the planted verges and the parked vehicles in both modes.
const moves=[
  [-4164,6933,0,-4183,6935],
  [-2308,6920,0,-2328,6921],
  [-2623,7736,0,-2611,7737],
  [-2360,7734,0,-2337,7735],
  [-4171,6939,2,-4138,6937],
  [-4150,6939,2,-4131,6931],
  [-2869,6930,2,-2876,6936],
  [-2850,6930,2,-2839,6937],
  [-2593,6928,2,-2592,6928],
  [-2295,6926,2,-2278,6935],
  [-2046,6924,2,-2075,6932],
  [-2040,6937,2,-2075,6923],
  [-1791,7324,2,-1806,7317],
  [-3595,7749,2,-3626,7749],
  [-3342,7747,2,-3347,7747],
  [-2911,7743,2,-2922,7743],
  [-2889,7743,2,-2886,7743],
  [-2369,7739,2,-2381,7739],
  [-2351,7739,2,-2325,7739],
  [-2045,7737,2,-2076,7737]
];

export function rowVerge(D){
  if(!D.slotVerge||D.rowVerge||
    D.roads?.[491]?.join()!=='7,5.5,0,0,,-4528,6899,-1714,6880'||
    D.roads?.[493]?.join()!=='7,5.5,0,0,,-4524,7713,-1709,7693')return D;
  for(const [id,i] of rows){
    const b=D.buildings[id];
    if(!b||b[0]!==1||b[1]!==6||b[2]!==1||b[3]!==''||b[5]!==2)return D;
    const p=[];
    for(let j=0;j<b[4].length;j+=2)p.push([b[4][j]/10,b[4][j+1]/10]);
    if(rowPorch(i,p)?.bi!==id&&rowPorch(i,p.reverse())?.bi!==id)return D;
  }
  let count=0;
  const items=D.items.map(t=>{
    if(t[1]<6920||t[1]>7750||t[2]>2)return t;
    const q=moves.find(([x,z,k])=>t[0]===x&&t[1]===z&&t[2]===k);
    if(!q)return t;
    count++;
    return [q[3],q[4],...t.slice(2)];
  });
  return count===moves.length?{...D,items,rowVerge:true}:D;
}

// The end facing the eastern fence has one narrow service recess.
// Two more returns break the equivalent wall by the western lane.
// The corresponding east recesses on Fifth and Seventh use the
// same profile, starting from different corners of their footprints.
export function rowReturn(bi,i){
  // Recesses facing one another across the 496 garden path.
  if(bi===1033||bi===1031){
    const first=bi===1033?3:12;
    if(i===first)return 2;
    if(i===first+4)return 4;
  }
  if(bi===1042&&i>=6&&i<=10)return i-5;
  if(bi===975&&i>=1&&i<=5)return i;
  if(bi===1015&&i<=4||bi===1009&&i>=10&&i<=18)return i+1;
  return 0;
}

export function returnWindows(bi,i,L,hi,{face,band,trim}){
  const east=bi!==1009,shade=[.117,.151,.145],glass=[.069,.168,.145];
  const garden=bi===1031||bi===1033;
  const outer=east?i===0||i===4:i===10||i===18;
  const belt=hi+6.2;
  if(outer){
    // The wall beside the avenue has a stack of windows tight
    // against the inside corner. Its broad outer face stays plain.
    if(bi===975||bi===1042){
      const u=i===0?L-1.68:.35;
      for(let f=0;f<6;f++){
        const y=hi+3.1*f;
        face(u-.06,u+1.306,y+.703,y+2.467,.05,trim);
        face(u,u+1.24,y+.785,y+2.386,.064,glass);
        face(u+.54,u+.581,y+.785,y+2.386,.081,shade);
        band(u-.12,u+1.36,y+.65,y+.761,.136,trim);
        if(f<2)for(let j=0;j<9;j++){
          const l=u+.03+j*.148;
          face(l,l+.022,y+.757,y+2.431,.152,shade);
        }
        if(i===4&&f<4){
          band(u+1.332,u+2.198,y+1.58,y+1.677,.484,shade);
          band(u+1.413,u+2.129,y+1.677,y+2.249,.413,trim);
          for(let j=0;j<6;j++)face(u+1.47,u+1.98,y+1.748+j*.072,y+1.784+j*.072,.437,shade);
        }
      }
    }
    band(.005,L-.005,belt-.184,belt+.139,.19,trim);
    band(.01,L-.01,belt+.139,belt+.224,.242,trim);
    return;
  }
  const deep=east?i===2:i===14;
  const vents=east?i===1||i===3:i===12||i===16;
  const left=i===1||i===16;
  const w=deep?L-1.06:vents?Math.min(1.28,L-1.043):L*.524;
  const x=vents?(left?L-.121-w:.121):(L-w)*.5,r=x+w;
  for(let f=0;f<6;f++){
    const y=hi+f*3.1;
    const c=(f===1||f===3)&&deep?[.145,.227,.227]:glass;
    face(x-.061,r+.061,y+.746,y+2.471,.054,trim);
    face(x,r,y+.792,y+2.4,.064,c);
    const mid=x+w*.52;
    face(mid-.023,mid+.023,y+.792,y+2.4,.077,shade);
    face(x,r,y+2.09,y+2.139,.077,shade);
    if(garden)face(x-.096,r+.096,y+.677,y+.768,.082,trim);
    else band(x-.096,r+.096,y+.677,y+.768,.131,trim);
    if(f<3&&deep){
      for(let k=0;k<11;k++){
        const u=x+w*(k+.5)/11;
        face(u-.014,u+.014,y+.782,y+2.423,.151,shade);
      }
      for(const h of [.916,2.217])face(x,r,y+h,y+h+.024,.154,shade);
    }
    if(vents&&f<(east?5:4)){
      const u=left?.096:L-.804;
      if(garden){
        // Share the enclosure sides with its plinth. Only the dark lip
        // needs a separate face in these narrow garden recesses.
        band(u,u+.697,y+1.244,y+1.868,.417,trim);
        face(u,u+.697,y+1.244,y+1.334,.421,shade);
        // The garden photo shows a dark circular intake toward one
        // side of each pale condenser. Three stepped strips share its plane.
        face(u+.162,u+.458,y+1.397,y+1.805,.429,shade);
        face(u+.104,u+.162,y+1.47,y+1.732,.429,shade);
        face(u+.458,u+.516,y+1.47,y+1.732,.429,shade);
      }else{
        band(u-.042,u+.744,y+1.244,y+1.334,.483,shade);
        band(u,u+.697,y+1.334,y+1.868,.417,trim);
        for(let k=0;k<7;k++)face(u+.076,u+.546,y+1.39+k*.061,y+1.42+k*.061,.429,shade);
      }
    }
  }
  if(deep){
    for(const q of [.109,.337,L-.105])band(q-.044,q+.044,hi-.375,hi+18.58,.132,trim);
    for(const y of [1.94,5.04,8.14])band(.039,.407,hi+y,hi+y+.037,.166,shade);
  }
}
