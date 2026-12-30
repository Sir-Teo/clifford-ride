import {isTerminal} from './transport-site.js';

// South shuttle stop, third white rail span. See docs/transport-roof.md.
// Two neighbours talk while another passenger looks up the approach.
export function terminalPeople(D,add){
  const b=D?.buildings?.[38];
  if(!isTerminal(b))return;
  const [x,z,X,Z]=b[4].slice(4,8).map(n=>n/10);
  const length=Math.hypot(X-x,Z-z),c=(X-x)/length,s=(Z-z)/length;
  function wait(u,v,h,coat,size,chat=false){
    add('terminalStop',{x:x+c*u-s*v,z:z+s*u+c*v,h,speed:0,day:true,lift:.26},coat,size,chat);
  }
  wait(36.5,20.57,1.41,'#9e3950',.95,true);
  wait(37.47,20.62,-2.18,'#367688',1,true);
  wait(39.17,20.48,2.05,'#efbc59',.93);
}
