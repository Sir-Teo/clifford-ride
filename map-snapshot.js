import {sixthGrade} from './haiqing-sixth-grade.js';
import {porchGrid} from './cuiyi-porch-plan.js';
import {qingyiGrade} from './qingyi-grade.js';
import {thirdGrade} from './shan-third-plan.js';
import {ninthGrade} from './shan-ninth-grade.js';
import {eighthGrade} from './shan-eighth-plan.js';
import {coachGrade} from './school-yard-plan.js';
import {starGrade} from './shan-star-plan.js';
import {horizonGrade} from './horizon-grade.js';
import {pts,setSurface,grid as height} from './road-surface.js';

export function restoreMap({D,roads,walks=[],footprints,layout,terrain,box,cause}){
  const {h,grades,bend,star,eighth,ninth,third,qingyi,porches,sixth,coach,...grid}=terrain;
  grid.H=Float32Array.from(h,v=>v/20);
  for(let i=0;i<grades.length;i+=2)grid.H[grades[i]]=grades[i+1];
  setSurface(grid,box,cause,roads[713]?.p);
  if(qingyi)grid.qingyi=qingyiGrade(height);
  if(porches)grid.porches=porchGrid(height);
  if(coach)grid.coach=coachGrade(height);
  if(sixth)grid.sixth=sixthGrade(height);
  if(eighth)grid.eighth=eighthGrade(height);
  if(third)grid.third=thirdGrade(height);
  if(ninth)grid.ninth=ninthGrade(height);
  if(star)grid.star=starGrade(height);
  if(bend)grid.bend=horizonGrade(height,roads[241].p);
  // Keep the exact road vertices. Distances are cheap to reconstruct locally.
  const mapRoads=roads.concat(walks);
  for(const r of mapRoads){
    if(r.verge)r.n=roads[r.verge].n;
    const p=r.p,L=r.L=[0];
    for(let i=1;i<p.length;i++)
      L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
    r.len=L[L.length-1];
  }
  // Reuse the surveyed trails and their distance tables without
  // promoting either trail into the vehicle graph.
  for(const [i,w,zh,en] of [[713,.8,'东岸步道','East shore walk'],[718,1.5,'西岸步道','West shore walk']]){
    const r=roads[i];
    if(r?.c===9)mapRoads.push({p:r.p,L:r.L,len:r.len,c:8,w,foot:true,shore:true,title:[zh,en]});
  }
  return {D,box,roads,mapRoads,footprints,layout,pts};
}
