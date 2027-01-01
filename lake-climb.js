import {refine} from './yiyun-basin.js';

// South and east paths of 祈福湖. The 12 m terrain cells include both
// the bottom of the bank and its upper lip, making two metres of paving
// tip sideways by up to 1.48 m. Keep the paving along the upper bank.
// Sections are ordered along the walk, first by x and then by -z.
const south=[[394,20.15],[398,20.48],[408,20.96],[429,21.77],[445,22.17],[454,22.15],
  [469,21.86],[485,21.27],[503,20.48],[525,20.26],[531,20.03],[551,18.43]];
const east=[[-795,18.45],[-786,18.75],[-769,19.86],[-736,22.78],
  [-707,23.96],[-694,24.13],[-670,24.13],[-647,23.8],[-626,23.8],[-612,24.36],[-605,23.57]];

export const isLakeClimb=p=>p?.length===16&&p[0].join()==='329.9,822.8'&&
  p[15].join()==='535.5,601.2'&&
  (p[4].join()==='557.1,808'&&p[5].join()==='569.6,795.7'||
   p[4].join()==='559.4,808.5'&&p[5].join()==='571.2,796.8');

// Pass along the pale strip between the landing threshold and the
// reflecting pool. The original chord cuts through the corner plinth.
export function landingWalk(points){
  if(!isLakeClimb(points)||points[4][0]!==557.1)return points;
  const p=points.slice();
  p[4]=[559.4,808.5];
  p[5]=[571.2,796.8];
  return p;
}

// The crest of a 12 m cell sits immediately behind the coping. Blend
// the grass into it without changing the water side or the path grade.
export function forecourtBank(grid,ground){
  return refine(grid,494,812,7,13,(x,z,h)=>{
    if(z!==822&&z!==824)return h;
    // Keep the low western corner beneath the projecting coping.
    if(x===496&&z===822)return h;
    return ground(x,822)+(z===822?.043:.096);
  },null,null,2);
}

export function lakeClimb(points){
  if(!isLakeClimb(points))return;
  points=landingWalk(points);
  return (x,z,y,bank)=>{
    // Hold the level stretch behind the landing while the same 12 m
    // cells slope down to the water. Blend back beyond the kerbs.
    if(y<18.45&&x>548&&z>792&&z<814){
      let d=1.86;
      for(let i=4;i<=6;i++){
        const [a,b]=points[i-1],dx=points[i][0]-a,dz=points[i][1]-b;
        const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
        d=Math.min(d,Math.hypot(x-a-t*dx,z-b-t*dz));
      }
      y+=(18.45-y)*Math.min(1,(1.86-d)/.61);
    }
    const along=z>800,t=along?x:-z,levels=along?south:east;
    if(t<levels[0][0]||t>levels.at(-1)[0])return y;
    let k=along?1:6;
    while(along?points[k][0]<x:points[k][1]>z)k++;
    const [a,b]=points[k-1],[u,v]=points[k];
    const offset=((z-b)*(u-a)-(x-a)*(v-b))/Math.hypot(u-a,v-b);
    if(bank&&offset>1.24&&x>494&&x<506&&z<826)y+=bank.offset(x,z);
    // Carry the upper lip down the brick ramp between the two roofs.
    // The other bank and both edges of 713 keep the original profile.
    const ramp=offset>0&&x>541&&x<551?Math.min(1,(x-541)/2,(551-x)/2):0;
    const blend=.61+3.8*ramp;
    if(Math.abs(offset)>1.25+blend)return y;
    let i=1;
    while(levels[i][0]<t)i++;
    const [start,H]=levels[i-1],[end,h]=levels[i];
    const surface=H+(h-H)*(t-start)/(end-start)+.012*offset;
    return y+Math.max(0,surface-y)*Math.min(1,(1.25+blend-Math.abs(offset))/blend);
  };
}

