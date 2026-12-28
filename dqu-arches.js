import {parkWing} from './dqu-park-front.js';

// Short rows at 福临路 and west of the 福宁路 park. A glazed
// half-round over a projecting bow, then a recessed drying terrace.
const white=[.868,.856,.803],returnWall=[.634,.605,.561],bronze=[.066,.062,.054];
const uv=[[0,0],[1,0],[1,1],[0,1]];
export function archWing(f,e,site,bi,sign){
  const {emit,point,pane,beam,side,flat,n}=f;
  const mid=e.length/2+sign*2.986,y=site.base,rad=1.578,half=rad+.231;
  const variant=site.park?parkWing(bi,sign):null;
  const tint=site.tint,light=variant?variant.white:(bi+sign)%5===0;
  const frame=light?[.66,.698,.698]:bronze;
  // The sill bows forward. Keep the folding window above it planar.
  const l=mid-half,r=mid+half,d=.922,H=y+3.701,Y=y+4.891;
  const finish=(i,t)=>[[i/14,.012+t],[(i+1)/14,.012+t],
    [(i+1)/14,.237+t],[i/14,.237+t]];
  const normal=(ds,dv)=>{
    const m=Math.hypot(ds,dv);
    return [(ds*n[0]-dv*e.dx)/m,0,(ds*n[2]-dv*e.dz)/m];
  };
  const arc=(s,b,L,R,h,A,B,material,col,texture=uv)=>{
    emit(material,point(s,h,L),point(b,h,R),point(b,B,R),point(s,A,L),
      normal(b-s,R-L),col,texture);
  };
  function strip(s,b,L,R,h,H,col,material,texture){
    arc(s,b,L,R,h,H,H,material,col,texture);
  }
  for(let i=0;i<14;i++){
    const a=i/7-1,b=(i+1)/7-1,s=mid+a*half,t=mid+b*half;
    const z=d+.404*(1-a*a),v=d+.404*(1-b*b);
    strip(s,t,z,v,y+2.988,H,white,'dquTrim',finish(i,((bi+1)%4)*.25));
    strip(s,t,z+.008,v+.008,H,H+.039,returnWall,'plain');
    for(const [h,o] of [[y+2.988,-1],[H+.039,1]])
      emit('plain',point(s,h),point(t,h),point(t,h,v),point(s,h,z),[0,o,0],o>0?tint:returnWall,uv);
  }
  const L=mid-rad,R=mid+rad;
  const border=[.143,.15,.15],glass=(bi+sign)%3===0?[.199,.261,.271]:[.108,.134,.135];
  const edge=d-.112,blind=variant?variant.bars&&!variant.white:(bi*3+sign)%5===0;
  // Two arches share a datum but the frames, grilles and open panes
  // vary by apartment. The intrados closes the opening back to the glass.
  for(let i=0;i<18;i++){
    const a=Math.PI*(1-i/18),b=Math.PI*(1-(i+1)/18),m=(a+b)/2;
    const A=mid+rad*Math.cos(a),B=mid+rad*Math.cos(b);
    const h=Y+rad*Math.sin(a),k=Y+rad*Math.sin(b);
    const coords=[[A,h],[B,k],[B,y+7.19],[A,y+7.19]];
    emit('plain',...coords.map(([s,H])=>point(s,H,d)),n,tint,coords.map(([s,h])=>[s/3,h/3]));
    emit('plain',point(A,h,d),point(B,k,d),point(B,k,edge),point(A,h,edge),
      [-e.dx*Math.cos(m),-Math.sin(m),-e.dz*Math.cos(m)],returnWall,uv);
    arc(A,B,edge,edge,Y-.05,h,k,'foyer',glass);
    const q=[a,b].map(u=>point(mid+(rad-.067)*Math.cos(u),Y+(rad-.067)*Math.sin(u),edge+.018));
    emit('metal',point(A,h,edge+.018),point(B,k,edge+.018),q[1],q[0],n,frame,uv);
  }
  for(const s of [l,r])side(s,y+2.988,y+7.19,0,d,white,s===r);
  for(const [a,b] of [[l,L],[R,r]]){
    pane(a,b,H,y+7.19,d,tint);
    side(a===l?b:a,H,Y,edge,d,returnWall,a===l);
  }
  if(!blind)pane(L,R,H+.036,Y-.048,edge,glass,'foyer');
  else pane(L,R,H+.036,Y-.048,edge,border,'rail',[[0,0],[4,0],[4,1],[0,1]]);
  pane(L,R,Y-.06,Y+.018,edge+.024,frame,'metal');
  for(let j=-2;j<=2;j++){
    const s=mid+rad*j/2;
    pane(s-.024,s+.024,H+.035,j===0?Y+rad:Y,edge+.027,frame,'metal');
  }
  if(!variant&&(bi+sign)%3===0)for(let j=-6;j<=6;j++){
    const s=mid+j*.231;
    pane(s-.011,s+.011,H+.036,Y-.022,edge+.047,white,'metal');
  }
  // Recessed upper opening, narrow sill guard and vent above the stairs.
  flat(l,r,y+7.19,0,d,white);
  beam(l,r,y+9.15,y+9.31,0,d+.06,tint);
  for(const s of [l,r-.167])beam(s,s+.167,y+7.19,y+9.15,0,d,tint);
  if(bi%3||variant?.drying||variant?.shade){
    pane(l+.15,r-.15,y+7.19,y+7.537,d-.085,white,'rail',[[0,0],[4,0],[4,1],[0,1]]);
    beam(l+.145,r-.145,y+7.52,y+7.56,d-.124,d-.033,frame,'metal');
  }
}

export function archEntrance(f,site){
  const {emit,point,pane,n,beam}=f;
  const c=site.edges[site.frontEdge].length/2,y=site.base;
  // Small gable at the centre of the otherwise flat parapet.
  f.flat(c-1.239,c+1.239,y+9.21,0,.461,returnWall,false);
  for(const side of [-1,1]){
    const x=c+side*1.239;
    f.side(x,y+9.21,y+9.34,0,.461,white,side>0);
    emit('plain',point(c,y+9.21,.461),point(x,y+9.21,.461),point(x,y+9.34,.461),
      point(c,y+9.947,.461),n,white,uv);
    emit('tile',point(c,y+10.012,-.3),point(x,y+9.405,-.3),point(x,y+9.405,.54),
      point(c,y+10.012,.54),[side*.44*site.door.dx,.898,side*.44*site.door.dz],[.87,.73,.61],uv);
    emit('plain',point(c,y+9.91,.54),point(x,y+9.303,.54),point(x,y+9.405,.54),
      point(c,y+10.012,.54),n,white,uv);
  }
  const t=y+8.34;
  for(let i=0;i<7;i++)pane(c-.455,c+.455,t+i*.123,t+i*.123+.093,.026,bronze,'metal');
  const depth=site.door.gardenDepth-.54;
  const h=site.door.y+2.97;
  beam(c-1.423,c+1.423,h-.134,h+.009,0,depth+.3,white);
  for(let j=0;j<2;j++){
    const D=depth+.3-j*.45,slope=site.park?.308:.18,a=h+j*slope;
    emit('tile',point(c-1.42,a,D),point(c+1.42,a,D),point(c+1.42,a+slope,D-.45),
      point(c-1.42,a+slope,D-.45),site.park?[.565*n[0],.825,.565*n[2]]:[.371*n[0],.929,.371*n[2]],site.park?[.819,.48,.507]:[.946,.855,.803],
      [[0,0],[1.435,0],[1.435,.28],[0,.28]]);
  }
}
