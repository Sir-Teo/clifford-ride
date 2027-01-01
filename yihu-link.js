// Private two-way drive between the low brick crossing and booth 56.
// See docs/yihu-link.md for the two Baidu camera passes.
import {driveMirror} from './yihu-mirror.js';
import {driveFittings} from './yihu-posts.js';
import {yihuGarage} from './yihu-garage.js';
import {drive,gardenWalk,gardenLength,lower,upper,driveLots,upperLots,driveEdge,noticeEdge,kiosk,fork,apron,mouth} from './yihu-link-plan.js';
import {digit} from './yihu-one-garden.js';
import {globe,schoolSign} from './lakeside-verge.js';

const up=[0,1,0],chalk=[.749,.733,.708],slab=[.403,.383,.358],maroon=[.945,.937,.912];
const dark='#272628',cream='#ede6d7',uv=[[0,0],[1,0],[1,1],[0,1]];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

function pavement({ground,buf},compact){
  const step=compact?.86:.578;
  const kerb=buf('kerb',629,729);
  function face(a,b){
    const foot=([x,y,z])=>[x,y-.27,z],u=b[0]-a[0],v=b[2]-a[2],l=Math.hypot(u,v);
    kerb.quad(a,b,foot(b),foot(a),[v/l,0,-u/l],uv,slab);
  }
  function lines(P,Q,n,m,h,colour,closeEnd){
    const [x,z]=P(.5),B=buf(m,x,z),[X,Z]=Q(.5);
    const cols=Math.ceil(Math.hypot(x-X,z-Z)/step);
    // The long surfaces share their rows. Keep narrow paint panels on
    // the normal trim path so they can still fade at a distance.
    if(m!=='plain'){
      const brick=m==='yihuBond',stride=cols+1;
      for(let i=0;i<=n;i++){
        const a=P(i/n),b=Q(i/n);
        let previous;
        for(let j=0;j<=cols;j++){
          const [u,v]=lerp(a,b,j/cols),y=ground(u,v)+h;
          const k=B.v(u,y,v,0,1,0,brick?(u+v)/4.66:u*.49,brick?(v-u)/4.66:v*.49,...colour);
          if(i&&j)B.tri(k-stride-1,k-1,k,k-stride-1,k,k-stride);
          // Close the 36 mm drop from the brickwork to the asphalt.
          if(closeEnd&&i===n){
            const p=[u,y,v];
            if(previous)face(p,previous);
            previous=p;
          }
        }
      }
      return;
    }
    const row=t=>{
      const a=P(t),b=Q(t);
      return Array.from({length:cols+1},(_,j)=>{
        const [x,z]=lerp(a,b,j/cols);
        return [x,ground(x,z)+h,z];
      });
    };
    let last=row(0);
    for(let i=1;i<=n;i++){
      const next=row(i/n);
      for(let j=1;j<=cols;j++){
        const p=[last[j-1],next[j-1],next[j],last[j]];
        B.quad(...p,up,p.map(([x,,z])=>[x*.49,z*.49]),colour);
      }
      last=next;
    }
  }
  function strip(frame,start,end,l,r,h=.144,m='lane',colour=slab){
    const edges=[start,...frame.spans.map(p=>p.s).filter(q=>q>start&&q<end),end];
    for(let k=1;k<edges.length;k++){
      const a=edges[k-1],b=edges[k],side=d=>t=>{
        const s=a+(b-a)*t;
        return frame.point(s,typeof d==='number'?d:d(s));
      };
      lines(side(l),side(r),Math.ceil((b-a)/step),m,h,colour,m==='yihuBond'&&frame===drive&&b===end);
    }
  }
  const right=s=>-driveEdge(s),left=driveEdge;
  strip(lower,-8.67,5.92,-4.529,4.531,.191,'yihuBond',maroon);
  strip(drive,1.48,12.86,right,left,.18,'yihuBond',maroon);
  strip(drive,12.86,66,right,left);
  lines(t=>lerp(fork[0],fork[1],t),t=>lerp(fork[3],fork[2],t),Math.ceil(13/step),'lane',.144,slab);
  for(const [a,b,d] of driveLots){
    const l=d<0?d:2.944,r=d<0?-2.944:d;
    strip(drive,a,b,l,r,.128);
  }
  // Keep the mouth flush with the parking apron, clear of the palm.
  const concrete=[.556,.533,.491];
  // The notice walk curves off the brick crossing. Close both exposed
  // edges and the return where it meets the first parking bay.
  let prev,last;
  for(const s of [2.6,3.6,4.6,5.6,6.6,7.7,drive.spans[1].s,10.08]){
    const k=kerb.nv;
    const row=[left(s),noticeEdge(s)].map(d=>{
      const [x,z]=drive.point(s,d),p=[x,ground(x,z)+.217,z];
      kerb.v(...p,...up,x*.49,z*.49,...concrete);
      return p;
    });
    if(prev){
      kerb.tri(last,k,k+1,last,k+1,last+1);
      face(row[0],prev[0]);face(prev[1],row[1]);
    }
    prev=row;
    last=k;
  }
  face(prev[1],prev[0]);
  const edge=(d,v)=>t=>lerp(drive.point(43.92,d),gardenWalk.point(1.5,v),t);
  lines(edge(-7.593,-1.29),edge(-5.008,1.29),2,'lane',.128,concrete);
  strip(gardenWalk,1.5,gardenLength,-1.29,1.29,.128,'lane',concrete);
  for(const [a,b,d] of upperLots)strip(upper,a,b,d<0?d:2.656,d<0?-2.656:d,.12);
  // Preserve the painted break at the rubber hump. The two arrows at
  // the bottom indicate opposing directions on the private lane.
  const mark=(s,e,l,r)=>strip(drive,s,e,l,r,.166,'plain',chalk);
  for(let s=14.84;s<65;s+=4.368)mark(s,s+1.43,-.068,.068);
  for(const [s,d,sign] of [[16.144,1.418,-1],[16.144,-1.419,1],[58.6,1.49,-1]]){
    mark(s-.74,s+.74,d-.081,d+.081);
    // The MPV view shows a clean taper. Follow the kerb mitres and
    // leave a narrow painted tip so the last quad has positive area.
    const base=s+sign*.74,tip=base+sign*.8;
    const width=t=>.388-.47*sign*(t-base);
    mark(Math.min(base,tip),Math.max(base,tip),t=>d-width(t),t=>d+width(t));
  }
  for(const s of [122.7,130,134.38,138.76,143.14,147.52,151.9,156.28])
    strip(upper,s,s+1.41,-.06,.06,.165,'plain',chalk);
  lines(t=>lerp(apron[0],apron[1],t),t=>lerp(apron[3],apron[2],t),Math.ceil(8.8/step),'lane',.128,slab);
}

