// The teaching entrance is on the inside of a sharp turn. Ease into
// the look to the right only after the bend comes into sight.
export const yuzhengDrive={road:13,start:157,trim:18,speed:2.27};
const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
export function yuzhengView(d,remaining){
  const look=(a,b,c)=>ease((d-a)/b)*ease((c-d)/b);
  const gate=look(30,19,81),south=look(86,14,121),gym=look(137,17,181);
  const relax=ease(remaining/12);
  return {pan:-(1.148*gate+.797*south+1.02*gym)*relax,
    tilt:.147+(.246*gate+.255*south+.267*gym)*relax};
}
export const yuzhengViews={
  '#yuzheng':['School · Main gate','毓正小学 · 正门'],
  '#yuzhengcourts':['School · Track','毓正小学 · 田径场'],
  '#carecourt':['Care home · Forecourt','护老公寓 · 庭院'],
  '#carehome':['Clifford Care Home','祈福护老公寓'],
  '#yuzhengair':['Campus · Aerial','全景 · 鸟瞰']
};
// Convert an eye and absolute target elevation to the orbit controller.
export function yuzhengLook(hash,ground){
  function from(x,y,z,X,Y,Z,fov,minD=8){
    const d=Math.hypot(X-x,Y-y,Z-z);
    return {x:X,z:Z,d,yaw:Math.atan2(x-X,z-Z),p:Math.asin((y-Y)/d),
      focus:Y-ground(X,Z),fov,minD,...(y<22?{clearance:1.57}:{})};
  }
  switch(hash){
    case '#yuzheng':return from(-1249.25,13.66,-42.7,-1274,20.36,-36,53.2);
    case '#yuzhengcourts':return from(-1391.3,20.71,147.52,-1357,24.14,74,31.4);
    case '#carecourt':return from(-1350.6,14.8,-54.7,-1365,17.52,-42.3,56);
    case '#carehome':return from(-1343,18.45,-72.43,-1378,41,-32,76);
    case '#yuzhengair':return from(-1212,149,165,-1350,21,23,47,35);
  }
}
