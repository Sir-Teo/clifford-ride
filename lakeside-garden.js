// Garden on the south side of 祈福倚湖湾幼儿园, from the school's 2018 play
// photographs. The view down the covered pitch shows the sandpit past its
// south end, with the timber frames to the right. See docs/lakeside-garden.md.
const timber='#a4582b',dark='#7d3f1f',pale='#d3a264',turf='#3f8d37';
const uv=[[0,0],[1,0],[1,1],[0,1]];
export const mound={x:722.9,z:748.9,a:3.1,b:2.75,h:1.3};
export const sand={x:749.4,z:748.8,r:3.3};

export function lakesideGarden(W){
  const {box,cyl,lin,buf}=W,Y=(x,z)=>W.ground(x,z);
  const B=buf('plain',735,748);
  const face=(a,b,c,d,look,col,light,m=B)=>{
    const u=b.map((v,i)=>v-a[i]),v=d.map((v,i)=>v-a[i]);
    let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const l=Math.hypot(...n);if(l<1e-6)return;
    const turn=n[0]*look[0]+n[1]*look[1]+n[2]*look[2]<0;
    n=n.map(k=>(turn?-k:k)/l);
    m.quad(...(turn?[b,a,d,c]:[a,b,c,d]),n,uv,typeof col==='string'?lin(col):col,undefined,
      light&&(turn?[light[1],light[0],light[3],light[2]]:light));
  };
  // A bar between two points. Square in section, turned to its run.
  const bar=(a,b,t,col)=>{
    const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),yaw=Math.atan2(d[0],d[2]),pitch=-Math.asin(d[1]/l);
    box('plain',(a[0]+b[0])/2,(a[1]+b[1])/2-t/2,(a[2]+b[2])/2,t,t,l,col,yaw,pitch);
  };

  // ---- grass mounds. t runs from the foot to the flat top.
  function hill({x,z,a,b,h},open){
    const y=Y(x,z)-.03;
    const S=(q,t,lift=0)=>{
      const r=1-.66*t,k=h*(1-(1-Math.min(1,t))**1.45)*(1+.025*Math.sin(q*3));
      return [x+a*r*Math.cos(q),y+k+lift,z+b*r*Math.sin(q)];
    };
    const n=20,m=5,A=Math.PI*2/n;
    const shade=t=>.72+.28*Math.min(1,t*2);
    // Shared smooth normals. The seams between turf rolls only change tone.
    const green=lin(turf);
    const vertex=(q,t)=>{
      const e=.02,p=S(q,t),u=S(q+e,t).map((v,i)=>v-p[i]),v=S(q,t>.9?t-e:t+e).map((v,i)=>(v-p[i])*(t>.9?-1:1));
      const c=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]],l=Math.hypot(...c)*(c[1]<0?-1:1);
      const k=shade(t)*(.95+.05*Math.sin(q*9+t*6));
      B.v(...p,...c.map(v=>v/l),0,0,...green.map(v=>v*k));
      return B.nv-1;
    };
    const quad=(...p)=>{
      const [i,j,k,l]=p.map(([q,t])=>vertex(q,t));
      B.tri(i,l,k);B.tri(i,k,j);
    };
    const patch=(q,Q,t,T)=>quad([q,t],[Q,t],[Q,T],[q,T]);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      if(!open||!(i>=open-2&&i<open+2&&j<4))patch(i*A,(i+1)*A,j/m,(j+1)/m);
    const top=[x,y+h+.02,z];
    for(let i=0;i<n;i+=2)face(top,S(i*A,1),S((i+1)*A,1),S((i+2)*A,1),[0,1,0],turf);
    if(!open)return S;
    // Steel tunnel. An ellipse cut in the slope, framed by turf.
    const c=open*A,k=24,o=j=>{const g=j*2*Math.PI/k;return [c+1.35*A*Math.cos(g),.4+.3*Math.sin(g)]};
    const rim=j=>{
      const g=j*2*Math.PI/k,u=Math.cos(g),v=Math.sin(g),s=Math.max(Math.abs(u),Math.abs(v));
      return [c+2*A*u/s,.4+.4*v/s];
    };
    const axis=[Math.cos(c),Math.sin(c)];
    for(let j=0;j<k;j++){
      const [q,t]=o(j),[Q,T]=o(j+1),[r,s]=rim(j),[R,U]=rim(j+1);
      quad([r,s],[R,U],[Q,T],[q,t]);
      // The bright lip stands a little proud of the grass.
      const p=S(q,t,.02),P=S(Q,T,.02),e=(w,d)=>[w[0]+axis[0]*d,w[1],w[2]+axis[1]*d];
      face(e(p,.05),e(P,.05),S(Q,T+.035*Math.sign(T-.4),0),S(q,t+.035*Math.sign(t-.4),0),[axis[0],.6,axis[1]],'#c9ccca',undefined,buf('metal',x,z));
      const deep=[e(p,-1.9),e(P,-1.9)].map(w=>[w[0],y+.42+(w[1]-y-.5)*.62,w[2]]);
      const mid=S(c,.4);
      face(e(p,.05),e(P,.05),deep[1],deep[0],[mid[0]-p[0],mid[1]-p[1],mid[2]-p[2]],'#aeb2b0',[1,1,.28,.28],buf('metal',x,z));
      if(j%2===0){const E=e(S(...o(j+2),.02),-1.9);E[1]=y+.42+(E[1]-y-.5)*.62;
        face([x+axis[0]*(.34*a-1.1),y+.55,z+axis[1]*(.34*b-1.1)],deep[0],deep[1],E,[axis[0],0,axis[1]],'#161b1c')}
    }
    return S;
  }
  const S=hill(mound,5);
  hill({x:720.6,z:746.1-.2,a:1.9,b:1.75,h:.95});
  // Ladders rest on both flanks. Rungs stick out past the rails.
  for(const s of [-1,1]){
    const q=Math.PI/2+s*1.18,f=S(q-.13,0),g=S(q-.1,.93),F=S(q+.13,0),G=S(q+.1,.93);
    for(const p of [f,g,F,G])p[1]+=.24;
    bar(f,g,.09,timber);bar(F,G,.09,timber);
    for(let i=1;i<8;i++){
      const t=i/8,l=f.map((v,k)=>v+(g[k]-v)*t),r=F.map((v,k)=>v+(G[k]-v)*t);
      l[1]+=.05;r[1]+=.05;
      bar(l.map((v,k)=>v-(r[k]-v)*.16),r.map((v,k)=>v+(v-l[k])*.16),.055,pale);
    }
  }
  // Slatted screen along the back of the top, with a low bench.
  const y=Y(mound.x,mound.z)+mound.h-.1,zz=mound.z-.86;
  for(const u of [-1.25,0,1.25]){box('plain',mound.x+u,y-.5,zz,.12,1.62+(u===0?.16:0),.12,dark)}
  for(const h of [.2,.94])box('plain',mound.x,y+h,zz,2.5,.08,.05,timber);
  for(let i=0;i<20;i++)if(i!==10)box('plain',mound.x-1.17+i*.123,y+.04,zz+.03,.075,.98,.025,i%4===1?'#b4643a':timber);
  W.solid(mound.x,mound.z,mound.a*1.72,mound.b*1.72);
  W.solid(720.6,745.9,3,2.6);

  // ---- sandpit. A blue-grey kerb round raked sand.
  {
    const {x,z,r}=sand,y=Y(x,z),n=32,ring=[.05,.3,.55,.8,1];
    const grain=lin('#dcc69d'),h=(a,t)=>y+.07+(t>.05&&t<1?.03*Math.sin(a*3+t*9)+.02*Math.cos(a*4-t*5):0);
    const P=(i,t)=>{const a=i*2*Math.PI/n;return [x+r*t*Math.cos(a),h(i%n*2*Math.PI/n,t),z+r*t*Math.sin(a)]};
    for(let i=0;i<n;i++){
      const tone=(i,t)=>.9+.06*Math.sin(i*.3927+t*8)+.04*Math.cos(i*.589-t*13);
      for(let j=0;j<4;j++)B.quad(P(i,ring[j]),P(i+1,ring[j]),P(i+1,ring[j+1]),P(i,ring[j+1]),[0,1,0],uv,grain,undefined,
        [tone(i,ring[j]),tone(i+1,ring[j]),tone(i+1,ring[j+1]),tone(i,ring[j+1])].map(v=>Math.min(1,v)));
      const e=(k,R,H)=>{const a=k*2*Math.PI/n;return [x+R*Math.cos(a),y+H,z+R*Math.sin(a)]},c=Math.cos((i+.5)*2*Math.PI/n),s=Math.sin((i+.5)*2*Math.PI/n);
      face(e(i,r,.24),e(i+1,r,.24),e(i+1,r+.3,.24),e(i,r+.3,.24),[0,1,0],i%6?'#aab9c6':'#9dacba');
      face(e(i,r,0),e(i+1,r,0),e(i+1,r,.24),e(i,r,.24),[-c,0,-s],'#8fa0b0');
      face(e(i,r+.3,-.1),e(i+1,r+.3,-.1),e(i+1,r+.3,.24),e(i,r+.3,.24),[c,0,s],'#93a3b2');
    }
    for(let i=0;i<n;i+=2)B.quad([x,y+.07,z],P(i+2,.05),P(i+1,.05),P(i,.05),[0,1,0],uv,grain,undefined,[.9,.9,.9,.9]);
    for(let i=0;i<16;i++){
      // Low walls round the kerb leave it impossible to clip through.
      const a=(i+.5)*Math.PI/8;
      W.solid(x+(r+.15)*Math.cos(a),z+(r+.15)*Math.sin(a),.34,(r+.3)*.4,-a);
    }
    // Balance beam with water notches on a crossed foot.
    box('plain',x-.6,y+.52,z-.9,2.1,.13,.15,pale,-.12);
    for(let i=0;i<3;i++)box('plain',x-.6,y+.08+i*.02,z-.9,1,.09,.13,i?pale:timber,i*1.05);
    box('plain',x-.6,y+.1,z-.9,.12,.44,.12,timber);
    // Sand table at the edge, toys left out in the sand.
    for(const s of [-1,1])for(const t of [-1,1])box('plain',x-2.5+s*.36,y+.05,z-1.35+t*.2,.06,.5,.06,pale);
    box('plain',x-2.5,y+.52,z-1.35,.86,.2,.52,'#c98f52');
    box('plain',x-2.5,y+.7,z-1.35,.76,.025,.42,'#d9c39b');
    const toy=(u,v,w,h,d,c,a)=>box('plain',x+u,y+.11,z+v,w,h,d,c,a);
    for(const [u,v,c] of [[-1.9,-1.6,'#8cc63f'],[-1.5,-1.55,'#2f86c9'],[1.5,1.2,'#f2d21b'],[1.9,1.5,'#63c132']]){
      toy(u,v,.24,.1,.15,c,u);toy(u+.05,v,.1,.19,.13,c,u);
      for(const s of [-1,1])toy(u+.07*s,v+.08,.07,.07,.03,'#23272a',u);
    }
    for(const [u,v,c] of [[1,.2,'#1fa69a'],[1.25,.35,'#f0b321'],[-.9,.5,'#7a4bb2'],[1.7,.1,'#2b62c4'],[2.1,.75,'#e8542b']]){
      cyl('plain',x+u,y+.1,z+v,.1,.06,c,7,.13);toy(u+.19,v+.04,.2,.025,.045,c,v*3);
    }
  }

  // ---- between the two: bouldering board, swing frame, barrel and logs
  {
    const x=741.9,z=748.2,y=Y(x,z);
    // The board leans away from the sandpit.
    const L=(u,t,d)=>[x-.62*t+d*.9,y+1.5*t+.05+d*.4,z-u];
    face(L(-.8,0,0),L(.8,0,0),L(.8,1,0),L(-.8,1,0),[1,.5,0],'#cbb691');
    face(L(-.8,0,-.05),L(.8,0,-.05),L(.8,1,-.05),L(-.8,1,-.05),[-1,-.5,0],'#9d8763');
    for(let i=0;i<15;i++){
      const p=L((i%4-1.5)*.38+.06*Math.sin(i*5),.12+.2*(i>>2),.03);
      box('plain',p[0],p[1]-.04,p[2],.07,.08,.11,['#4a3b31','#7a5a41','#5d4938'][i%3],0,0,-.39);
    }
    for(const s of [-1,1])for(const u of [0,1.05]){
      box('plain',x-.72-u,y-.05,z+s*.86,.13,2.7,.13,dark);
    }
    for(const s of [-1,1])box('plain',x-1.24,y+2.45,z+s*.86,1.25,.1,.1,timber);
    box('plain',x-.72,y+1.5,z,.1,.1,1.7,timber);box('plain',x-1.24,y+1.48,z,1.1,.07,1.66,timber);
    W.solid(x-.85,z,2,1.95);
  }
  {
    const x=735.2,z=748.3,y=Y(x,z);
    for(const s of [-1,1])for(const t of [-1,1])bar([x+t*.75,y-.05,z+s*1.75],[x,y+2.35,z+s*1.6],.12,timber);
    box('plain',x,y+2.3,z,.14,.14,3.7,dark);
    for(const u of [-.75,.75]){
      for(const s of [-1,1])box('metal',x,y+.5,z+u+s*.2,.018,1.8,.018,'#6b6f70');
      box('plain',x,y+.47,z+u,.2,.04,.46,'#2c5f94');
    }
    for(const s of [-1,1])W.solid(x,z+s*1.7,1.5,.2);
  }
  {
    // Slatted barrel, lying on two bearers.
    const x=739.4,z=751.5,y=Y(x,z),n=12;
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n;
      box('plain',x,y+.62+.5*Math.cos(a)-.02,z+.5*Math.sin(a),1.1,.045,.25,i%3?timber:'#b66a3b',0,a);
    }
    for(const s of [-1,1])box('plain',x+s*.35,y-.02,z,.12,.12,.9,dark);
    W.solid(x,z,1.15,1.05);
    for(const [u,v,r] of [[-2.9,.1,.2],[-2.5,.5,-.3],[-3.2,-.35,.5]])box('plain',x+u,y+.02,z+v,1.1,.14,.14,i2(u),r);
  }
  function i2(u){return u<-3?'#8a5a35':'#9b6a41'}
  {
    // Bench clad in small blue mosaic, by the south hedge.
    const x=744.4,z=752.75,y=Y(x,z);
    box('plain',x,y-.05,z,1.7,.47,.5,'#7fa3d6');box('plain',x,y+.42,z+.02,1.76,.05,.56,'#9dbbe4');
    box('plain',x,y+.47,z+.22,1.7,.5,.12,'#6d93cb');
    for(const s of [-1,1])box('plain',x+s*.82,y+.47,z,.1,.2,.46,'#7fa3d6');
    W.solid(x,z,1.76,.56);
  }
  // Hedges hide the cars on the west and the slope to the south.
  for(const [x,z,w,d] of [[718,748.6,.7,6.6],[736.6,753,12.4,.6],[750.3,753,9,.6]]){
    box('hedge',x,Y(x,z)-.05,z,w,.92,d,[.72,.86,.55]);W.solid(x,z,w,d);
  }
}
