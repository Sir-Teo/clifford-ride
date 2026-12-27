// 康怡居 roof decks. See docs/kangyi-evidence.md. Indices refer to the
// pinned model. The light patches and darker strips follow the appearance
// of the roofs in Esri World Imagery (19/227771–227776/427176–427180).
// Material, depth and use are estimates. Keep patches close to the deck.
import {ShapeUtils,Vector2} from './lib/three.module.min.js';
import {stairSetback} from './kangyi-stair.js';

// X east, Z south. Each entry is a corner, not an entire roof.
const patches=new Map([
  [1044,[[-1,1,0]]],[969,[[-1,-1,0]]],[967,[[-1,-1,0],[-1,1,1]]],
  [979,[[-1,1,0]]],[980,[[-1,1,1]]],[964,[[-1,1,1]]],[988,[[-1,1,1]]],
  [989,[[-1,1,1]]],[962,[[1,-1,1]]],[1023,[[1,1,0]]],[1011,[[1,1,2]]],
  [1022,[[-1,-1,0]]],[1006,[[1,1,3]]]
]);
const patchColours=[[.77,.723,.58],[.53,.487,.4],[.27,.369,.445],[.055,.061,.052]];
const concrete=[[.166,.152,.14],[.191,.18,.161],[.154,.144,.128],[.20,.18,.156]];
const up=[0,1,0],at=([x,z],y)=>[x,y,z];
const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
function edge([x,z],[X,Z]){
  const length=Math.hypot(X-x,Z-z);
  return [(X-x)/length,(Z-z)/length,length];
}
function inset(p,depth){
  return p.map(([x,z],i)=>{
    const [u,v]=edge(p[(i+p.length-1)%p.length],p[i]);
    const [a,b]=edge(p[i],p[(i+1)%p.length]);
    const t=depth/(1+u*a+v*b);
    return [x+(v+b)*t,z-(u+a)*t];
  });
}
function clip(p,axis,c,side){
  const out=[];
  for(const [i,a] of p.entries()){
    const b=p[(i+1)%p.length],s=(a[axis]-c)*side,t=(b[axis]-c)*side;
    if(s>=0)out.push(a);
    if(s*t<0)out.push(a.map((v,k)=>v+(b[k]-v)*s/(s-t)));
  }
  return out;
}

// The near corner in the Lianjia photograph has a red return above a
// double cornice. The projecting bay next to it still has pale flat trim.
// Use the long red bands as a guide, keeping the split wings and short
// garden fronts flat. The steeper northern pediments do not extend here.
const rearApron=new Set([958,963,964,968,972,974,977,978,980,981,983,985,986,
  990,994,996,997,998,1007,1008,1009,1010,1011,1012,1018,1035,1045]);

