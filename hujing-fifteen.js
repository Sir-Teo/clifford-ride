// Looking west from 湖景路, May 2017. See docs/hujing-fifteen.md.
import {hydrant} from './lakeview-verges.js';
import {clippedHedge} from './street-hedge.js';
import {bicycle} from './cuiyi-south-details.js';
import {noEntry} from './garden-traffic.js';
import {fifteenPole,fifteenStreet,hujingEnamel,hujingStrip} from './hujing-shelter.js';

export function fifteenCorner(W,compact){
  const road=W.roads[669];
  if(!road||!fifteenStreet(road))return;
  const {ground,box,solid,sign}=W,iron='#354043';
  hujingStrip(W,road,106.8);

  // The small plate runs across the garden face. The disc faces
  // the avenue, and both poles are clear of the pavement.
  const [x,z]=fifteenPole,y=ground(x,z);
  for(const u of [x,x+.412]){
    box('metal',u,y-.081,z,.059,2.94,.059,iron);
    solid(u,z,.068,.068);
  }
  box('metal',x-.364,y+2.78,z,.834,.04,.04,iron);
  box('metal',x-.409,y+2.20,z,.765,.58,.043,'#788681');
  sign('',x-.409,y+2.49,z+.024,0,.765,.58,
    {bg:'#eef2e9',draw:(g,w,h)=>hujingEnamel(g,w,h,'15'),streetPlate:true,pixelsPerMetre:245,day:.04,glow:.12});
  noEntry(W,x+.47,y+2.295,z,Math.PI/2);

  // The awning ends over the sloped wall, below the next balcony.
  const Y=ground(108.48,439.94)+3.41;
  if(compact){
    // Cover this end's standard glass panel with the masonry slope
    // from hujing-gardens. The existing wall remains the collider.
    const B=W.buf('plain',108.72,439),white=W.lin('#e1e1dc');
    const face=(p,n)=>B.quad(...p,n,p.map(([x,y,z])=>[(x+z)/3,y/3]),white);
    const top=Y-.35,low=Y-1.34,foot=Y-3.71;
    for(const [a,b,h,H] of [[434.45,438.99,top,top],[438.99,439.96,top,low]]){
      face([[108.721,foot,a],[108.721,h,a],[108.721,H,b],[108.721,foot,b]],[1,0,0]);
      face([[108.5,h,a],[108.5,H,b],[108.721,H,b],[108.721,h,a]],[0,1,0]);
    }
    face([[108.5,foot,439.96],[108.721,foot,439.96],[108.721,low,439.96],[108.5,low,439.96]],[0,0,1]);
  }
  // Dark sheet with exposed ribs above and two cross rails below.
  // Only the street and rear rims need a box section.
  const roof=W.buf('metal',105.12,439.21);
  const sheet=(a,b,c,d,h,tint)=>{
    const p=(x,z)=>[x,Y+.052*(439.21-z)+h,z];
    roof.quad(p(a,c),p(a,d),p(b,d),p(b,c),[0,.999,.052],
      [[0,0],[0,1],[1,1],[1,0]],W.lin(tint));
  };
  sheet(101.66,108.58,438.34,440.08,0,'#687873');
  for(const v of [438.39,440.03])
    box('metal',105.12,Y+.052*(439.21-v)-.068,v,6.94,.096,.078,iron);
  for(let j=0;j<=6;j++){
    const u=101.71+1.136*j;
    sheet(u-.031,u+.031,438.34,440.08,.016,iron);
    sheet(u-.031,u+.031,438.34,440.08,-.016,iron);
  }
  for(const v of [438.92,439.5])sheet(101.66,108.58,v-.028,v+.028,-.018,iron);
  for(const u of [101.74,105.18,108.47])
    box('metal',u,Y-2.34,439.97,.057,2.28,.058,iron);

  // A low hedge rises to a square end beside the sloping pier.
  const green=[.414,.593,.285];
  clippedHedge(W,()=>440.26,105.49,107.51,.4,.61,green,-.14,true);
  clippedHedge(W,()=>440.26,107.51,108.24,.4,1.45,green,-.14,true);

  // Bike leans west against the wall. Rotate the ground sampler too
  // so both tyres sit on the verge at their own elevation.
  const bx=109.109,bz=438.51;
  bicycle({...W,ground:u=>ground(bx,bz+u-bx)},bx,bz,-Math.PI/2,false,W.lin('#36443f'));
  // A pale mudguard follows each tyre under the rear rack and front fork.
  // Match the lean and the 16-sided tread of the step-through frame.
  const guards=W.buf('metal',bx,bz),silver=W.lin('#9c9991');
  for(const hub of [-.563,.563]){
    const rim=(a,d)=>{
      const z=bz+hub+.342*Math.cos(a),h=.329+.342*Math.sin(a);
      return [bx-.01-.124*h-d,ground(bx,z)+h,z];
    };
    for(let i=1;i<7;i++){
      const a=i*Math.PI/8,b=(i+1)*Math.PI/8,t=(a+b)/2;
      guards.quad(rim(a,-.034),rim(b,-.034),rim(b,.034),rim(a,.034),
        [0,Math.sin(t),Math.cos(t)],[[0,0],[0,1],[1,1],[1,0]],silver);
    }
  }
  for(const [i,c] of ['#134b91','#446794'].entries()){
    const u=109.935,v=440.527-i*.658,h=ground(u,v);
    // The south camera looks straight at both labels. Taper the sides
    // towards the axles and let the existing lids close the open tops.
    const steel=W.buf('metal',u,v),uv=[[0,0],[0,1],[1,1],[1,0]];
    const panel=(q,n,tint)=>steel.quad(...q,n,uv,W.lin(tint));
    const p=(a,b,y)=>{
      const d=.216+.06*y;
      return [u+a*d,h+y,v+b*d];
    };
    for(const s of [-1,1]){
      panel([p(s,-s,.038),p(s,-s,.85),p(s,s,.85),p(s,s,.038)],[s,-.06,0],c);
      panel([p(s,s,.038),p(s,s,.85),p(-s,s,.85),p(-s,s,.038)],[0,-.06,s],c);
    }
    const label=(x,y)=>i?[u+.224+.06*y,h+y,v-x]:[u+x,h+y,v+.224+.06*y];
    const a=i?.139:.055,b=i?.35:.47;
    panel([label(a,b),label(a,.612),label(-a,.612),label(-a,b)],i?[1,-.06,0]:[0,-.06,1],i?'#203f69':'#8da6bd');
    box('metal',u,h+.841,v,.617,.075,.594,c);
    for(const d of [-1,1])box('metal',u-.24,h-.013,v+.223*d,.137,.145,.083,iron);
    solid(u,v,.555,.54);
  }
  // Rectangular inlet on the carriageway, immediately outside the kerb.
  W.drawDrain(W.buf('kerb',112.84,441.04),(u,v)=>{
    const x=112.55+v,z=441.04-u;
    return [x,ground(x,z)+W.roadY(5)+.011,z];
  });
  hydrant(W,109.964,438.128,.012);
  clippedHedge(W,()=>109.857,430.782,437.692,.691,.633,[.563,.766,.36]);
  solid(109.857,434.237,.691,6.91);
}
