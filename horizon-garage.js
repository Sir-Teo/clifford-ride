// Car park entrances below the Tianhu gardens, between 1–2 and 7–8.
// The missing interior stays in shadow underneath the first lintel.
import * as west from './horizon-drive.js';
import {cuiyiHydrant} from './cuiyi-east.js';

const uv=[[0,0],[0,1],[1,1],[1,0]],up=[0,1,0];
const plaster=[.715,.709,.662],concrete=[.474,.445,.402],stain=[.237,.221,.196];
const navy=[.029,.071,.211],chalk=[.809,.816,.798];
// Both entrances have the same angled white rails and low lintel.
export function garageShell(W,{C,S,yaw,p,w,L,rail,height},exit){
  const front=[-S,0,-C];
  const pt=(u,d,h)=>{
    const [x,z]=p(u,d);
    return [x,h,z];
  };
  const {ground,box,walls,beam,V}=W;
  const paint=W.buf('plain',...p(0,L/2)),lane=W.buf('lane',...p(0,L/2));
  const piece=(u,d,y,a,b,h,c,m='plain')=>box(m,...pt(u,d,y),a,h,b,c,yaw);
  const panel=(q,n,c,flip=false)=>paint.quad(...(flip?q.reverse():q),n,uv,c);
  const line=(a,b,w,c)=>beam('metal',V(...pt(...a)),V(...pt(...b)),w,w,c);
  const floor=(u,d)=>height(u,d,ground);
  const bottom=floor(0,L),top=bottom+3.657;
  function deck(a,b,d,D,h,col,batch=paint){
    const coords=[[a,d],[a,D],[b,D],[b,d]],q=coords.map(([u,s])=>pt(u,s,floor(u,s)+h));
    const i=(q[0][1]-q[3][1])/(b-a),j=(q[0][1]-q[1][1])/(D-d);
    batch.quad(...q,[i*C+j*S,1,j*C-i*S],coords.map(([u,s])=>[u*.5,s*.5]),col);
  }

  for(let i=0;i<36;i++){
    const shade=.49-.243*(i/36)**3;
    deck(-w-.048,w+.048,i*.6,(i+1)*.6,0,[shade,shade*.978,shade*.954],lane);
  }
  for(let d=2.357;d<L-.52;d+=.35)deck(-w,w,d,d+.023,.006,[.243,.234,.217]);

  for(const k of [-1,1]){
    const u=k*w,outer=k*(w+.342),n=[-k*C,0,k*S],back=[k*C,0,-k*S];
    const sill=floor(u,0),y=d=>top+(sill+.605-top)*(1-d/L);
    const foot=(d,h)=>Math.min(h,ground(...p(outer,d)))-.28;
    const A=(d,h)=>pt(u,d,h),B=(d,h)=>pt(outer,d,h);
    walls.push([...p(k*rail,0),...p(k*rail,L+.176)]);
    // Adjacent panels share their terrain and ramp samples.
    let h=sill,base=foot(0,h);
    const first=base;
    for(let i=0;i<24;i++){
      const d=i*.9,D=(i+1)*.9,a=y(d),b=y(D),H=floor(u,D),next=foot(D,H);
      const face=(base,end,A0,B0,c)=>panel([A(d,base),A(D,end),A(D,B0),A(d,A0)],n,c,k<0);
      face(base,next,h+.102,H+.102,stain);
      face(h+.102,H+.102,a,b,i%5?plaster:[.682,.677,.638]);
      face(a,b,a+.088,b+.088,concrete);
      panel([B(d,base),B(D,next),B(D,b+.088),B(d,a+.088)],back,plaster,k>0);
      panel([A(d,a+.088),A(D,b+.088),B(D,b+.088),B(d,a+.088)],up,concrete,k<0);
      if(i%4===1){
        const span=Math.min(a-h-.16,.224+.47*Math.abs(Math.sin(i*7))),v=u-k*.013;
        const r=(s,t)=>pt(v,s,t);
        panel([r(d,h),r(d+.098,h),r(d+.067,h+span),r(d+.021,h+.78*span)],n,[.313,.325,.26],k<0);
      }
      h=H;base=next;
    }
    panel([A(0,first),A(0,y(0)+.088),B(0,y(0)+.088),B(0,first)],front,plaster,k<0);
    // Angled white rails and horizontal wires over the deeper half.
    const v=u+k*.162;
    for(let j=0;j<=11;j++){
      const d=9.78+j*1.062,Y=y(d)+.083;
      piece(v,d,Y,.064,.065,.483,'#eee9de','metal');
      line([v,d,Y+.46],[v-k*.164,d,Y+.772],.056,'#ede8de');
    }
    for(const h of [.31,.528,.832]){
      const t=v-(h>.65?k*.164:0);
      line([t,9.78,y(9.78)+h],[t,21.46,y(21.46)+h],.036,'#d1d0cc');
    }
    if(exit)continue;
    for(const d of [5.55,14.06]){
      const h=floor(u,d)+.687;
      const mark=(s,b)=>pt(u-k*.011,d+s,h+b);
      panel([mark(-.502,0),mark(.502,0),mark(.502,.434),mark(-.502,.434)],n,chalk,k<0);
      const blue=(s,b)=>pt(u-k*.018,d+s,h+b);
      for(const t of [-.419,-.113,.193])for(const side of [-1,1]){
        const z=.217+side*.217;
        panel([blue(t,z),blue(t+.144,z),blue(t+.283,.217),blue(t+.14,.217)],n,navy,k*side>0);
      }
    }
  }
  walls.push([...p(-rail,L),...p(rail,L)]);
  walls.push([...p(-rail,L+.436),...p(rail,L+.436)]);
  piece(0,L+.219,bottom-.316,2*w+.689,.457,top-bottom+.387,'#ada598');
  piece(0,L-.014,bottom-.08,2*w,.044,2.511,'#17181b');
  for(let i=-3;i<=3;i++)piece(i,L+.192,top+.066,.042,.042,.772,'#4a4642','metal');
  for(const h of [.327,.563,.823])piece(0,L+.192,top+h,6.08,.042,.032,'#4a4642','metal');

  return {deck,piece,pt,front,floor,top,bottom,panel,line,lane};
}

