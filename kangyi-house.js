// 康怡雅园. See docs/kangyi-villas-evidence.md for the three house types.
// Each roof covers a distinct part of the upper floor. The rear rectangle
// runs the width of the lot. The short front return can sit inboard.
import {cornerBalcony} from './kornville-corner.js';
export function kangyiPlan({width:w,depth:d,variant,mirror:m,index,row}){
  const rear=Math.min(w-.22,d*(variant===177?.64:variant===234?.60:.57));
  const wing=w*(variant===177?.45:variant===234?.50:.48);
  const aligned=(row==='A'&&index<28)||(row==='C'&&index!==77);
  const inset=!aligned&&variant!==260&&row!=='outer'&&row!=='inner'&&index%3===1?.16*w:0;
  return [{u:0,v:(rear-d)/2,w,d:rear},
    {u:m*((w-wing)/2-inset),v:(rear-.26)/2,w:wing,d:d-rear-.26}];
}
export const kangyiDoor=()=>0;

export function kangyiHouse({block,quad,windowBay,lin,ball,point},site,compact=false){
  const {width:w,depth:d,foundation,mirror:m,index:i,seed}=site;
  const [rear,wing]=kangyiPlan(site);
  const a=w/2,b=d/2,join=rear.d-b,outer=b-.26;
  const wingL=m*wing.u-wing.w/2,wingR=wingL+wing.w;
  const stone=lin(['#c6b29d','#b6a693','#d5caba','#bda896'][seed&3]);
  const wall=lin(['#eeede8','#f5f4ef','#ebe9e1','#faf7f0'][i%4]);
  const trim=lin('#fdfbf3'),sill=lin('#d3ccbe'),shade=lin('#948573');
  const frame=i%6===3?'#5e635f':'#283435',iron=lin('#333538'),light=lin('#fff2cb');
  const oak=lin(i%3===1?'#815037':'#643d2c'),reveal=lin('#342d27');
  const box=(u,y,v,W,h,D,c,mat)=>block(m*u,y,v,W,h,D,c,mat);
  const glass=(u,y,v,W,h,n,dir=1)=>windowBay(m*u,y,v,W,h,n,frame,Math.abs(dir)===2?dir*m:dir);
  function face(points,c,mat='white',uv){
    const p=points.map(([u,y,v])=>[m*u,y,v]);
    if(m<0){p.reverse();uv?.reverse()}
    quad(mat,p,c,uv);
  }
  function panel(u,y,v,W,h,c,mat='white'){
    const l=u-W/2,r=u+W/2;
    face([[l,y,v],[r,y,v],[r,y+h,v],[l,y+h,v]],c,mat);
  }

  // The garage roof forms the lower terrace. Another setback on the
  // storey above creates the larger terrace beside the front bedroom.
  const step=-.166*w,bal=b-1.87;
  box(0,foundation,0,w,3.15-foundation,d,stone);
  box(0,foundation,0,w+.095,.115-foundation,d+.095,shade);
  box(0,3.15,rear.v,w,6.3,rear.d,wall);
  box((a+step)/2,3.15,wing.v,a-step,3.15,wing.d,wall);
  box((step-a)/2,3.15,(bal+join)/2,a+step,3.15,bal-join,wall);
  box(m*wing.u,6.30,wing.v,wing.w,3.15,wing.d,wall);
  box(0,2.9,0,w+.16,.09,d+.16,shade);
  box(0,2.99,0,w+.28,.16,d+.28,sill);
  box(0,6.08,-.13,w+.11,.077,d-.15,sill);
  box(0,6.157,-.13,w+.18,.143,d-.08,trim);
  // Project the upper deck over the front of the lower terrace.
  box((step-a)/2,6.288,(outer+bal)/2,a+step,.022,outer-bal,sill);
  glass(.317*w,.61,b,.285*w,1.86,3);
  glass(-.317*w,3.21,bal,.25*w,2.43,3);
  glass((step+a)/2,3.81,outer,(a-step)-.95,1.84,5);
  box((step+a)/2,3.22,outer+.052,.124,2.84,.135,trim);
  glass(m*wing.u,6.99,outer,wing.w-.76,1.77,3);
  glass(wingL,6.36,wing.v-.12,Math.min(2.17,wing.d-.81),2.4,3,-2);
  const exposed=wingL+a;
  glass((wingL-a)/2,6.94,join,Math.min(2.58,exposed-.82),1.83,3);
  if(a-wingR>.6)glass(wingR,7.18,wing.v,1.21,1.45,2,2);
  for(const x of [m*wing.u-wing.w/2+.125,m*wing.u+wing.w/2-.125])
    box(x,6.31,outer+.036,.215,2.98,.108,trim);

  // The dark cross-braces are thin ribbons. A short metal cap rail
  // gives each row a continuous silhouette from the street and above.
  function guard(u,v,U,V,y,pierStart=false,pierEnd=false){
    const du=U-u,dv=V-v,len=Math.hypot(du,dv),n=Math.max(1,Math.round(len/1.03));
    const pt=(t,h)=>[u+du*t,y+h,v+dv*t];
    function ribbon(t,s,h,H,r){
      face([pt(t,h-r),pt(s,H-r),pt(s,H+r),pt(t,h+r)],iron,'metal');
    }
    box((u+U)/2,y+.924,(v+V)/2,Math.abs(du)+.045,.066,Math.abs(dv)+.045,iron,'metal');
    ribbon(0,1,.091,.091,.019);
    for(let j=0;j<=n;j++){
      const t=j/n,p=.018/len;
      if(!(j===0&&pierStart||j===n&&pierEnd))face([pt(t-p,.06),pt(t+p,.06),pt(t+p,.96),pt(t-p,.96)],iron,'metal');
      if(j===n)break;
      ribbon(t,t+1/n,.096,.94,.022);
      ribbon(t,t+1/n,.94,.096,.022);
      if(compact)continue;
      const f=t+.5/n,r=.071/len;
      face([pt(f-r,.518),pt(f,.425),pt(f+r,.518),pt(f,.611)],iron,'metal');
    }
  }
  // Square shafts meet the slab and coping, so only the sides show.
  // The same cut makes the sloping iron hoods above the porch lights.
  function shaft(x,v,y,h,r,R,c,mat){
    const ring=(a,t)=>[[-a,a],[a,a],[a,-a],[-a,-a]].map(([u,w])=>[x+u,t,v+w]);
    const low=ring(r,y),high=ring(R,y+h);
    if(r!==R)face([...low].reverse(),c,mat);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      face([low[j],low[k],high[k],high[j]],c,mat);
    }
    return high;
  }
  function terrace(left,right,front,back,y){
    for(const x of [left,right]){
      shaft(x,front,y,1.05,.1055,.1055,wall,'plain');
      box(x,y+1.05,front,.27,.08,.27,trim);
      // The doorway photo shows a smaller amber globe on two terrace
      // corners. Keep these off the pier under a shade stanchion.
      if(seed%7>1&&seed%3===0&&right<.6&&x===right){
        box(x,y+1.13,front,.145,.04,.145,iron,'metal');
        ball('kyGlobe',...point(m*x,y+1.26,front),.102,'#f7d699');
      }
    }
    guard(left,front,right,front,y,true,true);
    guard(left,back,left,front,y,false,true);
    guard(right,front,right,back,y,true);
  }
  terrace(-a+.13,step-.11,b-.09,bal,3.15);
  terrace(-a+.13,wingL-.1,outer-.08,join,6.31);
  if(a-wingR>.6)terrace(wingR+.105,a-.13,outer-.08,join,6.31);

  // Ashlar porch with a shallow arch, tiled hip, paired lights and
  // recessed timber doors. Preserve clear passage through the piers.
  box(0,.015,b+.039,1.82,2.55,.078,reveal);
  for(const s of [-1,1]){
    const p=s*1.025;
    box(p,0,b+.325,.27,2.78,.65,stone);
    // The stair is narrower than the porch. Return both bases down to
    // the foundation even where the first tread is high over the lawn.
    box(p,foundation,b+.33,.335,.25-foundation,.71,sill);
    box(p,2.55,b+.34,.34,.13,.72,sill);
    // Stagger the colour of the sawn stone courses, matching the piers
    // framing the dark porch in the close street photograph.
    const hues=[.98,.88,1.08,1.02,.91,1.11,1.01,.87,.98];
    for(let j=0;j<9;j++){
      const k=hues[(j+i+s+1)%9];
      panel(p,.25+j*.253,b+.655,.268,.242,stone.map(c=>c*k),'plain');
    }
    box(p,1.84,b+.738,.14,.313,.17,iron,'metal');
    const luminous=seed%5===3?'white':'kyGlobe';
    face([[p-.037,1.894,b+.825],[p+.037,1.894,b+.825],
      [p+.054,2.115,b+.825],[p-.054,2.115,b+.825]],light,luminous);
    panel(p,1.799,b+.809,.051,.06,iron,'metal');
    const lid=shaft(p,b+.75,2.153,.084,.101,.032,iron,'metal');
    face(lid,iron,'metal');
    panel(s*.401,.096,b+.092,.781,2.235,oak);
    for(const y of [.235,1.244]){
      panel(s*.401,y,b+.102,.57,.878,reveal);
      panel(s*.401,y+.037,b+.113,.509,.802,oak);
    }
    box(s*.093,.921,b+.147,.04,.397,.112,'#d0a364','metal');
  }
  const arch=t=>[.89*t,2.30+.25*(1-t*t),b+.64];
  for(let j=0;j<8;j++){
    const l=arch(j/4-1),r=arch((j+1)/4-1);
    face([l,r,[r[0],2.804,r[2]],[l[0],2.804,l[2]]],stone);
    face([[l[0],l[1],b+.082],[r[0],r[1],b+.082],r,l],shade);
    face([l,r,[r[0],r[1]+.07,b+.65],[l[0],l[1]+.07,b+.65]],sill);
  }
  // Garage floors follow the drive independently of the porch. Take
  // the frame past the projecting stone plinth and keep a human-scale
  // head on the steepest plots rather than stretching the door indefinitely.
  const ga=-w*.317,gw=w*.305,{garageY=0}=site;
  const height=Math.min(2.60-garageY,2.92),head=garageY+height;
  box(ga,garageY-.04,b+.024,gw+.10,height+.04,.076,reveal);
  box(ga,head,b+.061,gw+.258,.153,.152,sill);
  if(i%5===2)glass(ga,garageY+.055,b+.062,gw,height-.11,4);
  else{
    const door=i%4===1?iron:sill,n=Math.round((height-.08)/.31),stepH=(height-.08)/n;
    for(let j=0;j<n;j++)panel(ga,garageY+.04+j*stepH,b+.091,gw,stepH-.021,door);
    panel(ga,garageY+.12+3*stepH,b+.114,.312,.045,reveal,'metal');
  }
  // A narrow divided fanlight fills the taller masonry band.
  if(head<2.04){
    const y=(head+2.93)/2;
    panel(ga,y-.147,b+.022,gw,.294,iron,'metal');
    for(let j=-1;j<=1;j++)panel(ga+j*gw/3,y-.115,b+.031,gw/3-.054,.23,'#465857','metal');
  }
  // The two eastern ends face the long fence by 福怡路. House axes
  // reverse on opposite sides of the back gardens.
  const east=i===97&&site.row==='D'?1:i===111&&site.row==='E'?-1:0;
  if(east)endTerrace(east,a,b,{box,glass,face,guard,trim,stone,sill,iron});
  const sideA=i===28&&site.row==='A';
  if(sideA){
    cornerBalcony(a,foundation,{box,glass,face,ball,point,trim,sill,iron});
    sideCap(1,a,box,face,stone,2.813,2.545);
  }
  const sideB=i===53&&site.row==='B';
  if(sideB){
    // Tiled cap with a gutter, covered side terrace and three pendant
    // lights behind the fourth fence bay north of the C lane.
    sideCap(1,a,box,face,stone,-.13);
    glass(a,.739,-2.268,1.37,1.52,2,2);
    box(a+.74,2.747,-2.286,.087,.09,2.589,sill);
    box(a+.452,2.727,-3.562,.612,.086,.085,sill);
    box(a+.178,foundation,-3.561,.093,2.775-foundation,.093,sill);
    for(const y of [.48,1.581,2.51])box(a+.137,y,-3.561,.17,.074,.114,trim);
    glass(a,.121,1.58,2.89,2.354,4,2);
    box(a+.83,foundation,1.651,1.66,.037-foundation,5.053,stone);
    box(a+.845,.037,1.651,1.69,.063,5.128,sill);
    const pt=(x,v,h=0)=>[a+x,3.133-.19*x+h,v];
    face([pt(0,-.956),pt(0,4.251),pt(1.824,4.251),pt(1.824,-.956)],sill,'metal');
    for(let j=0;j<=7;j++){
      const v=-.956+j*.744;
      face([pt(0,v-.026,.013),pt(0,v+.026,.013),pt(1.824,v+.026,.013),pt(1.824,v-.026,.013)],trim,'metal');
      face([pt(0,v),pt(1.824,v),pt(1.824,v,-.083),pt(0,v,-.083)],sill);
    }
    box(a+1.787,2.667,1.647,.099,.139,5.316,trim);
    box(a+1.546,2.597,1.647,.094,.264,5.128,iron,'metal');
    for(const v of [-.778,4.033])box(a+1.546,.1,v,.112,2.534,.112,iron,'metal');
    for(const v of [2.1,2.493,2.886]){
      const u=a+1.546;
      box(u,2.381,v,.03,.235,.03,iron,'metal');
      ball('white',...point(m*u,2.314,v),.152,'#ae241a');
      ball('kyGlobe',...point(m*(u+.118),2.314,v),.066,'#ffdf99');
      for(const y of [2.155,2.439])box(u,y,v,.148,.039,.148,'#b8893a','metal');
      box(u,2.013,v,.049,.142,.049,'#a73124');
    }
  }
  if(i===77&&site.row==='C'){
    // Paired side window and gutter visible behind the closed gate.
    // Only the short clay eyebrow repeats on this smaller house.
    glass(-a,.82,.607,1.477,1.447,2,-2);
    sideCap(-1,a,box,face,stone,-.526);
    box(-a-.196,2.768,.015,.084,.077,3.196,sill);
    box(-a-.196,2.754,-1.553,.406,.081,.083,sill);
    box(-a-.163,foundation,1.61,.088,2.85-foundation,.088,sill);
    for(const y of [.5,1.76,2.63])box(-a-.135,y,1.61,.151,.087,.136,trim);
  }
  // Garden elevations and service flanks. Keep the tall side walls
  // largely unbroken apart from stair lights, pipes and AC brackets.
  for(let j=0;j<3;j++){
    const y=3.15*j;
    glass(.218*w,y+(j?.72:.066),-b,.35*w,j?1.75:2.43,4,-1);
    glass(-.242*w,y+.76,-b,.237*w,1.69,3,-1);
    if(east!==-1)glass(-a,y+.73,-d*.267,.73,1.74,1,-2);
    if(sideB&&j===0||sideA&&j<2)continue;
    glass(a,y+1.22,-d*.065,.532,.583,1,2);
    const v=-d*.345;
    box(a+.172,y+1.579,v,.344,.083,.835,sill);
    box(a+.176,y+1.662,v,.27,.523,.727,trim);
    if(!compact)for(let k=0;k<5;k++){
      const h=y+1.74+k*.079;
      face([[a+.313,h,v+.28],[a+.313,h,v-.28],[a+.313,h+.034,v-.28],[a+.313,h+.034,v+.28]],shade);
    }
  }
  for(const s of [-1,1])box(s*(a-.137),.08,-b-.125,.081,9.25,.081,sill);
}

