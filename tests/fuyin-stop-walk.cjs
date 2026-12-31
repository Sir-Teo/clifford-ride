// Land from the aerial view, then walk the actual map line north past the
// bins. Turn at the middle canopy and return through the south junction.
const checkWalk=require('./check-walk.cjs');
const walks=require('../data/map.json').walks.filter(r=>r.campus==='fuyin');
const stop=walks.find(r=>r.title?.[0]==='翠湖居巴士站');
const west=walks.find(r=>r.p.at(-1).join()===stop.p[0].join());
const start=[411.3,281,0];
const north=west.p.filter(([,z])=>z<281);
const south=west.p.filter(([,z])=>z>=281&&z<300).reverse();
const path=[...north,[411.188,243.455,true,['Fuyin Road',stop.title[1]]],...north.toReversed(),...south,
  ...south.slice(0,-1).reverse(),start.slice(0,2)];
checkWalk({start,path,min:110,max:113,limit:.16}).catch(e=>{console.error(e);process.exitCode=1});