// A shallow hip roof, open side door, sliding window, desk and stool.
// The door and red numerals face the uphill approach from 15座.
function booth(W){
  const {ground,box,buf,solid,walls}=W,[x,z]=kiosk,y=ground(x,z)+.119;
  const p=(u,h,v)=>[x+u,y+h,z+v];
  const part=(u,h,v,w,H,d,c=cream,m='plain',a=0)=>box(m,...p(u,h,v),w,H,d,c,a);
  part(0,-.31,0,1.864,.398,1.711,'#a9a293');solid(x,z,1.628,1.58);
  const casing=buf('plain',x,z);
  // Two separate flags follow the sloping apron outside the doorway.
  const pad=(u,v)=>[x+u,ground(x+u,z+v)+.14,z+v];
  for(const a of [-.911,.01]){
    const b=a+.901;
    casing.quad(pad(a,.85),pad(a,1.69),pad(b,1.69),pad(b,.85),up,uv,[.633,.601,.526]);
  }
  // The west sash overlaps the fixed pane, leaving an opening at the
  // north end. Raised rails continue round the back behind the desk.
  function front(rear,u,h,w,H,d,col){
    const q=(a,b)=>rear?p(-a,b,-d):p(-d,b,a);
    casing.quad(q(u,h),q(u+w,h),q(u+w,h+H),q(u,h+H),rear?[0,0,-1]:[-1,0,0],uv,col);
  }
  for(const rear of [false,true]){
    const d=rear?.753:.819,tint=[.872,.814,.697];
    for(const u of [-.59,.535])front(rear,u,.19,.055,1.98,d,tint);
    for(const h of [.19,.63,.895,2.11])front(rear,-.535,h,1.07,.058,d,tint);
  }
  for(const a of [-1,1]){
    for(const b of [-1,1])part(.749*a,.074,.713*b,.118,2.427,.104);
    for(const v of [-.622,.633])part(.747*a,.93,v,.081,1.285,.159);
    for(const h of [.893,2.106])part(.737*a,h,0,.143,.098,1.358);
    part(.737*a,.081,0,.122,.82,1.344);
    part(.739*a,2.172,0,.112,.291,1.402);
    if(a<0){
      part(-.728,.972,.236,.037,1.129,.628,'#536361','metal');
      part(-.764,.976,.035,.026,1.106,.446,'#465856','metal');
      for(const u of [-.19,.216])front(false,u,.976,.045,1.115,.787,[.78,.74,.669]);
      for(const h of [.976,2.048])front(false,-.146,h,.362,.043,.787,[.78,.74,.669]);
      front(false,.077,1.415,.126,.381,.79,[.483,.526,.517]);
      front(false,.135,1.469,.014,.273,.794,[.117,.158,.148]);
    }else{
      part(.742,.982,-.258,.043,1.118,.552,'#4a5954','metal');
      part(.736,.947,.006,.092,1.185,.057);
    }
  }
  part(0,.07,-.699,1.46,2.359,.088,'#b0a99d');
  part(0,.963,-.699,1.167,1.16,.112,'#536568','metal');
  front(true,-.026,.963,.052,1.147,.763,[.78,.74,.669]);
  part(0,.949,-.605,.061,1.203,.043);
  part(-.116,.769,-.454,1.068,.072,.444,'#8c573b');
  part(-.418,.094,-.456,.364,.679,.422,'#895d41');
  part(-.143,.081,.267,.389,.359,.367,'#41382e');
  part(-.143,.43,.267,.432,.054,.412,'#a39276');
  part(0,2.145,.716,1.52,.319,.107);
  part(-.57,.085,.701,.253,2.125,.1);
  part(.546,.085,.701,.303,2.125,.1);
  const yaw=-1.163,c=Math.cos(yaw),s=Math.sin(yaw),u=.417+.385*c,v=.76-.385*s;
  part(u,.11,v,.773,2.003,.062,'#e4dfd1','metal',yaw);
  function panel(U,V,S,C,w,h,H,d,col){
    const q=(a,b)=>p(U+a*C+d*S,b,V-a*S+d*C);
    casing.quad(q(-w,h),q(w,h),q(w,H),q(-w,H),[S,0,C],uv,col);
  }
  // The east strips sit against the opaque lower panel.
  for(const h of [.19,.63])panel(0,0,1,0,.692,h,h+.065,.801,[.872,.814,.697]);
  // The open door exposes both sides of the framed pane.
  for(const side of [-1,1]){
    panel(u,v,s*side,c*side,.307,1.065,2.015,.036,[.363,.317,.24]);
    panel(u,v,s*side,c*side,.278,1.101,1.982,.042,[.061,.117,.113]);
  }
  for(const h of [.31,1.852])panel(.406,.802,0,1,.022,h,h+.124,0,[.089,.06,.042]);
  walls.push([x+.405,z+.756,x+u+.385*c,z+v-.385*s]);
  part(0,2.464,0,1.877,.097,1.788);
  const rim=[.69,.665,.598];
  const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
  const peak=corners.map(([a,b])=>p(.065*a,2.781,.021*b));
  for(let k=0;k<4;k++){
    const P=(i,t)=>{const [a,b]=corners[(i+4)%4];return p(a*(.938-.257*t),2.561+t*.158,b*(.894-.257*t))};
    const [a,b]=corners[k],[A,B]=corners[(k+1)%4];
    casing.quad(P(k,0),P(k+1,0),P(k+1,1),P(k,1),[(a+A)*.26,.851,(b+B)*.26],uv,rim);
    casing.quad(P(k,1),P(k+1,1),peak[(k+1)%4],peak[k],[(a+A)*.05,.995,(b+B)*.05],uv,rim);
  }
  casing.quad(...peak,up,uv,rim);
  panel(-.483,.778,0,1,.161,2.181,2.393,0,[.303,.03,.016]);
  panel(-.123,.778,0,1,.064,2.266,2.351,0,[.072,.051,.032]);
  for(const [i,n] of [5,6].entries())
    digit(casing,n,(a,b)=>p(.125+(i-.5)*.155+a*.197,2.307+b*.192,.781),[.399,.029,.019]);
}

