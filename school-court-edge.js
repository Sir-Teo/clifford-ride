import {fenceBand,fenceCoil} from './school-east-hedge.js';
// At 08:40 in the graduation film the lookout is on the south side of the
// iron gate. Keep the west door and its sill just off the tiled path.
function lookout({box,solid,ground,buf,lin}){
  const x=401.81,z=-336.94,y=ground(x,z);
  const cream='#ede9d6',rim='#aaa993',shade='#555d55';
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  box('plain',x,y-.11,z,2.32,.265,3.2,'#757569');
  // The slab and roof close the shell. Fade the upper wall into the
  // shadow below the projecting fascia, strongest under the west hood.
  const wall=buf('plain',x,z),paint=lin(cream);
  for(const [u,v] of [[-1,0],[0,-1],[1,0],[0,1]]){
    const p=(s,h)=>[x+1.05*(u+v*s),y+h,z+1.525*(v-u*s)];
    const top=u<0?.54:.7,w=(u?3.05:2.1)/3,h=2.26/3;
    wall.quad(p(-1,.155),p(1,.155),p(1,2.415),p(-1,2.415),[u,0,v],
      [[0,0],[w,0],[w,h],[0,h]],paint,undefined,[1,1,top,top]);
  }
  box('metal',x,y+2.415,z,2.4,.09,3.37,shade);
  box('plain',x,y+2.505,z,2.58,.137,3.55,'#e7e4d9');
  solid(x,z,2.32,3.2);
  // 08:39.48–08:40.15. Two dark squares over paired bands.
  // Leave the cream wall visible between the panes and below them.
  for(const west of [false,true])for(const side of [-1,1]){
    const face=(m,h,H,c)=>{
      const p=(u,v)=>west?[400.748,y+v,z+.48+u]:[x-u,y+v,z-1.537];
      const l=side<0?-.851:.049,r=side<0?-.049:.851;
      buf(m,x,z).quad(p(l,h),p(r,h),p(r,H),p(l,H),
        west?[-1,0,0]:[0,0,-1],uv,lin(c),undefined,m==='metal'?[1,1,.71,.71]:undefined);
    };
    face('foyer',1.091,2.001,west?'#4e6463':'#566968');
    for(const h of [.314,.662])face('metal',h,h+.197,'#e2e0d2');
  }
  // Leave the end of the sill clear of the door jamb.
  box('plain',400.71,y+1.034,z+.48,.189,.061,1.84,rim);
  box('plain',x,y+1.034,z-1.575,1.837,.061,.167,rim);
  const door=z-.91,metal=buf('metal',x,z);
  const panel=(m,u,h,H,w,c)=>{
    const p=(v,t)=>[u,y+t,door+v];
    buf(m,x,z).quad(p(-w,h),p(w,h),p(w,H),p(-w,H),[-1,0,0],uv,lin(c));
  };
  panel('metal',400.743,.155,2.08,.457,rim);
  panel('metal',400.733,.155,2.025,.407,cream);
  panel('foyer',400.723,1.105,1.962,.348,'#485959');
  box('metal',400.699,y+.956,z-.585,.073,.046,.16,shade);
  // The curved shade beside the flat roof is clear at 08:39.73.
  // Its projection over this door and the rolled front edge are estimates.
  const hood=(t,u=399.76,d=0)=>[u,y+2.4-.245*t*t-d,door+.735*t];
  for(let i=-3;i<3;i++){
    const a=i/3,b=(i+1)/3,s=(a+b)/3,n=Math.hypot(1,s);
    metal.quad(hood(a,400.76),hood(a),hood(b),hood(b,400.76),[0,1/n,s/n],uv,lin('#a5a7a0'));
    metal.quad(hood(a),hood(a,399.76,.046),hood(b,399.76,.046),hood(b),[-1,0,0],uv,lin(cream));
  }
}

export function courtEdge(W){
  lookout(W);
  const {box,solid,ground,lin}=W,x=405,iron='#273432',stone='#edeadb';
  const posts=[-388,-382.3,-376.6,-370.9,-365.2,-359.5,-353.8,-348,-342,-337,-332,-328,-325.6];
  const uv=[[0,0],[1,0],[1,1],[0,1]],dark=lin(iron),foot=lin('#b8b7a6');
  for(const [i,a] of posts.entries()){
    const y=ground(x,a),pier=a===-348||a===-342,w=pier?.592:.395;
    // The long perimeter fence includes its own first post on the south return.
    if(i<posts.length-1||W.compact)box('plain',x,y-.15,a,w,pier?2.75:2.48,w,stone);
    if(pier)box('plain',x,y+2.6,a,.747,.157,.747,stone);
    const b=posts[i+1];
    if(b===undefined)break;
    const gate=a===-348,B=W.buf('metal',x,(a+b)/2),slope=(ground(x,b)-y)/(b-a);
    const bar=(l,r,h,H,c=dark,u=x)=>{
      const p=y+slope*(l-a),q=y+slope*(r-a);
      B.quad([u,p+h,l],[u,q+h,r],[u,q+H,r],[u,p+H,l],[-1,0,0],uv,c);
    };
    if(!gate)bar(a,b,-.15,.49,foot);
    const n=Math.round((b-a)/(gate?.18:.298));
    // The outermost gate bars fall entirely inside the wide piers.
    const inset=gate?2:1;
    for(let j=inset;j<=n-inset;j++){
      const v=a+j*(b-a)/n;
      // The two centre bars are the wider meeting edges of the leaves.
      // Carry the same grade through them as through the horizontal rails.
      if(gate&&Math.abs(v+345)<.12){
        const u=-345+Math.sign(v+345)*.066;
        bar(u-.048,u+.048,.095,2.405);
      }else if(b===-348&&j===n-5){
        // Pale disc beside the north pier at 08:39.73. No legible marking.
        bar(v-.026,v+.026,.47,2.82);
        const h=y+slope*(v-a)+2.82,tint=lin('#d4d7ca');
        const p=k=>[x-.018,h+.34*Math.sin(k*Math.PI/8),v+.34*Math.cos(k*Math.PI/8)];
        const light=k=>.72-.21*Math.cos(k*Math.PI/8)+.09*Math.sin(k*Math.PI/8);
        for(let k=1;k<15;k+=2)
          B.quad(p(0),p(k),p(k+1),p(k+2),[-1,0,0],uv,tint,undefined,[light(0),light(k),light(k+1),light(k+2)]);
      }else bar(v-.022,v+.022,gate?.105:.47,gate?2.39:2.16);
    }
    for(const h of gate?[.11,.88,2.1,2.28]:[.47,1.69,2.02])
      bar(a,b,h,h+.063,dark,x-.009);
    if(!gate){
      const at=v=>y+slope*(v-a);
      fenceBand(W,x-.011,a+w/2,b-w/2,at,1.755,2.02,(b-a-w)/.298);
      fenceCoil(W,x,a,b,v=>at(v)+2.7);
      if(!pier)box('metal',x,y+2.4,a,.04,.5,.04,'#b9bcb8');
    }
  }
  solid(x,-356.8,.4,62.79);
}
