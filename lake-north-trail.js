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

// The break in the planting uphill of the tiled shade. Follow the
// diagonal back to the apron, stopping short of both support posts.
export function lakeShadeFoot(x,z){
  if(z<389.65||z>394.7)return false;
  return Math.abs(x-348.96-(394.62-z)*1.06)<1.07;
}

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

export const tileShade=[348.96,395.92,2.18,1.04];
// Two round posts below a narrow terracotta gable. Modelled as open
// furniture, with continuous paving between the posts and past the shade.
export function trailShade({buf,lin,walls,beam,V},floor){
  const [x,z,a,b]=tileShade,y=floor(x,z)+2.29;
  const cream='#efe6ce',terra='#b65839',sill='#b9aa8f';
  const tile=buf('tile',x,z),gable=buf('plain',x,z),h=.74;
  const point=(u,v,d=0)=>[x+u,y+d,z+v];
  const uv=[[0,0],[1,0],[1,1],[0,1]],lip=lin('#8a4630'),pale=lin(cream);
  for(const s of [-1,1]){
    const X=x+1.31*s,Y=floor(X,z);
    // The lowest and highest rings are inside the slab and soffit.
    // Join the tapers without three sets of overlapping cylinder caps.
    for(const [l,r,u,R,c] of [[Y-.06,.155,Y+.16,.155,sill],
      [Y+.16,.155,Y+.16,.112,sill],[Y+.16,.112,y-.22,.112,cream],
      [y-.22,.112,y-.09,.21,cream]]){
      const start=gable.nv,tilt=Math.atan2(r-R,u-l),colour=lin(c);
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5,C=Math.cos(a),S=Math.sin(a),f=Math.cos(tilt);
        for(const [v,w] of [[l,r],[u,R]])
          gable.v(X+w*C,v,z+w*S,C*f,Math.sin(tilt),S*f,0,0,...colour);
        const j=start+i*2,k=start+(i+1)%10*2;
        gable.tri(j,j+1,k,k,j+1,k+1);
      }
    }
    walls.push([X-.13,z,X+.13,z]);
    const q=point(s*a,0,h),m=point(s*a,s*b);
    const len=Math.hypot(h,b);
    // The eastern view picks out five overlapping courses. Carry the
    // texture down the pitch and give each edge a narrow shadow.
    const normal=[0,b/len,s*h/len];
    for(let k=0;k<5;k++){
      const t=k/5,T=(k+1)/5;
      const row=(d,lift=0)=>point(d*s*a,s*b*T,h*(1-T)+lift);
      tile.quad(point(-s*a,s*b*t,h*(1-t)),row(-1,.024),row(1,.024),point(s*a,s*b*t,h*(1-t)),
        normal,[[0,1-t],[0,1-T],[1.98,1-T],[1.98,1-t]],k%2?[.89,.68,.58]:[.94,.76,.68]);
      gable.quad(row(-1,.024),row(-1),row(1),row(1,.024),[0,0,s],
        [[0,1],[0,0],[1,0],[1,1]],lin('#863523'));
    }
    // Each raised seam needs only the exposed faces and its eave end.
    for(let i=0;i<14;i++){
      const u=(i-6.5)*a/7,c=lin(i%3?terra:'#993f27'),j=gable.nv;
      for(const t of [0,1])for(const d of [-1,0,1]){
        const p=point(u+d*.056,s*(b+.044)*t,h*(1-t)+(d?0:.065)-.03*t);
        gable.v(...p,.8*d,normal[1]*(d?.6:1),normal[2]*(d?.6:1),0,0,...c);
      }
      gable.tri(j,j+3,j+4,j,j+4,j+1,j+1,j+4,j+5,j+1,j+5,j+2,j+3,j+5,j+4);
    }
    // Fold the last course under the projecting noses, then return
    // to the pale fascia. Both gables meet the same soffit edge.
    const edge=(u,v,d)=>point(u,s*(b+v),d);
    for(const [l,t,r,B,n,c] of [[0,0,.044,-.03,normal,lip],
      [.044,-.03,.044,-.055,[0,0,s],lip],[.044,-.055,0,-.055,[0,-1,0],lip],
      [0,-.055,0,-.13,[0,0,s],pale]]){
      gable.quad(edge(-s*a,l,t),edge(-s*a,r,B),edge(s*a,r,B),edge(s*a,l,t),n,uv,c);
    }
    for(const d of [-1,1])gable.quad(edge(d*a,0,0),edge(d*a,.044,-.03),
      edge(d*a,.044,-.055),edge(d*a,0,-.055),[d,0,0],uv,lip);
    gable.quad(point(s*a,s*b,0),point(s*a,s*b,-.13),point(s*a,-s*b,-.13),
      point(s*a,-s*b,0),[s,0,0],uv,pale);
    const j=gable.nv;
    for(const v of [point(s*a,-s*b),q,m])gable.v(...v,s,0,0,0,0,...lin(cream));
    gable.tri(j,j+1,j+2);
    for(const v of [-b,b])beam('plain',V(...point(s*a,v)),V(...q),.112,.11,cream);
  }
  gable.quad(point(-a,-b,-.13),point(a,-b,-.13),point(a,b,-.13),
    point(-a,b,-.13),[0,-1,0],uv,lin('#d4c4a4'));
  // A single rounded cap spans the two pale bargeboards.
  const start=gable.nv,red=lin(terra);
  const angle=i=>i*2*Math.PI/9-Math.PI/6;
  const cap=(s,i)=>{
    const t=angle(i);
    return point(s*(a+.065),.122*Math.cos(t),h-.03+.122*Math.sin(t));
  };
  for(let i=0;i<=6;i++){
    const t=angle(i),v=Math.cos(t),d=Math.sin(t);
    for(const s of [-1,1]){
      const p=cap(s,i);
      gable.v(...p,0,d,v,0,0,...red);
      gable.v(...p,s,0,0,0,0,...red);
    }
    const j=start+4*i;
    if(i)gable.tri(j-4,j-2,j+2,j-4,j+2,j);
    if(i>1)gable.tri(start+1,j-3,j+1,start+3,j+3,j-1);
  }
  gable.quad(cap(-1,6),cap(1,6),cap(1,0),cap(-1,0),[0,-1,0],uv,red);
}

