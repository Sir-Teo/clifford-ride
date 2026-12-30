// Walk behind the right-angle bays. Rejoin the ordinary footway at
// the two breaks in parking, before the next bend of the estate loop.
const eastWalk={offset:11.32,mix:1,turn:.14},westWalk={offset:10.94,mix:1,turn:.14};
const apronWalk={offset:3.02,mix:1,turn:.05};
const pavement={offset:5,mix:1,turn:.04};
export function loopWalk(d,side){
  return profile(d,side)||pavement;
}
function profile(d,side){
  const end=side>0?1016:1019;
  // South parking rows, the 月明轩 crossing and the covered waiting area.
  if(d<95)return;
  if(d<264)return taper(d,95,101,257,264);
  if(d<485)return;
  if(side>0&&d>=502&&d<=591){
    if(d<510)return line(d,502,510,3.02,6.83);
    if(d<523)return shelter;
    if(d<526)return line(d,523,526,6.83,5.16);
    return d<585?usual:line(d,585,591,5.16,3.02);
  }
  if(d>=end)return northWalk(d,side);
  // The bays south of the junction occupy the entire pavement.
  if(d<491)return line(d,485,491,5,3.02);
  if(d<867)return apronWalk;
  if(d<876.55)return {offset:3.02+Math.min(1,(d-867)/4)*1.35,turn:.05,mix:1};
  const lane=side>0?eastWalk:westWalk;
  if(d<883)return {offset:4.37+(lane.offset-4.37)*(d-876.55)/6.45,mix:1,turn:.08};
  const mix=(end-d)/8;
  return mix>=1?lane:line(d,end-8,end,lane.offset,5);
}

const shelter={offset:6.83,mix:1,turn:.05},usual={offset:5.16,mix:1,turn:.08};
function line(d,a,b,l,r){
  return {offset:l+(r-l)*(d-a)/(b-a),mix:1,turn:.04};
}
function taper(d,a,b,c,e,lane=apronWalk){
  const mix=Math.min((d-a)/(b-a),(e-d)/(e-c));
  return mix<=0?undefined:mix>=1?lane:{offset:5+(lane.offset-5)*mix,mix:1,turn:.05};
}
const verge={offset:4.37,mix:1,turn:.04};
function northWalk(d,side){
  if(d<1060)return taper(d,1025,1031,1049,1056);
  if(d<1130)return taper(d,1075,1079,1119,1126,verge);
  // The west checkpoint has a narrow gap between staggered rows.
  if(d<1280){
    if(side<0)return taper(d,1225,1231,1248,1255);
    if(d<1217)return;
    if(d<1221)return line(d,1217,1221,5.1,3.02);
    if(d<1257.6)return apronWalk;
    if(d<1259.6)return line(d,1257.6,1259.6,3.02,5.16);
    return usual;
  }
  if(side<0){
    if(d<1500)return taper(d,1474,1478,1484,1487,verge);
    if(d<1900)return taper(d,1627,1633,1819,1825);
    if(d>1947)return usual;
  }else{
    if(d<1700)return taper(d,1595,1600,1624,1629,verge);
    return taper(d,1934,1938,1944,1949,verge);
  }
}