// The orange awnings flank the gap between the last two homes.
// Keep the cross-braced balcony over the paired casements and put
// the light rear canopy on E only. See docs/kornville-north.md.
function endTerrace(e,a,b,{box,glass,face,guard,trim,stone,sill,iron}){
  const side=(x,y,v,w,h,d,c=trim,mat)=>box(e*(a+x),y,v,w,h,d,c,mat);
  const casement=(y,v,w,h,n)=>glass(e*a,y,v,w,h,n,2*e);
  const l=-.96,r=2.741,t=e*(a+.73);
  casement(.763,.861,1.34,1.568,2);
  casement(.977,-2.127,.705,1.238,1);
  casement(3.218,.19,1.78,2.338,3);
  side(.393,2.959,(l+r)/2,.861,.193,r-l+.178,sill);
  side(.795,3.062,(l+r)/2,.094,.102,r-l+.18);
  guard(t,l,t,r,3.15);
  for(const v of [l,r]){
    guard(e*a,v,t,v,3.15);
    side(.73,3.153,v,.093,.998,.096,iron,'metal');
  }
  if(e>0)casement(6.855,.038,.811,1.43,2);
  sideCap(e,a,box,face,stone);
  if(e>0)return;

  // The pale sheet spans the back windows. Its estimated wall
  // brackets leave the passage and low hedges underneath clear.
  const y=2.86,v=-b-2.306,L=a-.149;
  const top=(u,k,h=0)=>[u,y+k*.273+h,v+k*2.317];
  face([top(-L,0),top(-L,1),top(L,1),top(L,0)],[.47,.561,.447],'metal');
  box(0,y-.129,v,L*2+.075,.131,.094,sill);
  for(let i=0;i<=8;i++){
    const u=(i/4-1)*L;
    face([top(u-.037,0,.009),top(u-.037,1,.009),top(u+.037,1,.009),top(u+.037,0,.009)],trim,'metal');
    if(i%4===0)for(const side of [-.052,.052]){
      const X=u+side;
      face([top(X,0),top(X,0,-.108),top(X,1,-.329),top(X,1)],sill);
    }
  }
}

// Hipped tile cap over the smaller side opening.
function sideCap(e,a,box,face,stone,shift=0,depth=.754){
  // On A the tiled hip sits out over the leading edge of the porch.
  const pt=(x,v,y)=>[e*(a+x*depth/.754),y,v+shift];
  const A=pt(0,-3.44,2.919),B=pt(.754,-3.44,2.919),C=pt(.754,-.873,2.919),D=pt(0,-.873,2.919);
  const p=pt(0,-2.799,3.304),q=pt(0,-1.51,3.304);
  const cap=(P,uv)=>face(e>0?P:P.toReversed(),[1.07,.74,.608],'tile',e>0?uv:uv.toReversed());
  box(e*(a+depth/2-.028),2.784,-2.156+shift,depth-.03,.145,2.506,stone);
  cap([B,p,q,C],[[.03,0],[.284,.34],[.796,.34],[1.05,0]]);
  cap([A,p,B,A],[[0,0],[0,.31],[.299,0],[0,0]]);
  cap([C,q,D,C],[[.299,0],[0,.31],[0,0],[.299,0]]);
}
