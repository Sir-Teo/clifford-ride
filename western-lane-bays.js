// Match only the original generated spaces on road 20. Keep the fleet
// order and colours. Eight move to straighter sections of the same kerb,
// two by the lamp and corner move less than nine centimetres.
// See docs/western-lane-bays.md for the limits of the imagery.
export function westernLaneBay(t){
  if(t.k!==4)return;
  if(t.x===-1116&&t.z===-9.4&&t.s===-3.14){
    // Fill the gap between 52.5 and 64.9, clear of the turning coach.
    t.x=-1115.6;t.z=58.7;
  }else if(t.x===-1114.3&&t.z===-26.7&&t.s===2.76){
    t.x=-1115.4;
    t.z=73;
    t.s=Math.atan2(-.8,-147.2);
  }else if(t.x===-1111.8&&t.z===-32.3&&t.s===2.72){
    t.x=-1061;
    t.z=-53;
    t.s=Math.atan2(140.5,.3);
  }else if(t.x===-1073.4&&t.z===-53&&t.s===1.57){
    t.x=-1031;
    t.z=-52.9;
  }else if(t.x===-930.5&&t.z===-53.1&&t.s===1.67){
    t.x=-1014;
    t.z=-52.9;
    t.s=1.57;
  }else if(t.x===-899.9&&t.z===-61.3&&t.s===1.97){
    t.x=-1003;
    t.z=-52.9;
    t.s=1.57;
  }else if(t.x===-943.2&&t.z===-52.8&&t.s===1.57){
    t.z=-52.75;
  }else if(t.x===-894.2&&t.z===-64.2&&t.s===2.06){
    t.x=-894.16;
    t.z=-64.13;
  }else if(t.x===-878.6&&t.z===-75.6&&t.s===2.33){
    t.x=-872.8;
    t.z=-81.2;
  }else if(t.x===-818.9&&t.z===-125.4&&t.s===1.71){
    t.x=-808.4;
    t.z=-125.5;
    t.s=Math.atan2(18.9,-.1);
  }
}

// Ease over 12 m at each end of a parking row.
function band(d,start,end){
  const t=Math.max(0,Math.min(1,(d-start)/12,(end-d)/12));
  return t*t*(3-2*t);
}

export function westernCornerOffset(r,d,dir,bus,o){
  if(!bus||r.i!==20)return o;
  // Leave room for the outer rear wheel around vertices 32 and 33.
  // The opposing coach can move back towards the normal lane centre
  // where parking is perpendicular on both sides below the clubhouse.
  if(dir<0)return o+.05*band(d,1258,1283)-.18*band(d,1262,1305)+.06*band(d,1466,1556)+(1.8-o)*band(d,488,554);
  if(d<600)return o+.1*band(d,420,583)+1.2*band(d,467,567);
  // Open up the coach line on the empty bends past the checkpoint
  // and before road 243. Use smaller adjustments beside the short row.
  if(d<1400)return o+1.04*band(d,1266.5,1341);
  if(d<1560)return o+.1*band(d,1485,1558)+.15*band(d,1521,1556);
  return o+.95*band(d,1596,1627);
}