export function kangyiRoofPlan({p,elevations,bi}){
  if(!elevations||elevations.length!==p.length||
      elevations.some(w=>w.north||w.family)||![4,12,20,24].includes(p.length))return;
  const shell=[],caps=new Set();
  for(const [i,a] of p.entries()){
    const b=p[(i+1)%p.length],[dx,dz,L]=edge(a,b),plan=elevations[i];
    shell.push(a);
    if(plan.kangyiCentre){
      // The landing roof sits one storey below the coping. Cut the
      // stairwell out of the actual slab, including its shadow band.
      const w=L/plan.cells.length;
      const q=(k,d)=>[a[0]+k*w*dx+dz*d,a[1]+k*w*dz-dx*d];
      const l=plan.sideDoor;
      shell.push(q(l,0),q(l,stairSetback),q(l+1,stairSetback),q(l+1,0));
    }else if(plan.long&&(L>25||(dx>.85&&rearApron.has(bi)))){
      caps.add(i);
      for(const j of [(i+p.length-1)%p.length,(i+1)%p.length])
        if(elevations[j].wing)caps.add(j);
    }
  }
  const centre=k=>{
    const c=p.map(v=>v[k]);
    return (Math.min(...c)+Math.max(...c))/2;
  };
  const x=centre(0),z=centre(1);
  const covers=(patches.get(bi)||[]).map(([u,v,c])=>{
    const half=clip(inset(shell,.94),0,x+u*1.06,u);
    return {piece:clip(half,1,z+v*.54,v),colour:patchColours[c]};
  });
  // The shared gallery shows a pair of pale, square capped stacks beside
  // the deep returns. Infer their positions from the innermost end walls.
  const vents=[];
  if(p.length===20){
    const ends=p.map(([a,b],i)=>{
      const [c,d]=p[(i+1)%p.length],[dx,dz]=edge(p[i],[c,d]);
      const X=(a+c)/2,Z=(b+d)/2;
      return {X:X+dz*.72,Z:Z-dx*.72,dx,dz,dist:Math.hypot(X-x,Z-z)};
    });
    ends.sort((a,b)=>a.dist-b.dist);
    for(const {X,Z,dx,dz} of ends.slice(0,2)){
      vents.push(r=>[[-r,-r],[-r,r],[r,r],[r,-r]].map(([u,v])=>
        [X+u*dx-v*dz,Z+u*dz+v*dx]));
    }
  }
  return {shell,rim:inset(shell,.195),deck:inset(shell,.64),caps,covers,vents,x,z};
}

