// The original narrow causeways used a hard cutoff at their first
// and last sample. Extend the grade onto dry ground at both ends and
// use the same surface for the shoulder mesh and both ride profiles.
function support(x0,x1,z0,z1,height){
  const cell=16,tiles=new Set();
  for(let a=Math.floor(x0/cell);a<=x1/cell;a++)
    for(let b=Math.floor(z0/cell);b<=z1/cell;b++)tiles.add(1024*a+b);
  return {x0,x1,z0,z1,bank:{cell,tiles,height}};
}

function level(rows,t){
  let i=1;
  while(i<rows.length-1&&t>rows[i][0])i++;
  const [a,h]=rows[i-1],[b,H]=rows[i];
  return h+(H-h)*(t-a)/(b-a);
}

// 祈福湖, measured east from the wooded end of road 717. At the last
// bend of the lakeside path, share a short landing across the junction.
const lake=[[0,19.77],[38,24.70],[39.3,24.78],[42.5,24.78],[59.6,27.344],[63,26.94]];
const length=Math.hypot(63.5,9.4),branch=Math.hypot(3.9,24.9),ring=Math.hypot(29.3,87.1);
function lakeDeck(x,z){
  const d=(63.5*(x-495)-9.4*(z-607.2))/length;
  const o=(9.4*(x-495)+63.5*(z-607.2))/length;
  const tilt=.041*Math.max(0,Math.min(1,(d-45)/14));
  const deck=level(lake,d)+o*tilt-1.45*Math.max(0,Math.abs(o)-3.55);
  const t=(3.9*(x-535.5)+24.9*(z-601.2))/branch;
  const v=(24.9*(x-535.5)-3.9*(z-601.2))/branch;
  const path=24.78-.064*Math.max(0,t-3.8)-.6*Math.max(0,-t,t-14)-1.4*Math.max(0,Math.abs(v)-1.21);
  // Carry the outside edge north until 环湖北路 reaches dry ground.
  const n=(-29.3*(x-558.5)-87.1*(z-597.8))/ring;
  const s=(-87.1*(x-558.5)+29.3*(z-597.8))/ring;
  const north=27.355-.033*n-.004*s-.18*Math.max(0,s-4.6)
    -1.4*Math.max(0,s-12,-s-3,-n-2,n-17.5);
  return Math.max(deck,path,north);
}

// 景观大道. The road changes heading twice beside the two ponds.
// Interpolate by northing to keep the full footway through each turn.
const avenue=[[-1615,6.65],[-1606,7.99],[-1592.6,8.96],[-1582.2,9.83],
  [-1575.3,10.16],[-1570.95,10.36],[-1559.8,10.42],[-1540,11.14],[-1531,11.42]];
const axis=[[-1629.4,-488.1],[-1592.6,-482.4],[-1559.8,-468.6],[-1476.4,-436.1]];
function avenueDeck(x,z){
  return level(avenue,-z)-1.4*Math.max(0,Math.abs(x-level(axis,-z))-6);
}

export function crossingGrade(w,p){
  if(w===3.5&&p.length===15&&p[0][0]===495.62&&p.at(-1)[1]===600.98)
    return support(480,572,580,632,lakeDeck);
  if(w===5.45&&p.length===16&&p[0][0]===-478.01&&p.at(-1)[1]===1539.87)
    return support(-503,-443,1520,1624,avenueDeck);
}
