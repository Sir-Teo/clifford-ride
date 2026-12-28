// Seven Lamps Reservoir. The 12 m grid passes under the lake and cannot
// describe the two narrow arms joining the high road along the south bank.
// The same field supplies the bicycle, the map and the sides of the fill.
const cell=16;
export function reservoirGrade({w,p}){
  if(w!==5.45||p.length!==187||p[0][0]!==-2067.98||p[21][1]!==1478.2||
    p[181][0]!==-1632.19||p[186][2]!==30.08)return;
  const tiles=new Map();
  function arm(width,line){
    for(let i=1;i<line.length;i++){
      const [x,z,y]=line[i-1],[X,Z,Y]=line[i],dx=X-x,dz=Z-z;
      const length=Math.hypot(dx,dz),r=width+13;
      const seg={x,z,y,width,length,u:dx/length,v:dz/length,slope:(Y-y)/length};
      for(let a=Math.floor((Math.min(x,X)-r)/cell);a<=(Math.max(x,X)+r)/cell;a++)
        for(let b=Math.floor((Math.min(z,Z)-r)/cell);b<=(Math.max(z,Z)+r)/cell;b++){
          const key=a*1024+b;
          if(!tiles.has(key))tiles.set(key,[]);
          tiles.get(key).push(seg);
        }
    }
  }
  // The exported samples pass just inside the sharp west bend. Keep
  // the actual fork and make a short level landing on each side of it.
  arm(5.95,[
    [-2092.6,1513.9,35.5],[-2075,1510.5,35.88],[-2062.12,1507.6,35.67],
    ...p.slice(3,18),[-2022.38,1482.47,34.86],[-2016,1477.4,34.86],
    [-2011.07,1485.98,34.86],...p.slice(25,179),
    [-1635.15,1477.8,33.19],[-1631.2,1478.5,33.14],[-1626.2,1478.51,33.14],
    [-1610,1478.69,31.18],[-1587,1478.9,28.46],[-1549.1,1485.2,24.19],
    [-1527,1491,21.29]
  ]);
  // Western access road and its two footways.
  arm(5.95,[
    [-1924.4,1357.9,24.8],[-1953.2,1394.1,27.13],[-1999.1,1446.5,32.67],
    [-2013.3,1461.3,34.28],[-2016,1477.4,34.86]
  ]);
  // Narrow dam path on the east. Ease down to the terrace shared by
  // roads 137 and 173 at the north end.
  arm(2.4,[
    [-1631.2,1478.5,33.14],[-1625.9,1470,33.14],[-1601.7,1430.8,29.26],[-1571.2,1374.6,24.83],
    [-1563.4,1360.2,24.54]
  ]);
  arm(5.85,[[-1563.4,1360.2,24.54],[-1555,1346.9,24.55],[-1549.7,1334,24.09]]);

  function height(x,z){
    const pieces=tiles.get(Math.floor(x/cell)*1024+Math.floor(z/cell));
    let y=-Infinity;
    if(pieces)for(const s of pieces){
      const dx=x-s.x,dz=z-s.z,run=dx*s.u+dz*s.v,across=dx*s.v-dz*s.u;
      const end=Math.max(0,-run,run-s.length);
      // Extend the grade planes slightly across the mitre. Beyond
      // that, turn down each end and batter the bank into the ground.
      const side=Math.max(0,Math.hypot(end,across)-s.width);
      y=Math.max(y,s.y+Math.max(0,Math.min(run,s.length))*s.slope-.19*end-.16*side-1.24*Math.max(0,side-1.4));
    }
    return y;
  }
  return {tiles,cell,height};
}
