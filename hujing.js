// 湖景居 · Lake View. The visible apartment unit is a mirrored pair of
// homes around one stair, including the upper terraces and rear galleries.
import {hujingBlock} from './hujing-block.js';
import {makeHujingGardens} from './hujing-gardens.js';
import {hujingNorth} from './hujing-site.js';
import {hujingCourtDetails} from './hujing-courts.js';

function enclose(walls,p){
  for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
}

// The nine little separate roofs behind 26th Street have a recessed flat
// centre, light parapets and short runs of reddish tile. Their façades
// and two-storey height are estimates. Leave them unnamed on the planner.
function northernHouse({box,ground,tops,walls,fits,buf,lin},s){
  const {x,z,index,p}=s,edge=p.map(([a,b])=>ground(a,b));
  const base=Math.max(...edge)+.16,low=Math.min(...edge)-.27;
  const plaster=['#e6e3d9','#eee9da','#e2dfd8'][index%3],cream='#f6f4eb';
  const bronze='#413f3b',rail='#47443d',iron='#454445';
  const glass=['#526964','#495755','#3a4b53'][index%3];
  function b(mat,u,y,v,w,h,d,col,angle=0,pitch=0){
    box(mat,x+u,base+y,z+v,w,h,d,col,angle,pitch);
  }
  b('pave',0,low-base,0,10.22,base-low+.04,8.72,'#a49886');
  b('plain',0,.04,0,10.2,6.04,8.7,plaster);
  for(const y of [3,6])b('plain',0,y,0,10.44,.18,8.88,cream);
  b('pave',0,6.18,0,10.14,.035,8.54,'#afa89c');
  for(const sign of [-1,1]){
    b('plain',sign*5,6.2,0,.18,.29,8.7,plaster);
    b('plain',0,6.2,sign*4.24,9.88,.29,.19,plaster);
    for(const y of [0,3.05])for(const u of [-3.36,0,3.36]){
      const door=sign>0&&u===0&&!y,h=door?2.43:1.63,l=door?0:.81;
      const f=y+l,w=door?1.62:2.19,v=sign*4.36;
      b('plain',u,f-.056,v,w+.2,h+.15,.18,cream);
      b('metal',u,f,v+sign*.093,w,h,.058,bronze);
      for(const a of [-1,1])b('metal',u+a*w*.247,f+.056,v+sign*.13,w*.466,
        door?1.21:h-.12,.035,door?'#6c5649':glass);
      if(door){
        for(const a of [-1,1]){
          b('metal',a*.408,1.33,v+.13,.737,.96,.034,glass);
          b('metal',a*.093,.86,v+.18,.038,.48,.056,'#b7985b');
        }
      }else{
        b('metal',u,f+1.18,v+sign*.155,w,.049,.024,rail);
        b('pave',u,f-.1,v+sign*.12,w+.34,.11,.25,'#d4ccbe');
      }
      if(y&&u===0&&sign>0){
        b('plain',0,2.95,4.73,3.22,.17,.92,cream);
        for(let i=-8;i<=8;i++)b('metal',i*.19,3.12,5.14,.032,.92,.035,iron);
        b('metal',0,4,5.14,3.14,.054,.057,iron);
      }
    }
    for(const y of [1.08,4.21])for(const v of [-2.26,1.76]){
      b('plain',sign*5.09,y-.09,v,.22,1.48,1.42,cream);
      b('metal',sign*5.21,y,v,.068,1.3,1.26,glass);
      b('metal',sign*5.25,y,v,.05,1.3,.044,rail);
    }
    fits.push([3,x+sign*5.29,base+3.56,z-.24,sign*Math.PI/2,1,1,[.86,.85,.81]]);
    if(index!==0){
      // The little tiled pitches have a vertical return to the roof deck.
      // Close both gables up to the centre plane of the inclined tile.
      const pitch=.38,mid=6.67,run=3.55;
      const top=v=>mid+(run-v)*Math.tan(pitch);
      b('tile',0,mid-.075,run*sign,10.48,.15,2.11,'#c8876a',0,sign*pitch);
      b('plain',0,6.2,sign*2.68,10.18,top(2.68)-6.2,.095,plaster);
      b('tile',0,7,sign*2.61,10.5,.135,.147,'#ba7256');
      for(const hand of [-1,1]){
        const point=(v,y)=>[x+hand*5.09,base+y,z+sign*v];
        const p=[point(2.63,6.2),point(2.63,top(2.63)),point(4.3,top(4.3)),point(4.3,6.2)];
        if(hand!==sign)p.reverse();
        buf('plain',x,z).quad(...p,[hand,0,0],[[0,0],[0,1],[1,1],[1,0]],lin(plaster));
      }
    }
    b('plain',4.96*sign,.06,4.39,.099,5.93,.116,'#b9b5ac');
  }
  b('plain',1.08,6.19,-.49,3.42,1.28,2.36,plaster);
  b('plain',1.08,7.47,-.49,3.65,.15,2.61,cream);
  b('metal',1.08,6.41,.708,1.09,.83,.058,glass);
  b('plain',0,2.57,4.85,2.69,.148,1.2,cream);
  const rise=Math.max(.02,(base-ground(x,z+5.21))/4);
  for(let j=0;j<3;j++){
    const v=z+4.485+.29*j,y=base-rise*(j+1);
    const bottom=ground(x,v)-.17;
    box('pave',x,bottom,v,2.52,y-bottom,.295,'#cabda9');
  }
  enclose(walls,p);
  tops.push({hujingNorth:s,st:0,name:'',p,lo:base,top:base+7.62,floors:2});
}

export function makeHujing(env,sites){
  for(const s of sites){
    hujingBlock(env,s);
    enclose(env.walls,s.p);
    env.tops.push({hujing:s,p:s.p,st:0,name:'',lo:s.base,top:s.base+12.74,floors:4});
  }
  for(const s of hujingNorth)northernHouse(env,s);
  return [...makeHujingGardens(env,sites),...hujingCourtDetails(env)];
}
