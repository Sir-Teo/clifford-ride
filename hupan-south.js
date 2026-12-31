export function southApronPlan(data){
  if(!data.hupan)return data;
  // One diagonal parking space intruded into the twin tracks at 环湖南路.
  const mouth=([x,z])=>x===1616&&z===8604;
  const items=data.items?.filter(t=>t[2]!==4||!mouth(t)),bays=data.bays?.filter(t=>!mouth(t));
  return {...data,items,bays};
}

// Southern return of the last east house, seen from 环湖南路 in May 2017.
// Keep the two pale tracks flush with the shared lane. See docs/hupan.md.
const uv=[[0,0],[0,1],[1,1],[1,0]];
const iron='#363838',trim='#f7f5eb';
export function hupanSouth(W){
  const {D,roads,ground,buf,lin,solid,box}=W;
  const house=D.hupan?.sites.find(s=>s.front<0&&s.index===31);
  if(!house||roads[10]?.p[0].join()!=='164.6,870.1')return [];
  const apron=buf('white',164.6,863);
  const grass=W.mats?.academyTurf?buf('academyTurf',164.6,863):apron;
  function strip(x,X,z,Z,lift,color){
    const v=(a,b)=>[a,ground(a,b)+.13+lift,b];
    const p=[v(x,z),v(x,Z),v(X,Z),v(X,z)];
    if(!color&&grass!==apron)grass.quad(...p,[0,1,0],p.map(([a,,b])=>[a*.68,b*.68]),[.167,.38,.16]);
    else apron.quad(...p,[0,1,0],uv,lin(color||'#728747'));
  }
  // The nine metres before the circular paving include half the main road.
  for(let i=0;i<8;i++){
    const z=861.11+.55*i;
    for(const x of [161.86,163.68,165.5]){
      strip(x,x+1.82,z,z+.55,.018);
    }
  }
  // One run in the garden splits into two at the pavement. Both branches
  // stay inside the lawn and share the old walkable surface underneath.
  const fork=862.01,step=3.5/12;
  for(let i=0;i<3;i++){
    const z=861.11+.30*i;
    strip(164.26,164.92,z+.014,z+.286,.035,'#c8c8b9');
  }
  const slab=(x,z)=>[x,ground(x,z)+.165,z];
  for(const side of [-1,1])for(let i=0;i<12;i++){
    const p=(t,u)=>slab(164.59+side*(.19+.15*t)+u,fork+t*step);
    const a=i+.046,b=i+.954;
    // Narrow the inner edges of the first pair where the fork meets.
    const l=i||side<0?-.32:-.185,r=i||side>0?.32:.185;
    apron.quad(p(a,l),p(b,-.32),p(b,.32),p(a,r),[0,1,0],uv,
      lin(i%3?'#c8c8b9':'#b5b1a3'));
  }
  // Small slotted grate beside the eastern row.
  strip(166.68,167.13,864.22,864.54,.029,'#383933');
  for(let j=0;j<8;j++){
    const x=166.71+j*.054;
    strip(x,x+.016,864.24,864.52,.035,'#767366');
  }
  for(const x of [161.27,167.94]){
    const z=x<164?864.18:861.68,y=ground(x,z);
    solid(x,z,.36,.36);
    // The dark ribs support a hoop above the widest part of the glass.
    // Share the outline between adjacent bands without internal caps.
    const frame=buf('metal',x,z),glass=buf('white',x,z);
    let h=-.05,r=.235;
    function band(H,R,c=iron,n=8){
      const batch=c===iron?frame:glass,color=lin(c);
      const a=2*Math.PI/n,s=(r-R)/(H-h),length=Math.hypot(1,s);
      const p=(i,h,r)=>[x+Math.cos(i*a)*r,y+h,z+Math.sin(i*a)*r];
      for(let i=0;i<n;i+=R?1:2){
        const t=(i+(R ? .5 : 1))*a;
        const normal=[Math.cos(t)/length,s/length,Math.sin(t)/length];
        batch.quad(p(i,h,r),p(i,H,R),R?p(i+1,H,R):p(i+2,h,r),p(i+1,h,r),normal,uv,color);
      }
      h=H;r=R;
    }
    band(.17,.235,'#b0997b');
    band(.21,.196);
    band(.32,.158);
    band(.89,.145);
    band(.96,.062);
    band(2.82,.05);
    band(2.91,.135);
    band(2.99,.217,trim,12);
    band(3.13,.264,trim,12);
    band(3.235,.255,trim,12);
    band(3.26,.255,iron,12);
    band(3.355,.178,trim,12);
    band(3.41,0,trim,12);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,u=Math.cos(a),v=Math.sin(a);
      const p=(h,r,w)=>[x+u*r-v*w,y+h,z+v*r+u*w];
      for(const [h,r,H,R] of [[2.89,.136,2.99,.23],[2.99,.23,3.13,.275],[3.13,.275,3.26,.263]]){
        frame.quad(p(h,r,-.018),p(H,R,-.018),p(H,R,.018),p(h,r,.018),[u,0,v],uv,lin(iron));
      }
    }
  }
  // Hydrant on the east bank behind the kerb.
  const x=169.28,z=863.75,y=ground(x,z),red='#ad3327';
  solid(x,z,.36,.36);
  // The red crown rounds over the broad collar in the two road views.
  // Join it directly to the barrel, closing the former 2 cm daylight gap.
  const body=buf('metal',x,z),paint=lin(red);
  let prev;
  for(const [h,r,ny] of [[-.05,.123,0],[.15,.159,-.25],[.21,.159,.25],
    [.23,.123,0],[.626,.123,0],[.69,.148,0],[.826,.148,0],
    [.846,.173,-.22],[.896,.173,.31],[.98,.105,.79]]){
    const row=body.nv,n=Math.sqrt(1-ny*ny);
    for(let i=0;i<8;i++){
      const c=Math.cos(i*Math.PI/4),s=Math.sin(i*Math.PI/4);
      body.v(x+r*c,y+h,z+r*s,c*n,ny,s*n,0,0,...paint);
      if(prev!==undefined){
        const j=(i+1)%8;
        body.tri(prev+i,row+i,row+j,prev+i,row+j,prev+j);
      }
    }
    prev=row;
  }
  const top=body.v(x,y+1.02,z,0,1,0,0,0,...paint);
  for(let i=0;i<8;i++)body.tri(prev+i,top,prev+(i+1)%8);
  box('metal',x,y+.61,z,.46,.145,.145,red);
  for(const u of [-1,1])box('metal',x+.218*u,y+.59,z,.04,.19,.19,'#682f26');
  for(const [x,z,w] of [[154.6,858.4,9.5],[179.6,859.55,16.8]]){
    box('hedge',x,ground(x,z)-.15,z,w,1.02,1.03,'#658541');
    solid(x,z,w,1.03);
  }
  returnWall(W,house);
  return [[155.3,860.4,1.23],[170,859.95,1.07],[177,861.2,1.31],[187,861,1.12]].map(([x,z,s])=>({x,z,s,k:0}));
}

