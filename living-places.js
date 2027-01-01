// Where the invented residents and the small gatherings spend their day.
// Everyone here is made up. Hours come from data/life-week.js, positions
// were chosen on clear paving in the game and are not anyone's real habit.
import {circuit} from './campus-life.js';
import {weekend} from './living-clock.js';

const stand=(x,z,h,more)=>({x,z,h,speed:0,...more});
const walk=(x,z,straight,r,speed,start,more)=>({...circuit(x,z,straight,r,speed,start),...more});
// Each place keeps a few spots so that two people never share one.
export const spots={
  gate:{at:[stand(246.8,-159.8,2.6),stand(247.1,-149.6,.7),stand(246.5,-162.9,1.4)]},
  school:{at:[walk(306.75,-308,26,1.05,1.21,44),walk(294,-317.8,14,.91,1.17,18,{eastWest:true}),stand(262.6,-149.2,-1.3)]},
  market:{at:[walk(-504.6,-741,11,.34,.82,3,{dodge:.3}),stand(-504.7,-752.2,-1.5),stand(-504.6,-757.4,-1.7),
    walk(-504.6,-741,11,.34,.82,16,{dodge:.3})]},
  mall:{at:[walk(436,-966,18,1.1,.96,5),stand(431,-946,1.1),walk(436,-966,18,1.1,.96,27),stand(442.5,-950,-2)]},
  lake:{at:[walk(274.9,738,22,.72,1.02,12,{dodge:.4}),walk(274.9,738,22,.72,1.14,34,{dodge:.4}),stand(583.6,818.4,-.8),
    walk(274.9,738,22,.72,.84,26,{dodge:.4}),stand(590.2,819.6,-1),stand(588.6,825.4,-2.6)]},
  metro:{at:[walk(776.5,-967.4,9,.5,1.25,2,{eastWest:true,dodge:.4}),stand(771.6,-966,1.9)]},
  terminal:{at:[stand(755.6,-880.9,.4),stand(757.4,-880.1,-.3)]},
  dance:{at:[]},
  track:{at:[walk(-551,-25,78,39.25,1.5,140,{lift:.089,dodge:.68})]},
  garden:{at:[stand(116.2,-249.4,.6),stand(115.3,-248.3,-2.5),walk(118,-246.6,3,.9,.8,2,{eastWest:true}),stand(121.6,-248.2,-1.8)]},
  home:{},
  work:{},
  city:{}
};
// From this hour on, [place, spot]. The list wraps round past midnight.
const routines={
  student:[[[0,'home'],[9.6,'mall',0],[11.5,'home'],[16.4,'lake',0],[18.4,'home'],[19.6,'mall',0],[22,'home']],
    [[0,'home'],[7.2,'terminal',1],[7.6,'city'],[19.2,'metro',0],[19.6,'home']]],
  mum:[[[0,'home'],[7.4,'gate',0],[8.3,'market',1],[9.6,'home'],[15.7,'gate',0],[16.7,'garden',0],[18,'home']],
    [[0,'home'],[9,'market',1],[10.5,'home'],[16,'garden',0],[18,'home']]],
  kid:[[[0,'home'],[7.5,'gate',1],[8,'school',0],[16.3,'gate',1],[16.7,'garden',1],[18,'home']],
    [[0,'home'],[9.5,'garden',1],[11.5,'home'],[16,'garden',1],[18,'home']]],
  teacher:[[[0,'home'],[7.4,'school',2],[17.2,'market',0],[18,'home']],[[0,'home'],[8.6,'market',0],[10,'home'],[17,'lake',5],[18.5,'home']]],
  guard:[[[0,'home'],[6.5,'gate',2],[15,'home'],[19.3,'lake',2],[21,'home']],[[0,'home'],[7,'lake',2],[9,'home'],[16.5,'market',2],[17.6,'home']]],
  courier:[[[0,'home'],[8.5,'terminal',0],[9.2,'work'],[11.4,'mall',1],[13.4,'work'],[17.4,'mall',1],[20.4,'home']]],
  jogger:[[[0,'home'],[6,'lake',1],[7.6,'home'],[8,'city'],[18.8,'track',0],[20.6,'home']],[[0,'home'],[7,'track',0],[9,'home'],[17,'lake',1],[19,'home']]],
  dance:[[[0,'home'],[9,'market',3],[10.2,'home'],[19.1,'dance',0],[21.3,'home']]],
  teashop:[[[0,'home'],[9.6,'mall',2],[10.2,'work'],[14.6,'mall',2],[15.2,'work'],[22,'terminal',1],[22.5,'home']]],
  dad:[[[0,'home'],[6.7,'market',0],[8.4,'garden',3],[10,'home'],[16.6,'lake',3],[18,'home']]],
  shop:[[[0,'home'],[7,'market',1],[7.4,'work'],[19.6,'lake',4],[21.2,'home']]],
  office:[[[0,'home'],[6.9,'terminal',0],[7.5,'city'],[18.8,'metro',1],[19.2,'home'],[20,'mall',3],[21.5,'home']],
    [[0,'home'],[10,'mall',3],[12,'home'],[17,'lake',0],[18.6,'home']]],
  retiree:[[[0,'home'],[6.2,'lake',0],[8.2,'market',2],[9.2,'garden',2],[11,'home'],[15.8,'garden',2],[17.6,'home'],[19.4,'lake',5],[20.8,'home']]]
};
export const hasRoutine=id=>!!routines[id];
// Rain keeps people in, except where they have to be.
const sheltered=new Set(['gate','school','market','mall','metro','terminal','home','work','city']);
export function whereIs(id,t,rain=0){
  const rows=routines[id];if(!rows)return null;
  const day=rows[+weekend(t)]??rows[0];
  let now=day[0];for(const row of day)if(t.hour>=row[0])now=row;
  let [,place,spot]=now;
  if(rain>.3&&!sheltered.has(place)){place='home';spot=undefined}
  return {place,path:spots[place].at?.[spot]??null};
}