// Take the two actual edges from the road mesh so every bend, cap and
// wall meets the path, even when a station is close to an original node.
export function lakeWall({buf,grid,lin,walls},{batch,first,stations,cols}){
  const stone=buf('plain',555,725);
  const face=lin('#978a72'),rim=lin('#d4c7ac'),iron=lin('#45504b'),top=lin('#956747');
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const up=[0,1,0],down=[0,-1,0],light=lin('#c99665');
  const rails=[[.46,.022,iron],[.94,.044,top]];
  for(const side of [-1,1]){
    const rows=[];
    for(let i=0;i<stations.length;i++){
      const j=3*(first+i*cols.length),p=batch.P;
      const k=j+3*(cols.length-1),a=side<0?j:k;
      const x=p[a],y=p[a+1],z=p[a+2];
      if(x<393||z<603)continue;
      const dx=(p[k]-p[j])*side*.5,dz=(p[k+2]-p[j+2])*side*.5;
      const point=(u,h)=>[x+dx*u,y+h,z+dz*u];
      const toe=point(.24,0);
      toe[1]=Math.min(y-.21,grid(toe[0],toe[2])-.61);
      // Mitres widen the offsets. Unit normals must still fit signed bytes.
      const length=Math.hypot(dx,dz);
      rows.push({point,toe,d:stations[i],n:[dx/length,0,dz/length],drop:y-grid(x,z)});
    }
    let previous;
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i],p=a.point,q=b.point,n=a.n;
      const L=b.d-a.d;
      const [left,right]=side>0?[b,a]:[a,b];
      const l=left.point(.24,0),r=right.point(.24,0);
      const tex=[[left.d,0],[right.d,0],[right.d,right.toe[1]-r[1]],[left.d,left.toe[1]-l[1]]];
      stone.quad(l,r,right.toe,left.toe,n,tex,face,undefined,[.96,.96,.33,.33]);
      stone.quad(right.point(-.012,.004),r,l,left.point(-.012,.004),up,uv,rim);
      // A slim guard on the exposed stretches. Stop at the landings.
      // Two three-metre panels on the landward edge meet the gallery.
      const opening=n[2]>0&&p(0,0)[0]>542&&p(0,0)[0]<546&&p(0,0)[2]>814;
      const guard=!opening&&i<rows.length-1&&Math.max(a.drop,b.drop)>.41;
      if(!guard&&!previous)continue;
      const reverse=[-n[0],0,-n[2]],end=[n[2],0,-n[0]];
      const post=(u,v,h)=>{
        const [x,y,z]=p(u,h);
        return [x+v*n[2],y,z-v*n[0]];
      };
      const base=[],cap=[];
      for(const [u,v] of [[.075,-.035],[.075,.035],[.145,.035],[.145,-.035]]){
        base.push(post(u,v,0));
        cap.push(post(u,v,.95));
      }
      const normals=[reverse,end,n,end.map(v=>-v)];
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        stone.quad(base[j],cap[j],cap[k],base[k],normals[j],uv,iron);
      }
      // Share each section with the next panel. Only the handrail
      // extends over the end post. The iron bar ends inside it.
      const sign=previous?guard?0:side:-side;
      const section=rails.map(([h,w,c])=>{
        const v=c===top?sign*.045:0;
        const ring=[post(.11-w,v,h-w),post(.11+w,v,h-w),post(.11+w,v,h+w),post(.11-w,v,h+w)];
        if(v)stone.quad(ring[0],ring[sign<0?1:3],ring[2],ring[sign<0?3:1],end.map(t=>t*sign),uv,c);
        return ring;
      });
      if(previous){
        const normals=[down,previous.n,up,previous.reverse];
        for(let j=0;j<2;j++){
          const a=previous.section[j],b=section[j],c=rails[j][2];
          const start=side>0?a:b,finish=side>0?b:a;
          for(let k=0;k<4;k++){
            const l=(k+1)%4;
            stone.quad(start[k],finish[k],finish[l],start[l],normals[k],uv,k===2&&c===top?light:c);
          }
        }
      }
      previous=guard?{section,n,reverse}:null;
      if(guard&&L>.01){
        const [x,,z]=p(.11,0),[X,,Z]=q(.11,0);
        walls.push([x,z,X,Z]);
      }
    }
  }
}
