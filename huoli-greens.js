// The close pool photographs show clipped, stepped banks with upright
// silver fans above them. Keep a ragged shoulder on the darker lower tier.
const tau=2*Math.PI;
const uv=[[0,0],[1,0],[1,1],[0,1]];
const tint=(c,t)=>c.map(v=>v*t);
export function shoots({buf},x,y,z,size,seed,count=10,bloom=false,shade=[.64,.75,.52]){
  const b=buf('dquFoliage',x,z);
  for(let j=0;j<count;j++){
    const a=j*2.4+seed,c=Math.cos(a),s=Math.sin(a),r=size*(.33+.08*Math.sin(78*a));
    const cell=bloom&&j%3?0:4+(seed+j)%4;
    const u=.25*(cell%4)+.004,v=cell<4?.508:.008;
    const p=(k,h)=>[x+c*r*(1.52*h+.35)-s*r*k,y+size*(h-.26),z+s*r*(1.52*h+.35)+c*r*k];
    b.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),[.82*c,.572,.82*s],
      [[u,v],[u+.24,v],[u+.24,v+.483],[u,v+.483]],bloom?[.95,.36,.25]:shade);
  }
}

// The base can be a sloping verge or raised soil behind the pool edge.
// Short overlapping sections keep seams hidden on bends and slopes.
export function border(e,points,width,H,tone=[.71,.87,.52],grade=e.ground){
  const {box}=e;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],L=Math.hypot(X-x,Z-z);
    const n=Math.ceil(L/1.62),a=Math.atan2(z-Z,X-x);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,u=x+t*(X-x),v=z+t*(Z-z);
      const h=grade(u,v)+H+.059*Math.cos(7*u+v),k=.91+.099*Math.sin(5*v+11*u);
      const low=Math.min(e.ground(u,v)-.33,h-.18);
      box('hedge',u,low,v,L/n+.056,h-low,width,tint(tone,k),a);
      box('hedge',u,h-.12,v,L/n+.021,.213,width*.84,tint(tone,k*1.28),a);
      for(const q of [-.36,.08,.4]){
        const w=q*L/n,d=.314*Math.cos(u+q*19)*width;
        shoots(e,u+w*Math.cos(a)+d*Math.sin(a),h+.067,v-w*Math.sin(a)+d*Math.cos(a),
          .313+.06*Math.cos(13*u-v),i+j,5);
      }
    }
  }
}

// Bluish, pleated fans visible above the small trees in the elephant photo.
// Each leaf is an actual radial fan. The lower ring nods over the skirt.
export function fanPalm({buf,lin,cyl},x,y,z,h,seed){
  cyl('plain',x,y-.18,z,.212,h+.21,'#746450',9,.167);
  const leaves=buf('white',x,z),stems=buf('metal',x,z);
  for(let i=0;i<10;i++)
    cyl('plain',x,y+h-i*.156-.154,z,.179+i*.002,.157,i%3?'#7c6b53':'#79664b',9,.193+i*.002);
  const colours=['#677f6c','#5c7466','#8f9e81','#849b8e','#758877'].map(c=>lin(c));
  for(let j=0;j<22;j++){
    const a=2.39996*j+seed,c=Math.cos(a),s=Math.sin(a),m=j/22+.148*Math.sin(a*37);
    const reach=(1.07+.16*Math.sin(j*4))*(1-.42*m);
    const d=Math.cos(m*1.68-.42),v=Math.sin(m*1.68-.42);
    const P=(r,w,l)=>[x+c*r-s*w,y+h+l,z+s*r+c*w];
    const start=P(reach*d,0,v*reach),colour=colours[(seed+j)%5];
    stems.quad(P(0,-.044,-.21),P(0,.044,-.21),P(reach*d,.031,v*reach),
      P(reach*d,-.031,v*reach),[-c*v,d,-s*v],uv,lin('#766a50'));
    function point(t,r){
      const f=1.19*t,curve=Math.cos(f)*r;
      const fold=(Math.round(8*t)&1)?.065:0;
      return P(reach*d+curve*(d+.21),r*Math.sin(f),
        reach*v+curve*(v+.501)-r*r*.216+fold);
    }
    for(let k=-8;k<8;k++){
      const t=k/8,T=t+.125,r=1.08+.149*Math.cos(a*12+k*3.24),fold=k%2?.24:-.24;
      const u=point(t,.588),w=point(T,.588);
      const normal=[-c*v-fold*s,d,-s*v+fold*c].map(q=>q/Math.hypot(1,fold)),colour1=tint(colour,(1+fold)*(1.18+.48*m));
      const n=leaves.nv;
      for(const p of [start,u,w,point(t+.038,r),point(T-.038,r)])
        leaves.v(...p,...normal,0,0,...colour1);
      leaves.tri(n,n+2,n+1,n+1,n+2,n+3,n+3,n+2,n+4);
    }
  }
}
