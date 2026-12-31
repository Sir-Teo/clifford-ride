// From the east shore approach through both column bays and back to path 713.
const checkWalk=require('./check-walk.cjs');
const {p}=require('../data/map.json').walks.find(r=>r.title?.[0]==='东岸观景亭');
const start=[554.2,692.4,Math.PI];
checkWalk({start,path:[...p,[...p.at(-2),true],...p.slice(0,-2).reverse(),start],
  min:38,max:40,limit:.05}).catch(e=>{console.error(e);process.exitCode=1});
