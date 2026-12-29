// Between the pool and the three canopies. Stations run east, with
// north and south limits in local metres. The last station is shared
// with the spur in lake-north.js. See docs/lake-north-trail.md.
import {clippedHedge} from './street-hedge.js';

export const northTrail=[
  [278.86,397.11,399.49],[281,397.03,399.42],[285,395.02,397.44],
  [290,392.84,395.34],[295,391.84,394.36],[304,392.14,394.64],
  [313,392.94,395.44],[320,393.87,396.37],[328,394.54,397.04],
  [337,395.62,398.12],[344,397.42,399.92],[345.73,397.46,400.23],
  [346.35,394.62,400.3],[351.55,394.62,400.2],[352.3,397.05,399.9],
  [355,396,398.85],[359.7,393.39,396.72]
];

export function northLink({buf,lin,ground},floor){
  // The low hedge is visible between the people and the water. Keep
  // gaps where the tree cover hides the line, especially by the pool.
  const bank=x=>{
    const i=northTrail.findIndex(q=>q[0]>=x);
    const [a,,r]=northTrail[i-1],[b,,R]=northTrail[i];
    return r+.96+(x-a)*(R-r)/(b-a);
  };
  for(const [a,b] of [[305,316],[321,332],[339,345],[346,355.7]])
    clippedHedge({buf,ground},bank,a,b,.71,.57,lin('#759341'),-.08,true);
  const tones=['#926d51','#e3cca7','#bd967b','#be9879'].map(lin);
  const bands=[0,1,2,3,1,0].map(i=>tones[i]);
  const up=[0,1,0];
  for(let i=1;i<northTrail.length;i++){
    const [x,l,r]=northTrail[i-1],[X,L,R]=northTrail[i];
    const b=buf('pave',x,l),side=buf('plain',x,l),n=Math.ceil(Math.max(X-x,Math.abs(L-l),Math.abs(R-r))/1.32);
    const row=t=>{
      const u=x+t*(X-x),a=l+t*(L-l),d=r+t*(R-r);
      const top=v=>[u,floor(u,v)-.009,v],low=v=>[u,ground(u,v)-.055,v];
      return [low(a),top(a),top(a+.115),top((a+d)*.5),top(d-.115),top(d),low(d)];
    };
    let p=row(0);
    for(let j=1;j<=n;j++){
      const q=row(j/n);
      for(let k=0;k<6;k++){
        const face=[p[k],p[k+1],q[k+1],q[k]];
        const normal=k===0?[0,0,-1]:k===5?[0,0,1]:up;
        (k===0||k===5?side:b).quad(...face,normal,face.map(([u,h,v])=>[u*.69,(v+h)*.69]),bands[k]);
      }
      p=q;
    }
  }
}

// Two round posts below a narrow terracotta gable. Modelled as open
// furniture, with continuous paving between the posts and past the shade.
export function trailShade({buf,lin,box,cyl,walls,beam,V},floor){
  const x=348.96,z=395.92,y=floor(x,z)+2.29;
  const cream='#efe6ce',terra='#b65839',sill='#b9aa8f';
  const tile=buf('tile',x,z),gable=buf('plain',x,z),a=2.18,b=1.04,h=.74;
  const point=(u,v,d=0)=>[x+u,y+d,z+v];
  for(const s of [-1,1]){
    const X=x+1.31*s,Y=floor(X,z);
    cyl('plain',X,Y-.06,z,.155,.22,sill,10);
    cyl('plain',X,Y+.15,z,.112,y-Y-.23,cream,10);
    cyl('plain',X,y-.22,z,.132,.15,cream,10,.21);
    walls.push([X-.13,z,X+.13,z]);
    const p=point(-s*a,0,h),q=point(s*a,0,h),m=point(s*a,s*b),n=point(-s*a,s*b);
    const len=Math.hypot(h,b);
    tile.quad(p,n,m,q,[0,b/len,s*h/len],[[0,1],[0,0],[1.98,0],[1.98,1]],[.94,.76,.68]);
    // Raised ribs along the tile seams and a dark edge below.
    box('plain',x,y-.054,z+s*b,a*2,.065,.078,'#8a4630');
    for(let i=0;i<14;i++){
      const u=(i-6.5)*a/7;
      beam('plain',V(...point(u,s*(b+.044))),V(...point(u,0,h)),.065,.074,i%3?terra:'#993f27');
    }
    box('plain',x,y-.128,z+s*(b-.045),a*2,.136,.092,cream);
    const j=gable.nv;
    for(const v of [point(s*a,-s*b),q,m])gable.v(...v,s,0,0,0,0,...lin(cream));
    gable.tri(j,j+1,j+2);
    for(const v of [-b,b])beam('plain',V(...point(s*a,v)),V(...q),.112,.11,cream);
  }
  box('plain',x,y-.13,z,2*a-.04,.12,2*b-.14,'#d4c4a4');
  box('plain',x,y+h-.065,z,2*a+.04,.14,.145,terra);
}