function roadKit(W,items,compact){
  const {ground,box,cyl,solid,sign}=W;
  // The two red-rimmed mirrors face opposite approaches to the blind turns.
  function pole(x,z,h,c=dark){
    const y=ground(x,z);
    cyl('metal',x,y-.04,z,.049,h+.086,c,9);
    solid(x,z,.132,.132);return y;
  }
  // Keep the traffic sign casings just ahead of the 49 mm radius pole.
  function disc(x,z,y,a,r,colour,back,inset,paint){
    const batch=W.buf('plain',x,z),c=Math.cos(a),s=Math.sin(a);
    const ring=(d,R)=>Array.from({length:24},(_,i)=>{
      const u=R*Math.cos(i*Math.PI/12);
      return [x+c*u+s*d,y+R*Math.sin(i*Math.PI/12),z-s*u+c*d];
    });
    // A solid 24-sided face takes eleven quads, with no hole at the hub.
    function face(p,k,col){
      for(let i=1;i<22;i+=2)batch.quad(p[0],p[i],p[i+1],p[i+2],[k*s,0,k*c],uv,col);
    }
    const front=ring(.086,r),rear=ring(.05,r);
    face(front,1,colour);
    for(let i=0;i<24;i++){
      const j=(i+1)%24,t=(i+.5)*Math.PI/12;
      batch.quad(front[i],rear[i],rear[j],front[j],[c*Math.cos(t),Math.sin(t),-s*Math.cos(t)],uv,back);
    }
    face(rear.reverse(),-1,back);
    if(inset)face(ring(.102,inset),1,paint);
  }
  for(const [x,z,a] of [[698.91,742.02,-1.463],[646.038,730.362,2.08]]){
    const y=pole(x,z,2.228,'#3e7f73');
    driveMirror(W.buf('metal',x,z),x,y+2.082,z,a);
  }
  // The 2017 eastbound view puts a red 20 above a blue arrow. The
  // reverse view shows two dark discs just beyond the last parked car.
  {
    const [x,z]=drive.point(29.7,4.42),y=pole(x,z,2.94),a=-1.63;
    const c=Math.cos(a),s=Math.sin(a),n=[s,0,c],b=W.buf('plain',x,z);
    const p=(u,h,d=.119)=>[x+c*u+s*d,y+h,z-s*u+c*d];
    const ink=[.016,.018,.022],white=[.92,.91,.89];
    const back=[.117,.169,.163];
    disc(x,z,y+2.068,a,.345,[.014,.084,.391],back);
    disc(x,z,y+2.803,a,.345,[.515,.022,.018],back,.293,white);
    for(const [i,num] of [2,0].entries())
      digit(b,num,(u,v)=>p((i-.5)*.182+u*.212,2.803+v*.315),ink,n);
    b.quad(p(-.03,1.872),p(.03,1.872),p(.03,2.207),p(-.03,2.207),n,uv,white);
    for(const d of [-1,1]){
      const q=[p(0,2.206),p(d*.161,2.047),p(d*.161,2.13),p(0,2.289)];
      b.quad(...(d<0?q.reverse():q),n,uv,white);
    }
  }
  const [x,z]=upper.point(124.926,3.591),y=pole(x,z,3.19);
  // Align the backing and the crossbar with the face in the sign's local frame.
  const c=Math.cos(.434),s=Math.sin(.434);
  box('metal',x-.57*c,y+3.103,z+.57*s,1.146,.071,.062,dark,.434);
  box('metal',x-.592*c,y+2.02,z+.592*s,1.079,1.079,.046,'#545955',.434);
  sign('',x-.592*c+.026*s,y+2.56,z+.592*s+.026*c,.434,1.079,1.079,{draw:schoolSign,pixelsPerMetre:compact?93:148,glow:.04});
  const [X,Z]=upper.point(140.168,-3.438),Y=pole(X,Z,2.22);
  disc(X,Z,Y+2.335,.528,.372,[.608,.028,.017],[.336,.349,.344]);
  box('plain',X+.053,Y+2.275,Z+.091,.558,.118,.026,'#f2eddf',.528);
  driveFittings(W);
  const [A,B]=upper.point(124.07,3.598),g=ground(A,B);
  // Open bin beside the school warning. The inner wall ends at a
  // recessed liner. The outer shell meets the ground without a base cap.
  const bin=W.buf('metal',A,B),sand=W.lin('#b5a479'),inside=W.lin('#393532');
  const ring=(r,h)=>Array.from({length:12},(_,i)=>{
    const a=i*Math.PI/6;
    return [A+r*Math.sin(a),g+h,B+r*Math.cos(a)];
  });
  const bottom=ring(.27,-.04),rim=ring(.287,.853),lip=ring(.25,.853),liner=ring(.25,.693);
  for(let i=0;i<12;i++){
    const j=(i+1)%12,t=(i+.5)*Math.PI/6,u=Math.sin(t),v=Math.cos(t);
    bin.quad(bottom[i],bottom[j],rim[j],rim[i],[u,-.021,v],uv,sand);
    bin.quad(rim[i],rim[j],lip[j],lip[i],up,uv,[.61,.56,.41]);
    bin.quad(lip[i],lip[j],liner[j],liner[i],[-u,0,-v],uv,inside);
  }
  for(let i=1;i<10;i+=2)bin.quad(liner[0],liner[i],liner[i+1],liner[i+2],up,uv,inside);
  solid(A,B,.519,.519);
  for(const [frame,a,b] of [[drive,17.896,6.646],[drive,27.551,6.047],[drive,31.953,-5.417],
    [drive,43.199,3.725],[drive,51.673,-4.514],[drive,58.768,6.696],[drive,66.499,5.263],
    [upper,122.862,6.388],[upper,134.761,-4.029],[upper,143.557,-3.689],
    [upper,145.862,6.287],[upper,154.356,6.143],[upper,161.359,6.02]])globe(W,...frame.point(a,b));
  for(const s of [46.24,63.68]){
    const [x,z]=drive.point(s,-4.014),y=ground(x,z);
    for(const [h,w,H,c] of [[-.2,.72,.49,'#a49f90'],[.28,.594,1.279,cream],
      [.561,.679,.077,'#9d9587'],[1.51,.779,.173,'#cbc5b5'],[1.678,.841,.111,cream]]){
      box('plain',x,y+h,z,w,H,w,c);
    }
    solid(x,z,.736,.736);
    items.push({x:x+.739,z:z+.491,k:2,s:1.919,c:[1.326,1.13,.654]});
  }
}