// Four steps one way, a quarter turn and four more: a routine seen on many
// Guangzhou squares. Rows are 1.7 m apart and everyone moves together.
const floor=(x,z,columns,rows,step=1.15)=>Array.from({length:columns*rows},(_,i)=>({
  x:x+(i%columns-(columns-1)/2)*1.75,z:z+(Math.floor(i/columns)-(rows-1)/2)*1.7,
  square:step,speed:.78,day:false,dodge:0}));
// Post lamps by the two squares where people dance after dark. Assumed.
export const danceLamps=D=>[
  ...D?.estate?[[114.6,-258.7,0],[124.2,-252.1,Math.PI]]:[],
  ...D?.water?.some(w=>w[3]==='祈福湖')?[[581.6,818.2,0],[590.4,825.4,Math.PI]]:[]
].map(([x,z,s])=>({x,z,k:3,s}));
const tops=['#c8455c','#3f7f93','#e7b04a','#7b4d86','#e8e2d6','#4b8a5e','#d98a9a','#35507d'];
// People who come and go with the hour. `rank` runs from 0 to 1 across a
// group, and a place half full shows those below .5.
export function livingPeople(D,add,residents=[],looks){
  const group=(place,paths,size,chat)=>paths.forEach((path,i)=>add('living',
    {...path,place,rank:(i+.5)/paths.length},tops[(i*5+place.length)%tops.length],typeof size==='function'?size(i):size,!!chat?.(i)));
  const school=!!(D?.academy&&D.estate);
  if(school){
    // Parents wait on the pavement and leave the gateway open.
    group('gate',[[246.6,-147.2,.5],[247.3,-146.5,-2.4],[247.0,-144.1,1.4],[246.7,-165.4,2.9],[247.3,-164.7,-.5],[246.4,-168.3,1.2],
      [247.1,-141.6,1.9],[246.6,-171.2,.8],[254.9,-150.2,-.4],[255.3,-160.4,1.9]].map(p=>stand(...p,{dodge:.3})),i=>.93+.02*(i%4),i=>i===0||i===1||i===3||i===4);
    // Pupils in twos and threes, from the road gate to the forecourt.
    group('pupils',[[-154.4,2],[-154.4,3.3],[-155.3,8.2],[-154.4,13],[-155.3,14.1],[-154.4,19.5],[-155.3,24.6],[-154.4,26]]
      .map(([z,start],i)=>walk(260,z,15,.62,1.14+.0*i,start,{eastWest:true,dodge:.3})),i=>.66+.025*(i%5));
  }
  if(D?.fuyi){
    group('market',[...[-761.2,-759.9,-765.3,-750].map((z,i)=>stand(-504.6-.15*(i%2),z,[-1.4,-1.8,-1.5,-1.2][i])),
      ...[8,21].map((s,k)=>walk(-504.6,-741,11,.34,.9+.1*k,s,{dodge:.3}))],i=>.94+.02*(i%3));
  }
  if(D?.estate)group('dance',floor(119.4,-255.4,4,2,1),i=>.93+.012*(i%3));
  if(D?.suitesSite){
    group('dance',floor(421,-956,5,3),i=>.93+.012*(i%4));
  }
  // People walking between the station steps and the towers.
  if(D?.estate)group('metro',[5,11,17,23].map((s,i)=>walk(776.5,-967.4,11,.95,1.3+.07*i,s,{eastWest:true,dodge:.4})),i=>.95+.015*i);
  // 3号门 and the lane behind the theatre. Staff by day, parents at the bell.
  if(school){
    group('gate',[[403.1,-161.2,1.4],[403.6,-162,-2.2],[403.3,-142.4,1.8]].map(p=>stand(...p,{dodge:.3})),.96);
    group('school',[20,95].map((s,i)=>walk(395.9,-228,66,.75,1.06+.1*i,s,{dodge:.4})),.97);
  }
  const lake=D?.water?.some(w=>w[3]==='祈福湖');
  if(lake){
    group('dance',floor(585.9,821.7,3,3,.9),i=>.94+.01*(i%3));
    // Slow morning exercise on the same paving, arms moving.
    group('exercise',[[584.2,820.3,-.8],[586.5,819.8,-.8],[585,822.3,-.8],[587.4,822,-.8],[586,824.1,-.8]].map(p=>stand(...p,{sway:true})),.95);
  }
  if(school)for(const r of residents)if(routines[r.id])
    add('living',{x:0,z:0,h:0,speed:0,person:r.id,away:true},looks?.(r)??'#7f8f88',r.build==='child'?.7:.95);
}
