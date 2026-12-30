// Follow the residents' east pavement in one session, from the cascade
// approach to the far side of the north booth. Skip collinear samples.
const W=require('../world.js'),{eastWalk}=require('../luyi-east-parking.js');
W.setData(require('../data/world.json'));
W.prepRoads();
const road=W.roads[580],path=[];
for(let i=0;i<=1204;i++){
  const [x,z,u,v]=W.at(road,79+i*.5);
  const {offset}=eastWalk(road,z,1);
  const X=x-v*offset,Z=z+u*offset;
  if(path.length>1){
    const [a,b,view]=path.at(-1),[c,d]=path.at(-2);
    if(!view&&Math.abs((a-c)*(Z-b)-(b-d)*(X-a))<1e-6)path.pop();
  }
  path.push([X,Z,i%200===0]);
}
const [x,z]=path.shift();
require('./check-walk.cjs')({start:[x,z,0],bookmark:'bike/'+x+'/'+z+'/0',
  path,min:602,max:609,limit:.16});
