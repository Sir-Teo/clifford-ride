import {at} from './road-surface.js';
import {eastRows,eastWalk} from './luyi-east-parking.js';

// Match the pavement used by walkers on 绿怡东路. The bend at the play
// terrace and the small deviations around lamp bases matter at this scale.
export function eastPavement(r){
  if(!r||!eastRows(r))return [];
  const p=[];
  for(let d=6;d<=681;d+=.5){
    const [x,z,u,v]=at(r,d),{offset}=eastWalk(r,z,1);
    // The map landing probe is wider than the moving walker. Give the
    // rail ends and the opening beside the gatepost a little extra room.
    const around=(c,span)=>Math.min(1,Math.max(0,span+1-Math.abs(z+c)));
    let o=offset;
    if(z< -559)o=5.03-.69*around(564.55,.67);
    else if(z< -306)o-=.16*(around(518,.75)+around(363.56,.85)+around(409.18,.85));
    else if(z< -235)o-=.14*around(246,.44);
    else if(z<0)o-=.18*around(160.8,1);
    if(z< -207&&z> -218)o=4.94-.61*around(212.4,1);
    else if(z<0&&z> -200&&offset>5.55)o+=.04;
    const X=x-v*o,Z=z+u*o;
    // At tight road bends the two offset segments briefly overlap.
    if(p.length&&Z>=p.at(-1)[1])continue;
    if(p.length>1){
      const [a,b]=p.at(-1),[c,e]=p.at(-2);
      if(Math.abs((a-c)*(Z-b)-(b-e)*(X-a))<1e-6)p.pop();
    }
    p.push([X,Z]);
  }
  return p;
}

export function qianseLinks(link){
  link(1.2,.65,[[105.23,44.1],[113.17,44.1],[113.17,28.78],[117.7,28.78]],'滑梯平台','Slide platform',.84);
  link(1.5,.65,[[110.64,68.38],[117.25,68.38],[123.48,68.38]],'太阳门','Sun arch',.88);
  link(1.5,.5,[[99.75,-563.75],[105.6,-563.75],[105.99,-564.26]]);

  // See docs/qianse-mart.md. The north gap leads to the brick walk,
  // separate from the raised shop entrance. Start just inside the kerb.
  link(1.7,6.1,[[98.75,-292.7],[120.25,-292.7]],'便利店旁','Mart passage',.31);

  // See docs/qianse.md. The routes follow the open stone courses, not the
  // stepped seats on the east. The walking widths are clearance estimates.
  const z=-256.8,r=7.55;
  // Continue parkRoute across the fan. Put the search stop on the inlay.
  link(2.12,.5,[[120.49,-273.41],[120,-270],[120,z],[120,z+r]],
    '圆广场','Round plaza',.688);
  // Between columns 3 and 4 from the north. A line due west from the
  // centre would run straight into the base of the middle column.
  link(.5,2,[[103,-257.96],[110,-257.96]],'柱廊','Colonnade',.7);
  link(1.8,.5,[[110,-257.96],[113,z],[120,z],[120+r,z]]);
  link(1.8,.5,Array.from({length:25},(_,i)=>[120+r*Math.cos(i*Math.PI/12),z+r*Math.sin(i*Math.PI/12)]));

  // Two openings on 绿怡东路. Follow the narrow stair beside the rockwork,
  // leaving the chain and deep tiers clear. See docs/qianse-cascade.md.
  link(1.4,5.9,[[100.5,-12.35],[106.19,-12.45],[111.3,-12.45],[111.3,-5.16],[127,-5.16],[127,-14.56]],
    '假山石阶','Rock garden stairs',.69);
  // The return to the cascade meets the shelter walk at the splay.
  link(2.04,.5,[[111.68,-41.47],[111.68,-21.5],[111.3,-12.45]]);
  link(1.8,4.8,[[100.5,-38.51],[106.58,-38.51],[111.68,-41.47],[111.68,-76.98],[111.68,-82.9]],
    '林间凉亭','Woodland shelter',.89);
}