export function westGarage(W,items){
  const {ground,walls}=W;
  const {drivePoint:p,driveHeight:height,half:w,L}=west;
  const {piece,deck,pt,front,floor,top,bottom,panel,lane}=garageShell(W,{...west,p,height,w},false);
  // Form the widened apron with two wings. The metal drain is in
  // front of both wall ends. The street itself keeps the old grade.
  for(let i=0;i<6;i++)for(let j=0;j<8;j++){
    const a=-4.74+1.185*j;
    deck(a,a+1.185,-3.46*(6-i)/6,-3.46*(5-i)/6,0,[.568,.545,.496],lane);
  }
  // Dark slots between the two metal edges. The crossfall at this
  // entrance follows the local street grade, including the centre.
  deck(-w,w,-.48,-.016,.007,[.24,.23,.219]);
  for(let i=-32;i<=32;i++)deck(i*.094-.021,i*.094+.021,-.422,-.074,.014,[.042,.041,.039]);

  // Pair adjacent fan triangles. Every disc includes its centre.
  const disc=(at,n,col,normal=front)=>{
    const centre=at(0,0),ring=Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n;
      return at(Math.cos(a),Math.sin(a));
    });
    for(let j=0;j<n;j+=2)panel([centre,ring[(j+2)%n],ring[j+1],ring[j]],normal,col);
  };
  const lid=(u,d,h)=>pt(u,d,floor(u,d)+h);
  const cover=(r,h)=>(a,b)=>lid(-1.446+r*a,1.716+r*b,h);
  disc(cover(.383,.014),16,concrete,up);
  disc(cover(.335,.022),16,[.104,.096,.079],up);
  for(const u of [-1.64,-1.252])deck(u-.037,u+.037,1.701,1.731,.029,[.033,.029,.025]);

  // Six circular faces and the centre plate. Leave unreadable symbols
  // and limits unspecified. The blue face is solid in the front view.
  for(let i=0;i<6;i++){
    const x=i<3?-1.646+i*.511:.624+(i-3)*.511;
    const ring=(r,d)=>(a,b)=>pt(x+r*a,L-d,bottom+2.99+r*b);
    disc(ring(.232,.024),16,i===5?navy:[.301,.039,.033]);
    if(i!==5)disc(ring(.174,.031),12,chalk);
  }
  piece(0,L-.021,bottom+2.755,.603,.038,.472,'#333841');

  // White P and bent arrow on a blue plate to the right of the drain.
  const a=-3.693,d=-.36,y=ground(...p(a,d));
  piece(a,d,y-.163,.061,.069,2.489,'#d5d2cb','metal');
  walls.push([...p(a-.069,d),...p(a+.069,d)]);
  // Put the whole plate beyond the front of the post. The pole
  // previously projected through the letter and the arrow.
  piece(a,d-.065,y+1.746,.528,.056,.648,'#174788','metal');
  const enamel=W.buf('metal',...p(a,d));
  const white=q=>enamel.quad(...q,front,uv,chalk);
  const mark=(u,h)=>pt(a+u,d-.099,y+h);
  const ink=(l,r,b,t)=>white([mark(r,b),mark(l,b),mark(l,t),mark(r,t)]);
  ink(.085,.137,1.81,2.317);
  for(const h of [2.023,2.265])ink(-.018,.085,h,h+.052);
  const loop=(j,r)=>mark(-.018-r*Math.cos(j),2.17+r*Math.sin(j));
  for(let i=-3;i<3;i++){
    const l=i*Math.PI/6,r=(i+1)*Math.PI/6;
    white([loop(l,.095),loop(l,.147),loop(r,.147),loop(r,.095)]);
  }
  ink(-.156,.018,1.854,1.893);
  white([mark(-.052,1.958),mark(.052,1.854),mark(-.006,1.854),mark(-.11,1.958)]);
  const plant=(u,d,k,s,c,y)=>{const [x,z]=p(u,d);items.push({x,z,k,s,c,y,azimuth:u+d})};
  // The clipped hedge follows the top edge rather than the lower DEM
  // samples beside it. Keep its cut face outside the sloping lane.
  for(let j=0;j<18;j++){
    const d=.29+j*.526,h=top+(floor(w,0)+.605-top)*(1-d/L);
    const y=ground(...p(3.657,d));
    piece(3.626,d,y-.288,.434,.529,h-y+.315,'#747364');
    plant(3.704,d,2,.82,[.359,.684,.285],h-.135);
  }
  for(const s of [-.28,.52,1.338])plant(-4.34,s,1,.735,[.529,.71,.359]);
  for(let j=0;j<9;j++)plant(-4.561-.224*Math.sin(j*.59),-1.366+j*.401,2,.672,[.832,1.03,.374]);
  cuiyiHydrant(W,...p(4.36,.731));
}