function returnWall({ground,box,solid,buf,lin},s){
  const [x,z]=s.p[2],y=ground(x,z),width=s.p[1][0]-x,c=x+width/2;
  solid(c,z+.15,width,.3);
  box('plain',c,y-.37,z+.06,width,9.76,.21,'#dbccb7');
  const rail=buf('metal',c,z),color=lin(iron);
  for(const h of [0,3.2,6.4]){
    const base=y+h;
    for(const u of [-9,-3,3,9]){
      const m=c+u;
      box('metal',m,base+.52,z+.18,4.34,2.31,.105,'#424747');
      for(const a of [-2.03,-.66,.66,2.03])box('white',m+a,base+.5,z+.25,.082,2.36,.09,trim);
      box('white',m,base+2.12,z+.25,4.3,.07,.09,trim);
      if(!h){
        for(let i=0;i<8;i++)box('metal',m,base+.56+.21*i,z+.32,4.35,.048,.058,iron);
      }
    }
    if(!h)continue;
    // Short returns at either end of the shallow bow, and a fine iron rail.
    let prev=0;
    for(let i=0;i<12;i++){
      const a=c-12+i*2,d=.6+.9*Math.sin(Math.PI*(i+.5)/12),Z=z+d;
      box('white',a+1,base-.24,z+d/2,2,.24,d,trim);
      box('metal',a+1,base+.94,Z-.06,2,.053,.06,iron);
      if(i)box('metal',a,base+.94,(prev+Z)/2-.06,.05,.053,Math.abs(Z-prev),iron);
      prev=Z;
      for(let j=0;j<10;j++){
        const X=a+.2*j,B=base+.95;
        rail.quad([X,base,Z-.06],[X+.031,base,Z-.06],[X+.031,B,Z-.06],[X,B,Z-.06],[0,0,1],uv,color);
      }
    }
  }
  for(const off of [-12,12])solid(c+off,z+.5,.22,1);
  for(const off of [-12,-6,0,6,12])box('plain',c+off,y-.12,z+.47,.27,3.11,.33,trim);
  for(const off of [-6,0,6])solid(c+off,z+.47,.27,.33);
}