export function yihuLink(W,compact){
  pavement(W,compact);
  const items=[];
  yihuGarage(W,items,compact);
  booth(W);
  roadKit(W,items,compact);
  borders(W,items);
  return items;
}

// The two green notice cases at the lake end share a white hood. Their
// sheets are visible at street level but the fine print is unreadable.
function notices({ground,box,solid,buf,lin}){
  const [x,z]=drive.point(9.071,6.372),y=ground(x,z),yaw=-.583;
  const part=(u,h,d,w,H,D,c)=>box('metal',x+u*Math.cos(yaw)+d*Math.sin(yaw),y+h,
    z-u*Math.sin(yaw)+d*Math.cos(yaw),w,H,D,c,yaw);
  const B=buf('metal',x,z),S=Math.sin(yaw),C=Math.cos(yaw);
  // Paper and printed panels lie on the case face, in three thin layers.
  function sheet(u,h,w,H,c,d=.064){
    const p=(v,k)=>[x+v*C+d*S,y+k,z-v*S+d*C],a=u-w/2,b=u+w/2;
    B.quad(p(a,h),p(b,h),p(b,h+H),p(a,h+H),[S,0,C],uv,lin(c));
  }
  for(const u of [-.991,.991]){
    for(const a of [-.758,.758])part(u+a,-.16,0,.096,2.466,.109,'#263c32');
    part(u,.74,0,1.444,1.376,.111,'#398490');
    sheet(u,.821,1.298,1.096,u<0?'#8cbea9':'#876d56');
  }
  for(let i=0;i<5;i++){
    const u=-1.508+i*.257;
    const h=i===2?1.126:i===1?1.214:1.27;
    sheet(u,h,.25,1.908-h,i?'#dce6ee':'#e3b7ad',.069);
    for(let j=0;j<5;j++)sheet(u,1.823-j*.073,j===4?.117:.187,.014,'#919996',.074);
    if(i!==1)sheet(u,.84,.225,i===2?.27:.396,'#e6eded',.069);
  }
  sheet(.733,.83,.774,1.071,cream,.069);
  for(const u of [1.3,1.536])sheet(u,1.51,u<1.4?.263:.15,.324,'#dce6dc',.069);
  for(let i=0;i<9;i++){
    const u=.497+i%3*.236,h=.986+Math.floor(i/3)*.311;
    sheet(u,h,.207,.166,['#7f948a','#c7876a','#b5ad61','#a3afc2'][i%4],.074);
    sheet(u,h-.047,.179,.018,'#92928a',.074);
  }
  part(0,2.21,0,3.97,.136,.899,cream);solid(x,z,3.55,.18,yaw);
}