export function kangyiParapet(detail){
  const plan=kangyiRoofPlan(detail);
  if(!plan)return false;
  const {p,bi,cx,cz,top,par,trim,buf}=detail;
  const {shell,rim,deck,caps,covers,vents,x,z}=plan;
  // The cornice returns on the stepped ends reach 60 mm above top.
  // Keep their mitres below the wearing surface at concave corners.
  const floor=top+.1,lip=top+par,Q=buf('plain',cx,cz);
  const wall=(a,b,y,Y,c,shade,sign=1)=>{
    const [dx,dz,L]=edge(a,b);
    Q.quad(at(a,y),at(b,y),at(b,Y),at(a,Y),[-dz*sign,0,dx*sign],
      uv(L/3,(Y-y)/3),c,undefined,shade);
  };
  function surface(p,h,base,weather=false){
    const start=Q.nv;
    const outline=p.map(([a,b],i)=>{
      const light=weather ? .7+.46*Math.sin(179*bi+i*3.85)**2 : 1;
      Q.v(a,h,b,0,1,0,a/3,b/3,...base.map(t=>t*light));
      return new Vector2(a,b);
    });
    for(const [i,j,k] of ShapeUtils.triangulateShape(outline,[]))Q.tri(start+i,start+k,start+j);
    return start;
  }
  function raised(p,y,Y,c,paint){
    for(let i=0;i<p.length;i++)wall(p[i],p[(i+1)%p.length],y,Y,c,[.6,.6,1,1]);
    surface(p,Y,paint);
  }

  // Fade the concrete into the inner wall. The outside faces are part
  // of the wall mesh, including all three sides of the stair opening.
  const start=surface(deck,floor,concrete[bi%4],true);
  const inner=Q.nv;
  for(const [a,b] of rim)Q.v(a,floor,b,0,1,0,a/3,b/3,.067,.061,.052);
  for(let i=0;i<shell.length;i++){
    const j=(i+1)%shell.length,L=edge(shell[i],shell[j])[2];
    Q.tri(start+i,start+j,inner+j,inner+j,inner+i,start+i);
    wall(rim[i],rim[j],floor,lip,[.345,.31,.264],[.47,.47,1,1],-1);
    Q.quad(at(shell[i],lip),at(shell[j],lip),at(rim[j],lip),at(rim[i],lip),
      up,uv(L/3,.065),trim,undefined,[.91,.91,.77,.77]);
  }
  for(const {piece,colour} of covers)raised(piece,floor,floor+.127,[.25,.221,.19],colour);

  // A low square cover and kerb, like the ones visible in the aerial
  // gallery. The two simple rectangles have no discernible service core.
  if(p.length>4){
    const square=r=>[[x-r,z-r],[x-r,z+r],[x+r,z+r],[x+r,z-r]];
    raised(square(.545),floor,floor+.24,[.32,.288,.256],[.15,.131,.11]);
    raised(square(.49),floor+.24,floor+.325,[.21,.18,.16],
      bi%3?[.409,.146,.086]:[.357,.327,.277]);
  }
  for(const square of vents){
    raised(square(.268),floor,lip+.12,[.45,.421,.37],[.22,.2,.18]);
    raised(square(.237),lip+.12,lip+.31,[.057,.05,.045],[.09,.081,.075]);
    raised(square(.35),lip+.31,lip+.41,trim,[.57,.536,.472]);
  }
  if(caps.size){
    const tile=buf('tile',cx,cz),front=inset(p,-.254),back=inset(p,.759);
    const eave=lip+.032,ridge=eave+.481;
    const fillet=(r,o)=>r.map((n,k)=>n+(o[k]-n)*.084);
    const toe=ridge-.481*.084,crown=ridge+.049;
    const colour=[.88,.74,.673].map(v=>v*(.91+.06*(bi%4)));
    for(const i of caps){
      const j=(i+1)%p.length,[dx,dz]=edge(p[i],p[j]);
      const normal=[-dz,0,dx],depth=1.013,sl=Math.hypot(depth,ridge-eave);
      const f=[...front[i]],g=[...front[j]],a=[...back[i]],b=[...back[j]];
      // At the rear of each return the verge ends square above the blank
      // wall. At the outer corner both sloping planes share a hip.
      for(const [s,k,o,r] of [[-1,i,f,a],[1,j,g,b]]){
        if(caps.has(s<0?(i+p.length-1)%p.length:j))continue;
        const [u,v]=edge(p[k],p[(k+s+p.length)%p.length]);
        const d=u*dz-v*dx;
        o[0]=p[k][0]-u*.254/d;o[1]=p[k][1]-v*.254/d;
        r[0]=p[k][0]+u*.759/d;r[1]=p[k][1]+v*.759/d;
        const n=[-v*s,0,u*s];
        Q.quad(at(p[k],lip-.122),at(o,lip-.122),at(o,eave),at(p[k],eave),
          n,uv(.08,.05),trim);
        Q.quad(at(p[k],lip),at(r,lip),at(r,eave),at(p[k],eave),
          n,uv(.25,.012),trim);
        const start=Q.nv;
        for(const [a,h] of [[o,eave],[r,eave],[r,crown],[fillet(r,o),toe]])
          Q.v(...at(a,h),...n,a[0]/3,h/3,.59,.525,.482);
        Q.tri(start,start+1,start+3,start+1,start+2,start+3);
      }
      const width=edge(f,g)[2],u=r=>((r[0]-f[0])*dx+(r[1]-f[1])*dz)/2.13;
      // The thin bed of mortar on the high side catches a continuous
      // highlight. Trim the tile to it to avoid a buried second slope.
      const l=fillet(a,f),r=fillet(b,g),v=sl*.916/2.13;
      tile.quad(at(f,eave),at(g,eave),at(r,toe),at(l,toe),
        [normal[0]*.481/sl,depth/sl,normal[2]*.481/sl],
        [[0,0],[width/2.13,0],[u(r),v],[u(l),v]],colour);
      const angle=Math.atan2(crown-toe,depth*.084);
      Q.quad(at(l,toe),at(r,toe),at(b,crown),at(a,crown),
        [-dz*Math.sin(angle),Math.cos(angle),dx*Math.sin(angle)],
        uv(width/3,.041),[.43,.259,.154]);
      wall(a,b,floor,crown,[.265,.234,.198],[.44,.44,1,1],-1);
      wall(f,g,lip-.122,eave,trim);
      Q.quad(at(f,lip-.122),at(g,lip-.122),at(p[j],lip-.122),at(p[i],lip-.122),
        [0,-1,0],uv(width/3,.085),[.43,.395,.35]);
    }
  }
  return true;
}
