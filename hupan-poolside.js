// Immediately south of 716. The crowns and the two shades share the
// same bounds so palms cannot grow through the exposed rafters.
export const shadeBounds=s=>s.front>0?null:s.index===6?[210.4,451.3,216.7,458.85]:
  s.index===7?[201.3,468.45,207.4,472.76]:null;

const uv=[[0,0],[0,1],[1,1],[1,0]];
export function poolside({buf,lin,walls},s){
  const shade=shadeBounds(s);
  if(!shade)return;
  const [l,n,r,d]=shade,h=s.base+s.deck,top=h+2.6,open=s.index===6;
  const b=buf('plain',s.outer,s.z),frame=lin(open?'#54372c':'#2c353e');
  function plate(x,z,X,Z,y,c){
    b.quad([x,y,z],[x,y,Z],[X,y,Z],[X,y,z],[0,1,0],uv,c);
  }
  function skirt(x,z,X,Z,y,Y){
    const p=[[x,z],[x,Z],[X,Z],[X,z]];
    for(let i=0;i<4;i++){
      const [u,v]=p[i],[a,t]=p[(i+1)%4];
      b.quad([u,y,v],[a,y,t],[a,Y,t],[u,Y,v],
        [Math.sign(v-t),0,Math.sign(a-u)],uv,frame);
    }
  }
  for(const x of [l+.19,r-.19])for(const z of [n+.19,d-.19]){
    skirt(x-.075,z-.075,x+.075,z+.075,h,top);
    walls.push([x-.075,z,x+.075,z]);
  }
  if(open){
    plate(202.45,n+.12,r,d-.12,h+.022,lin('#bab8ae'));
    for(const z of [n+.19,d-.19]){
      skirt(l,z-.1,r,z+.1,top-.2,top);
      plate(l,z-.1,r,z+.1,top,frame);
    }
    // Rafter ends are narrow, leave only the top and long faces.
    for(let i=0;i<13;i++){
      const x=l+.1+(r-l-.2)*i/12;
      plate(x-.08,n,x+.08,d,top+.13,frame);
      for(const k of [-1,1]){
        const a=x+.08*k,u=k<0?n:d,v=k<0?d:n;
        b.quad([a,top,u],[a,top,v],[a,top+.13,v],[a,top+.13,u],[k,0,0],uv,frame);
      }
    }
  }else{
    skirt(l,n,r,d,top-.15,top);
    plate(l,n,r,d,top,frame);
    const mid=(n+d)/2,panel=lin('#9ea8b3');
    for(const z of [n,mid])plate(l+.14,z+.1,r-.14,z+(d-n)/2-.1,top+.03,panel);
    // Pale treads visible through the water. Paint on the water plane
    // rather than adding another set of collision surfaces.
    const [a,c]=s.pool.bounds;
    for(let i=0;i<7;i++){
      const x=a+.37+.4*i;
      plate(x,c+2.28,x+.12,c+3.94,h+.061,lin(i<3?'#9ccce5':'#619cd0'));
    }
    // 03:18 in BV1bR4y1w7YC. The pale rail returns to the coping,
    // then slopes into the water along the south side of the treads.
    const rail=lin('#e6eced'),z=c+3.99;
    const p=(x,y,k)=>[a+x,h+y+.021*k,z+.025*k];
    const leg=(x,y,X,Y)=>{
      const m=(y-Y)/(X-x),q=Math.hypot(m,1,.84);
      b.quad(p(x,y,-1),p(x,y,1),p(X,Y,1),p(X,Y,-1),[m/q,1/q,-.84/q],uv,rail);
    };
    leg(.05,.033,.2,.76);
    leg(.2,.76,.43,.76);
    leg(.43,.76,2.87,.033);
  }
}