function borders(W,items){
  const {ground,buf}=W;
  notices(W);
  // Sloped kerbstones and matching planting on the north side of
  // the drive. Follow each change of direction in the paving.
  function border(frame,a,b,d,green=true){
    const B=buf('kerb',...frame.point(a,d)),side=Math.sign(d);
    const spans=[a,...frame.spans.map(t=>t.s).filter(s=>s>a&&s<b),b];
    function row(s){
      const [x,z]=frame.point(s,d),[X,Z]=frame.point(s,d+side*.14);
      return [[x,ground(x,z)-.04,z],[x,ground(x,z)+.207,z],[X,ground(X,Z)+.207,Z],[X,ground(X,Z)-.056,Z]];
    }
    let start=row(a);
    for(let k=1;k<spans.length;k++){
      const l=spans[k-1],r=spans[k],n=Math.ceil((r-l)/.937);
      for(let i=1;i<=n;i++){
        const end=row(l+(r-l)*i/n),t=frame.span(l+(r-l)*(i-.5)/n);
        for(let j=0;j<3;j++){
          const m=side*(j-1),normal=m?[m*t.v,0,-m*t.u]:up;
          const q=[start[j],end[j],end[j+1],start[j+1]];
          B.quad(...(side>0?q:q.reverse()),normal,uv,m?[.276,.252,.208]:[.539,.51,.427]);
        }
        start=end;
      }
    }
    if(green)for(let s=a+.61;s<=b-.26;s+=1.008){
      const [x,z]=frame.point(s,d+side*(1.076+.135*Math.sin(s)));
      items.push({x,z,k:2,azimuth:s,s:1.194+.173*Math.cos(s),c:s%4<.4?[.895,.565,.384]:[.747,1.068,.538]});
    }
  }
  for(const [a,b,d] of [[10.13,29.56,5.78],[29.56,43.11,3.017],[43.11,50.79,5.973],
    [50.79,55.24,3.017],[55.24,64.63,5.75],[64.63,66,3.017],
    [12.93,mouth[0],-3.017],[mouth[1],34.85,-3.017],[43.92,52.77,-3.017]])border(drive,a,b,d);
  for(const d of [-1,1])for(let s=2.1;s<gardenLength;s+=1.06){
    const [x,z]=gardenWalk.point(s,d*1.78);
    items.push({x,z,k:2,s:1.01+.12*Math.sin(s),azimuth:s,c:[.68,1.026,.54]});
  }
  border(upper,140.04,166.664,5.636);
  border(upper,134.425,147.021,-3.018);
  border(upper,129.332,132.211,-6.99,false);
  for(const [frame,s,d,k,size] of [
    [drive,14.39,-6.808,1,1.12],[drive,16.47,-6.957,1,1.09],[drive,32.43,-5.56,0,.871],
    [drive,38.174,-10.625,1,1.136],[drive,44.146,-8.317,1,.977],
    [drive,16.324,8.199,0,1.154],[drive,25.712,8.481,1,1.14],[drive,30.584,6.412,1,1.06],
    [drive,37.481,6.552,0,.915],[drive,47.271,8.293,0,.95],[drive,53.47,6.666,0,.874],
    [drive,64.124,8.248,1,.972],[drive,69.356,6.114,0,.97],
    [upper,126.839,6.622,0,.935],[upper,133.331,-6.115,0,.955],
    [upper,145.371,-5.64,0,.925],[upper,151.56,7.36,0,.979]
  ]){
    const [x,z]=frame.point(s,d);
    items.push({x,z,k,s:size,crown:k?0:1,stretch:1.07,azimuth:x+z});
  }
  for(let s=122.9;s<=127.27;s+=.97){
    const [x,z]=upper.point(s,5.386);
    items.push({x,z,k:2,s:1.218,c:[.84,.22,.33]});
  }
}
