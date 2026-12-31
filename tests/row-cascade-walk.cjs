// One continuous trip from the Seventh Street shelter via the Third
// Street zebra to the rock garden stairs in 千色园.
const {walks}=require('../data/map.json');
const avenue=walks.find(r=>r.verge===8).p,third=walks.find(r=>r.verge===586).p;
const zebra=walks.find(r=>r.verge===580&&r.p[0][1]===-12.35).p;
const stairs=walks.find(r=>r.title?.[0]==='假山石阶').p;
const start=[-121.005,-100.25,Math.PI];
const path=avenue.filter(([,z])=>z>start[1]&&z<third[0][1]).reverse();
for(const [x,z] of third){
  const [a,b]=path.at(-1);
  if(x-a>120)path.push([(a+x)/2,(b+z)/2]);
  path.push([x,z]);
}
path.push([...zebra[0],true],zebra[1],...stairs.slice(1));
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),path,min:350,max:390,limit:.2});
