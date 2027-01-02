// Lower front of 祈福缤纷世界 along 鸿福路. The December 2022 street views
// show two floors, 10 to 12 m, with the towers starting right above the
// cornice. The common deck stays where it is further back. Parts of the
// front are written for the old height and set down here on their way into
// the batches. Docs: docs/street-view-hongfu.md.
export const drop=5.2;
const seat=31;
// Everything south of this line belongs to the low front.
const line=x=>x<312?-647.2:-643;
export const onTerrace=(x,z)=>z>line(x)+1e-4&&z<-610&&x>250&&x<580;
export const setDown=(y,top)=>y<=seat?y:y<top?seat+(y-seat)*(1-drop/(top-seat)):y-drop;

// A wall quad that crosses the line is cut there.
function halves(q,uv,shade){
  const side=p=>p[2]>line(p[0])+1e-4,s=q.map(side);
  if(s.every(v=>v===s[0]))return [[q,uv,shade,s[0]]];
  const turn=s[0]!==s[1]&&s[3]!==s[2]?0:s[0]!==s[3]&&s[1]!==s[2]?1:-1;
  if(turn<0)return [[q,uv,shade,q.reduce((t,p)=>t+p[2]-line(p[0]),0)>0]];
  const mix=(a,b,t)=>typeof a==='number'?a+(b-a)*t:a.map((v,i)=>v+(b[i]-v)*t);
  const pairs=turn?[[0,3],[1,2]]:[[0,1],[3,2]];
  const cut=pairs.map(([i,j])=>{const a=q[i],b=q[j],l=line((a[0]+b[0])/2);return [i,j,(l-a[2])/(b[2]-a[2])]});
  const part=head=>{
    const P=[...q],U=uv&&[...uv],S=Array.isArray(shade)?[...shade]:shade;
    for(const [i,j,t] of cut){
      const k=head?j:i;
      P[k]=mix(q[i],q[j],t);if(U)U[k]=mix(uv[i],uv[j],t);if(Array.isArray(S))S[k]=mix(shade[i],shade[j],t);
    }
    return [P,U,S,head?s[0]:s[pairs[0][1]]];
  };
  return [part(true),part(false)];
}

export function terraced(env,top){
  const at=(x,y,z)=>onTerrace(x,z)?setDown(y,top):y;
  const wrap=B=>({
    get nv(){return B.nv},
    tri:(...a)=>B.tri(...a),
    v:(x,y,z,...a)=>B.v(x,at(x,y,z),z,...a),
    quad(a,b,c,d,n,uv,col,seed,shade){
      if(a[1]<=seat&&b[1]<=seat&&c[1]<=seat&&d[1]<=seat)return B.quad(a,b,c,d,n,uv,col,seed,shade);
      for(const [q,u,s,low] of halves([a,b,c,d],uv,shade))
        B.quad(...(low?q.map(([x,y,z])=>[x,setDown(y,top),z]):q),n,u,col,seed,s);
    }
  });
  const point=p=>{
    const [x,y,z]=Array.isArray(p)?p:p.toArray(),q=[x,at(x,y,z),z];
    return Array.isArray(p)?q:new p.constructor(...q);
  };
  return {...env,
    buf:(...a)=>wrap(env.buf(...a)),
    box:env.box&&((m,x,y,z,w,h,...a)=>{
      if(y+h<=seat)return env.box(m,x,y,z,w,h,...a);
      const Y=at(x,y,z);
      env.box(m,x,Y,z,w,at(x,y+h,z)-Y,...a);
    }),
    cyl:env.cyl&&((m,x,y,z,r,h,...a)=>{
      if(y+h<=seat)return env.cyl(m,x,y,z,r,h,...a);
      const Y=at(x,y,z);
      env.cyl(m,x,Y,z,r,at(x,y+h,z)-Y,...a);
    }),
    beam:env.beam&&((m,a,b,...o)=>env.beam(m,point(a),point(b),...o)),
    blob:env.blob&&((x,y,z,...a)=>env.blob(x,at(x,y,z),z,...a)),
    // Large panels shrink with their wall, lettering keeps its size.
    sign:env.sign&&((text,x,y,z,a,w,h,o)=>{
      const low=onTerrace(x,z),k=low&&h>1.3?Math.min(1,1.1*(setDown(y+h/2,top)-setDown(y-h/2,top))/h):1;
      return env.sign(text,x,at(x,y,z),z,a,w*k,h*k,o);
    }),
    plants:env.plants&&{push:(...a)=>env.plants.push(...a.map(([x,z,y,...o])=>[x,z,at(x,y,z),...o]))}
  };
}

// The part of the roof outline that stays at the height of the common deck.
export function deckPart(ring){
  const out=[],add=p=>out.push(p);
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],s=onTerrace(...a),t=onTerrace(...b);
    if(!s)add(a);
    if(s===t)continue;
    const l=line(a[0]>400?600:0),f=(l-a[1])/(b[1]-a[1]),p=[a[0]+(b[0]-a[0])*f,l];
    // Step in the line, between the two tower groups.
    if(!s){add(p);if(p[0]<312)out.push([312,line(0)],[312,line(600)])}
    else{if(p[0]<312)out.push([312,line(600)],[312,line(0)]);add(p)}
  }
  return out;
}

// Flat roof behind the low cornice, the wall up to the common deck and the
// row of small palms that shows over the red brick.
const rim=[[261.2,-647.2],[261.4,-628.7],[268.3,-622],[312,-622.43],[563.8,-624.9],[571.3,-632.6]];
export function terraceRoof({buf,lin},top){
  const y=top-drop-1,tint=lin('#a29b8e'),wall=lin('#cfcabf');
  const edge=x=>{for(let i=2;i<rim.length;i++){const [a,b]=rim[i-1],[c,d]=rim[i];if(x<=c)return b+(d-b)*(x-a)/(c-a)}return rim.at(-1)[1]};
  const stops=[261.4,268.3];
  for(let x=312;x<563;x+=42)stops.push(x);
  stops.push(563.8,571.3);
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],b=stops[i],l=line((a+b)/2),L=(b-a)/3;
    buf('plain',a,l).quad([a,y,edge(a)],[b,y,edge(b)],[b,y,l],[a,y,l],[0,1,0],[[0,0],[L,0],[L,7],[0,7]],tint);
    buf('plain',a,l).quad([a,y,l],[b,y,l],[b,top,l],[a,top,l],[0,0,1],[[0,0],[L,0],[L,2],[0,2]],wall);
  }
  const s=line(0),t=line(600);
  buf('plain',312,s).quad([312,y,s],[312,y,t],[312,top,t],[312,top,s],[-1,0,0],[[0,0],[1.4,0],[1.4,2],[0,2]],wall);
  return [280.6,282.4,285.3,287.1,290.2,292.9,295.2,298.4].map((x,i)=>
    ({k:1,x,z:-624.3-.5*(i%3),s:.36+.05*((i*5)%3),deckY:y+.1,azimuth:x*2.1,c:[.72,.85,.6]}));
}
