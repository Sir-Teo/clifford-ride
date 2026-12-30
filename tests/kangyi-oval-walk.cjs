// From Sixth Street turn north on 康怡径, cross the garden and return.
const walk=require('./check-walk.cjs');
const {ovalMouth:[x,z]}=require('../kangyi-oval-walk.js');
const start=[-413,482,Math.PI/2];
const route=[start.slice(0,2),[-381.9,481.8],[-381.15,z,true]];
for(let i=0;i<=24;i++){
  const t=i/24;
  route.push([x+25.2*t,z+5.53*t-.61*Math.sin(2*Math.PI*t),i%12===0]);
}
route.push([-351,481,true]);
walk({start,bookmark:'bike/'+start.join('/'),path:[...route.slice(1),...route.slice(0,-1).reverse()],
  min:137,max:137.2,limit:.15}).catch(e=>{console.error(e);process.exitCode=1});
