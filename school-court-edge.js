// At 08:40 in the graduation film the lookout is on the south side of the
// iron gate. Keep the west door and its sill just off the tiled path.
function lookout({box,solid,ground,buf,lin}){
  const x=401.81,z=-336.94,y=ground(x,z);
  const cream='#ede9d6',rim='#aaa993',shade='#555d55';
  box('plain',x,y-.11,z,2.32,.265,3.2,'#a7a594');
  box('plain',x,y+.155,z,2.1,2.26,3.05,cream);
  box('metal',x,y+2.415,z,2.4,.09,3.37,shade);
  box('plain',x,y+2.505,z,2.58,.137,3.55,'#e7e4d9');
  solid(x,z,2.32,3.2);
  // 08:39.48–08:40.15. Two dark squares over paired bands.
  // Leave the cream wall visible between the panes and below them.
  for(const west of [false,true])for(const side of [-1,1]){
    const face=(m,h,H,c)=>{
      const p=(u,v)=>west?[400.748,y+v,z+.48+u*side]:[x+u*side,y+v,z-1.537];
      buf(m,x,z).quad(p(.049,h),p(.851,h),p(.851,H),p(.049,H),
        west?[-1,0,0]:[0,0,-1],[[0,0],[1,0],[1,1],[0,1]],lin(c),undefined,m==='metal'?[1,1,.71,.71]:undefined);
    };
    face('foyer',1.091,2.001,west?'#4e6463':'#566968');
    for(const h of [.314,.662])face('metal',h,h+.197,'#e2e0d2');
  }
  box('plain',400.71,y+1.034,z+.48,.189,.061,1.88,rim);
  box('plain',x,y+1.034,z-1.575,1.837,.061,.167,rim);
  box('metal',400.74,y+.155,z-.91,.066,1.925,.913,rim);
  box('plain',400.704,y+.155,z-.91,.036,1.87,.814,cream);
  box('foyer',400.68,y+1.105,z-.91,.022,.857,.696,'#485959');
  box('metal',400.652,y+.956,z-.585,.073,.046,.16,shade);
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
      bar(v-.022,v+.022,gate?.105:.47,gate?2.39:2.16);
    }
    for(const h of gate?[.11,.88,2.1,2.28]:[.47,1.69,2.02])
      bar(a,b,h,h+.063,dark,x-.009);
    if(gate)for(const side of [-1,1])
      box('metal',x,y+.095,-345+side*.066,.115,2.31,.096,iron);
  }
  solid(x,-356.8,.4,62.79);
}
