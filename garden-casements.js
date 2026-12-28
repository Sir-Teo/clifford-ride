// Local x runs along a window and d is measured outwards from its wall.
// Use the same mullion and sill positions as the closed lights. The room
// panel stays behind the opening, so a lit room still shows through it.
const uv=[[0,0],[1,0],[1,1],[0,1]];
const crop=[[.04,.046],[.96,.046],[.96,.94],[.04,.94]];

export function gardenCasement({point,normal,buf,lin,x,z,l,q,split,sill,head,inset,seed,vent}){
  const metal=buf('metal',x,z),dark=lin('#273636'),rim=lin('#46504f');
  const w=(q-l)/split-(vent?.08:.072),h=head-sill-(vent?.094:.386);
  // A side-hung leaf pivots on the first or last interior mullion. The
  // service light has a continuous top hinge under its short lintel.
  const side=seed%2?1:-1,base=vent?l+.04:side===1?q-w-.041:l+w+.041;
  const angle=vent?.42:.43+.11*(seed%5),c=Math.cos(angle),s=Math.sin(angle);
  const pivot=vent?head-.047:sill+.049,depth=inset+.049;
  const p=(u,v,d=0)=>vent?point(base+u,pivot+(v-h)*c+d*s,depth+(h-v)*s+d*c):
    point(base+side*(u*c-d*s),pivot+v,depth+u*s+d*c);
  const n=(i,j,k)=>vent?normal(i,j*c+k*s,-j*s+k*c):normal(side*(i*c-k*s),j,i*s+k*c);
  const out=n(0,0,1),bead=vent?.032:.042;
  const rect=(a,b,y,Y,d)=>[p(a,y,d),p(b,y,d),p(b,Y,d),p(a,Y,d)];
  const face=(a,b,y,Y,d,tone)=>metal.quad(...rect(a,b,y,Y,d),out,uv,tone);
  const corners=rect(0,w,0,h,.019),back=rect(0,w,0,h,-.019);
  const inner=rect(bead,w-bead,bead,h-bead,.019),glass=rect(bead,w-bead,bead,h-bead,.004);
  const edges=[n(0,-1,0),n(1,0,0),n(0,1,0),n(-1,0,0)];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    metal.quad(corners[i],corners[j],inner[j],inner[i],out,uv,dark);
    metal.quad(corners[i],back[i],back[j],corners[j],edges[i],uv,rim);
    metal.quad(inner[i],inner[j],glass[j],glass[i],edges[(i+2)%4],uv,rim);
  }
  // Inset pane and narrow aluminium glazing beads. The green glass shares
  // the entrance canopy sheet and its soft diagonal sky reflection.
  buf('foyer',x,z).quad(...glass,out,crop,[.56,.85,.81],undefined,[.86,.67,.81,1]);
  if(vent){
    face(w/2-.054,w/2+.054,.009,.025,.021,lin('#9d9f94'));
    return;
  }
  // Hinges sit against the fixed post and the stay links the opening
  // edge back to the sill. Bind the stay to the actual swing angle.
  for(const y of [.106,h-.197]){
    const pin=v=>point(base-side*.032,pivot+v,depth-.014);
    metal.quad(pin(y),p(.018,y,.021),p(.018,y+.091,.021),pin(y+.091),out,uv,rim);
  }
  face(w-.032,w-.009,h*.37,h*.37+.16,.022,lin('#afb3a8'));
  const stop=u=>point(base+side*u,sill+.055,inset+.042);
  metal.quad(stop(w-.064),stop(w-.026),p(w*.72,.012),p(w*.72-.034,.012),
    [0,1,0],uv,rim);
}

// Compact glazing lacks the interior shader. Gather the drapes at the
// outer jambs, leaving the centre and any open leaf clear to the sill.
export function bayCurtains({point,normal,buf,lin,x,z,l,q,split,sill,head,inset,seed,open}){
  const sheet=buf('white',x,z),width=(q-l)/split;
  const tint=lin(['#657676','#85796b','#68807f','#727b7c'][seed%4]);
  for(const side of [-1,1]){
    if(open&&side===(seed%2?1:-1))continue;
    const start=side>0?q-.056:l+.056;
    const run=(width-.106)*(.47+.119*((seed+side)%5));
    const at=(i,t)=>point(start-side*i*run/10,sill+.052+t*(head-sill-.399),
      inset+.017+(i%2)*.017);
    for(let i=0;i<10;i++){
      const a=i%2?.96:.59,b=i%2?.59:.96;
      sheet.quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),normal(0,0,1),uv,tint,undefined,
        [a,b,b*.74,a*.74]);
    }
  }
}
