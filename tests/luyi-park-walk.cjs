// Follow the residents' pavements in both directions, from the mirror
// approach to the far side of the north booth. Skip collinear samples.
const W=require('../world.js'),{eastWalk}=require('../luyi-east-parking.js');
W.setData(require('../data/world.json'));
W.prepRoads();
const road=W.roads[580],path=[],side=process.env.WEST?-1:1;
for(let i=0;i<=1350;i++){
  const [x,z,u,v]=W.at(road,6+i*.5);
  const {offset}=eastWalk(road,z,side);
  const X=x-side*v*offset,Z=z+side*u*offset;
  if(path.length>1){
    const [a,b,view]=path.at(-1),[c,d]=path.at(-2);
    if(!view&&Math.abs((a-c)*(Z-b)-(b-d)*(X-a))<1e-6)path.pop();
  }
  path.push([X,Z,i%200===0]);
}
if(side<0)path.reverse();
const [x,z]=path.shift();
require('./check-walk.cjs')({start:[x,z,0],bookmark:'bike/'+x+'/'+z+'/0',
  path,min:675,max:685,limit:.16});
