// From the entrance on 晋福路, take the cross-campus walk to the track,
// take a lap and visit the inside of the closed south gate.
const checkWalk=require('./check-walk.cjs');
const start=[-688.021,-130.356,-1.57472];
const approach=[[-688,-100],[-688,-67],[-620,-67],[-597,-67],[-593.51,-64]];
function turn(z,start){
  return Array.from({length:32},(_,i)=>{
    const a=start+(i+1)*Math.PI/32;
    return [-551+42.51*Math.cos(a),z+42.51*Math.sin(a),i===15];
  });
}
const courts=[[-608,-67],[-608,-4.6],[-652.5,-4.6],[-652.5,20],[-647.78,20],
  [-647.78,63],[-649.5,64],[-649.5,66.9,true]];
const path=[...approach,...turn(-64,Math.PI),[-508.49,14],...turn(14,0),
  [-593.51,-64],[-597,-67],...courts,...courts.slice(0,-1).reverse(),...approach.slice(0,3).reverse(),start.slice(0,2)];
checkWalk({start,path,min:1108,max:1110,limit:.165}).catch(e=>{console.error(e);process.exitCode=1});
