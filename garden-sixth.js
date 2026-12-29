// 绿怡花园六街, looking north. All the fittings hang above the
// existing gardens. Distances out from the south wall are positive.
import {gardenRowGateX,gardenRowGateHalf} from './garden-row-frontage.js';
const uv=[[0,0],[1,0],[1,1],[0,1]];
export function sixthVerandas({buf,lin},{x,z,rowPlan:{column},quarters},eave,a,b,compact){
  if(column>1)return;
  const metal=buf('metal',x,z);
  const P=(u,h,d)=>[x+u,eave-9.577+h,z+b+d];
  const face=(A,B,C,D,n,col)=>metal.quad(A,B,C,D,n,uv,col);
  const front=(l,r,h,H,d,col)=>face(P(l,h,d),P(r,h,d),P(r,H,d),P(l,H,d),[0,0,1],col);
  const flat=(l,r,h,d,t,col)=>face(P(l,h,d),P(l,h,t),P(r,h,t),P(r,h,d),[0,1,0],col);
  const side=(u,h,H,d,t,s,col)=>face(P(u,h,d),P(u,H,d),P(u,H,t),P(u,h,t),[s,0,0],col);
  const ivory=lin('#ebeae2'),red=lin('#6c3531'),rim=lin('#422929'),steel=lin('#98a6a4');
  const leaf=lin('#527634'),jade=lin('#46786e'),glass=lin('#638889');
  function slab(l,r,y,h,d,t,col,lip=col){
    flat(l,r,y+h,d,t,col);
    face(P(l,y,d),P(r,y,d),P(r,y,t),P(l,y,t),[0,-1,0],col);
    front(l,r,y,y+h,t,lip);
    side(l,y,y+h,d,t,-1,lip);side(r,y,y+h,d,t,1,lip);
  }
  // Two of the slots have covers at different levels. Keep the centre
  // seam and the transverse glazing bars on the roof and the soffit.
  const l=a-.026,r=19.05-l,m=(l+r)/2,y=column?6.03:3.25,t=column?.82:.45;
  slab(l,r,y,.107,-b,t,column?jade:glass,steel);
  for(const h of [y-.012,y+.119]){
    flat(m-.04,m+.04,h,-b,t,steel);
    const n=compact?4:7;
    for(let i=1;i<n;i++){
      const d=-b+(b+t)*i/n;
      flat(l,r,h+.005,d,d+.062,steel);
    }
  }
  function awning(l,r,h,reach,col){
    const d=.135,drop=.24*reach;
    face(P(l,h,d),P(l,h-drop,reach),P(r,h-drop,reach),P(r,h,d),[0,.967,.254],col);
    front(l,r,h-drop-.18,h-drop,reach,col);
    front(l,r,h-drop-.20,h-drop-.18,reach,ivory);
    for(const s of [l,r])side(s,h-drop-.18,h-drop,reach-.14,reach,s===l?-1:1,col);
  }
  if(!column){
    // The first house has a low green cap and a shallow glazed return.
    slab(-7.77,-3.07,3.08,.105,-.08,1.42,jade,steel);
    for(let i=0;i<=5;i++)flat(-7.75+i*.916,-7.69+i*.916,3.2,0,1.42,steel);
    slab(-8.07,-4.64,6.19,.14,-.06,1.16,ivory);
    front(-8,-4.7,6.33,7.16,1.1,glass);
    front(-8,-4.7,7.16,7.22,1.11,ivory);
    return;
  }
  awning(-4.72,-1.6,5.82,.96,lin('#397b89'));
  awning(.23,3.52,5.85,1.24,leaf);
  // A pale glazed bay sits beneath the turf-coloured ledge beside the
  // east porch. Its outer wall stops before the existing gate approach.
  front(.21,2.65,.02,3.11,1.33,ivory);
  side(2.65,.02,3.11,-.01,1.33,1,ivory);
  for(let i=0;i<4;i++){
    const l=.303+i*.576;
    front(l,l+.508,.66,2.49,1.346,glass);
    front(l,l+.508,2.56,2.93,1.346,glass);
  }
  // Spring the arch directly from the existing pair of gate piers.
  const g=quarters[3],centre=gardenRowGateX(g)-x,reach=g.edge-z-b;
  const radius=gardenRowGateHalf(g)+.175;
  const arch=(angle,r)=>P(centre+r*Math.cos(angle),1.92+r*.54*Math.sin(angle),reach);
  for(const s of [-1,1]){
    const u=centre+s*radius;
    slab(u-.052,u+.052,.94,.99,reach-.05,reach+.05,red);
  }
  const count=compact?8:14;
  for(let i=0;i<count;i++){
    const a=Math.PI*i/count,b=Math.PI*(i+1)/count;
    face(arch(a,radius-.05),arch(a,radius+.05),arch(b,radius+.05),arch(b,radius-.05),[0,0,1],red);
    face(arch(a,radius+.05),arch(a,radius+.115),arch(b,radius+.115),arch(b,radius+.05),[0,0,1],leaf);
  }
  // The dark deck steps out in two stages to the east of the green
  // ledge. Keep the passage below it clear of posts and new colliders.
  slab(.17,3.57,3.11,.19,-.02,1.54,leaf,rim);
  slab(3.46,a+.91,3.09,.215,-.03,1.26,red,rim);
  slab(.21,a+.91,6.15,.17,-.02,1.23,red,rim);
  slab(a-.1,a+.91,6.15,.17,-2.33,-.03,red,rim);
  for(const u of [3.51,6.45,a+.81]){
    slab(u-.064,u+.064,3.3,5.81,1.061,1.19,red);
  }
  const rail=(l,r,h,d)=>{
    front(l,r,h,h+.152,d,rim);
    front(l,r,h+.854,h+.938,d,red);
    flat(l,r,h+.938,d-.082,d,red);
    for(const u of [l,r]){
      const dir=u===l?-1:1;
      side(u,h+.854,h+.938,.12,d,dir,red);
      for(let i=1;i<=3;i++)side(u,h,h+.854,i*.28,i*.28+.056,dir,red);
    }
    const n=Math.ceil((r-l)/(compact?.406:.224));
    for(let i=0;i<=n;i++){
      const x=l+(r-l)*i/n;
      front(x-.033,x+.033,h+.15,h+.859,d-.018,red);
    }
  };
  rail(3.55,a+.84,3.305,1.24);
  rail(.28,a+.84,6.32,1.21);
  slab(3.38,a+.99,9.06,.15,-.08,1.42,lin('#ae5743'),rim);
  slab(a-.18,a+.99,9.06,.15,-2.33,-.08,lin('#ae5743'),rim);
  // Pale louvres above the upper lights, dark returns down to the rail.
  for(let i=0;i<3;i++)front(.23,5.9,8.49+i*.155,8.61+i*.155,.17,ivory);
  for(const u of [1.2,2.35,4.91,5.89,7.12])front(u,u+.075,7.05,8.51,.105,rim);
}