// Two pale fields on a dark frame above the lake walk. The bicycle
// symbol is legible in the 2017 street views, but the text is not.
function bicycle(g,w,h){
  g.save();g.scale(w/100,h/100);
  g.fillStyle='#20463b';g.fillRect(0,0,100,100);
  g.fillStyle='#e7eade';g.fillRect(4,5,92,36);g.fillRect(4,56,92,39);
  g.beginPath();g.moveTo(4,41);g.lineTo(50,48);g.lineTo(96,41);g.fill();
  g.lineJoin=g.lineCap='round';g.strokeStyle='#193239';g.lineWidth=2;
  for(const u of [16,40]){
    g.beginPath();g.arc(u,30,8,0,Math.PI*2);g.stroke();
  }
  g.beginPath();
  g.moveTo(16,30);g.lineTo(21,20);g.lineTo(36,20);g.lineTo(27,30);
  g.closePath();g.moveTo(27,30);g.lineTo(19,15);g.moveTo(16,15);g.lineTo(23,15);
  g.moveTo(40,30);g.lineTo(34,14);g.lineTo(40,14);g.stroke();
  g.fillStyle='#42614e';
  for(const [x,y,l] of [[53,17,36],[53,28,28],[10,68,21],[38,66,49],[38,75,40],[38,83,47]])
    g.fillRect(x,y,l,y===17?5:3);
  g.restore();
}
export function bicycleBoard({ground,box,sign,walls,buf,lin}){
  const x=365.86,z=383.34,y=ground(x,z),green='#214536';
  for(const u of [-.45,.45])box('plain',x+u,y-.13,z,.038,1.78,.046,green);
  box('plain',x,y+.664,z,.896,.94,.031,green);
  sign?.('',x,y+1.134,z-.021,Math.PI,.89,.938,{draw:bicycle,glow:.05,pixelsPerMetre:166});
  walls.push([x-.47,z,x+.47,z]);
  clippedHedge({ground,buf},()=>z+.5,x-2.24,x+1.78,.72,.67,lin('#657c3e'),-.08,true);
}
