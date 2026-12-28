// The Six Street gate has a short outside step, then a rising garden.
// On the upper lane trees obscure the lower approach. Keep the stair
// behind its kerb. The split flights are fits to the existing grade.
export const sixth=s=>s.row==='F'&&s.lane?.i===460&&s.index>=61&&s.index<=63;
export const uphill=s=>s.row==='E'&&s.lane?.i===473&&s.index>=49&&s.index<=51;
export function slopeLevels(s,floor){
  const garden=sixth(s),b=s.depth/2,door=b-2.92;
  const high=v=>Math.max(floor(-1.31,v),floor(1.31,v));
  const sill=garden?Math.max(-1.682,high(door)+.185):0;
  const landing=door+1.22;
  const gate=garden?b+7.37:s.reach-1.39;
  const toe=garden?gate+.656:gate,low=high(toe)+.173;
  const porch=low+(garden?.296:0);
  const count=Math.ceil((sill-porch)/.17),first=Math.ceil(count/2);
  const run=Math.min(.312,(gate-landing-1.385)/count);
  const rest=gate-landing-count*run-.394;
  const mid=landing+first*run,rise=sill-(sill-porch)*first/count;
  const finish=landing+count*run+rest;
  const flights=[[door,landing,sill,sill,0],[landing,mid,sill,rise,first],
    [mid,mid+rest,rise,rise,0],[mid+rest,finish,rise,porch,count-first],
    [finish,gate,porch,porch,0]];
  if(garden)flights.push([gate,toe,porch,low,2]);
  const stops=[-1.27,-1.1,0,1.1,1.27].map(u=>{
    const v=s.reach+u*s.lane.slope+.039;
    return [u,floor(u,v)+(garden?s.lane.c===8?.106:.086:.136),v];
  });
  return {gate,door,toe,sill,porch,low,flights,stops,floor,terrace:sill-.113};
}

const chalk='#e9e7df',cap='#bab5a6',iron='#393834';
export function slopeRails({quad,block},s,plan){
  for(const side of [-1,1]){
    const x=side*1.208;
    for(const [a,b,h,H,n] of plan.flights.slice(1,4)){
      const count=n?Math.ceil(n/3):1;
      for(let j=0;j<=count;j++){
        if(j===0&&a!==plan.flights[1][0])continue;
        const v=a+(b-a)*j/count;
        block(x,h+(H-h)*j/count-.18,v,.041,1.129,.041,iron,'metal');
      }
      for(const [y,t] of [[.433,.032],[.9,.054]])for(const d of [-1,1]){
        const X=x+.022*d,q=[[X,h+y,a],[X,H+y,b],[X,H+y+t,b],[X,h+y+t,a]];
        quad('metal',d>0?q.reverse():q,iron);
        if(d>0){
          const T=h+y+t,B=H+y+t;
          quad('metal',[[X-.044,T,a],[X-.044,B,b],[X,B,b],[X,T,a]],iron);
        }
      }
    }
  }
}

// Follow the crossfall with short iron panels between square posts.
// The first-floor flats stand on a higher private terrace than the
// street-facing piers. The returns step down to the gate on each side.
export function slopeGarden(local,s,plan,post){
  const {block,quad,walls,point}=local;
  const {floor,terrace,gate:g,porch:y}=plan;
  const a=s.width/2-.29,b=s.depth/2;
  const edge=(u,v)=>{
    const t=(v-b)/(g-b),p=Math.max(0,(Math.abs(u)-1.4)/(a-1.4));
    return terrace+(y-terrace)*t+p*t*(floor(Math.sign(u)*a,g)-floor(0,g));
  };
  const wall=(u,v,U,V)=>{
    const [x,,z]=point(u,0,v),[X,,Z]=point(U,0,V);
    walls.push([x,z,X,Z]);
  };
  for(const side of [-1,1]){
    const l=side*1.398,r=side*a;
    post(local,side*1.724,g,y,floor(side*1.724,g)-.28);
    function fence(u,v,U,V){
      const d=Math.hypot(U-u,V-v),n=Math.ceil(d/1.62);
      const dx=(V-v)/d,dz=(u-U)/d;
      const at=(t,w=0,h=.316)=>[u+(U-u)*t+dx*w,edge(u+(U-u)*t,v+(V-v)*t)+h,v+(V-v)*t+dz*w];
      function band(w,h,H,c,m){
        for(const k of [-1,1]){
          const p=[at(0,k*w,h),at(1,k*w,h),at(1,k*w,H),at(0,k*w,H)];
          quad(m,k>0?p.reverse():p,c);
        }
        quad(m,[at(0,-w,H),at(1,-w,H),at(1,w,H),at(0,w,H)],c);
      }
      band(.113,Math.min(-1.03,floor(u,v)-edge(u,v)-.39,floor(U,V)-edge(U,V)-.39),.318,chalk,'plain');
      band(.135,.318,.375,cap,'plain');
      band(.029,1.389,1.439,iron,'metal');
      quad('walkupIron',[at(0,0,.373),at(1,0,.373),at(1,0,1.39),at(0,0,1.39)],iron,
        [[0,0],[d,0],[d,1],[0,1]]);
      for(let i=0;i<=n;i++)block(...at(i/n),.062,1.174,.062,iron,'metal');
      wall(u,v,U,V);
    }
    fence(l,g,r,g);
    fence(r,g,r,b);
    wall(l,b,l,g-.34);
    // Low foliage, with the broad fronds seen behind the lane sign.
    const rand=local.rng(912+s.seed+side);
    for(let k=0;k<6;k++){
      const x=side*(2.98+(a-3.66)*k/5),z=g+.721+rand()*.36;
      const y=floor(x,z),scale=k===2||k===5?1.39:.82;
      block(x,y-.24,z,(a-2.16)/6,.721+rand()*.26,.808,
        [1.23,1.386,.99],'hedge');
      for(let j=0;j<12;j++){
        const angle=j*2.4+k,dx=Math.sin(angle),dz=Math.cos(angle);
        const length=scale*(.53+rand()*.31);
        const p=(t,w)=>[x+dx*t*length-w*dz*(t+.01),y+.211+scale*(2.261*t-1.59*t*t),
          z+dz*t*length+w*dx*(t+.01)];
        for(let n=0;n<3;n++){
          const t=n/3,T=(n+1)/3;
          quad('dquFoliage',[p(t,-.39),p(t,.39),p(T,.39),p(T,-.39)],
            [.51,.614,.481],[[.754,.002+t*.49],[.996,.002+t*.49],[.996,.002+T*.49],[.754,.002+T*.49]]);
        }
      }
    }
    const N=5;
    for(let i=0;i<N;i++){
      const v=b+(g-b)*i/N,V=b+(g-b)*(i+1)/N;
      const p=(u,z)=>[u,edge(u,z),z];
      const A=p(l,v),B=p(l,V),C=p(r,V),E=p(r,v);
      const flat=[A,B,C,E];
      quad('pave',side>0?flat:flat.reverse(),'#c4b6a1',flat.map(([u,,z])=>[u*.5,z*.5]));
      const foot=([u,,z])=>[u,floor(u,z)-.34,z],face=[B,A,foot(A),foot(B)];
      quad('plain',side>0?face:face.reverse(),cap);
      // Short clipped bushes along each retaining cheek.
      if(i>0){
        const bottom=Math.min(A[1],B[1])-.17,top=Math.max(A[1],B[1])+.449;
        block(l+side*.376,bottom,(v+V)/2,.645,top-bottom,V-v+.01,[1.18,1.16,.863],'hedge');
      }
    }
  }
}
