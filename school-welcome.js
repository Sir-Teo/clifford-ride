// The back-to-school gallery, August 2022, and the International Showcase
// guidance booth. See docs/school-welcome.md for the different event dates.
import {pi,pearl,steel,ink} from './school-fittings.js';
const navy='#283658',gold='#f5c34e';
const paints=['#ef4278','#2795db','#f9974e','#34b67b','#b48be7',gold];

// Short strokes on a 6 by 9 grid keep the display legible without adding
// another hall texture. Coordinates start at the bottom left of each letter.
const letters={
  A:'003960 1454',B:'00094968664505 054564615000',
  C:'6859190702105061',D:'00093968623000',
  E:'69090060 0555',G:'68491907021050616434',H:'0009 0565 6069',
  I:'0969 3930 0060',K:'0009 690460',L:'090060',M:'0009346960',
  N:'00096069',O:'105062675919070210',P:'00094968664404',
  S:'68591907061545546261501001',T:'0969 3930',U:'090210506269',
  W:'0910355069',Y:'093469 3430',
  '0':'105062675919070210','1':'183930 1060','2':'0819596765340060',
  '3':'095967554562501000 1545','7':'096920','8':'154566685919070515031050626445',
  '9':'10506267591907051565','6':'685919070210506264551505'
};

// A small, flat drawing in a vertical plane. A positive horizontal
// displacement follows the viewer's right, whichever wall it hangs on.
function paper(W,x,z,yaw){
  const nx=Math.sin(yaw),nz=Math.cos(yaw),face=W.buf('plain');
  const point=(u,y,d)=>[x+u*nz+d*nx,y,z-u*nx+d*nz];
  function shape(points,c,d){
    const start=face.nv,col=W.lin(c);
    for(const [u,y] of points)face.v(...point(u,y,d),nx,0,nz,0,0,...col);
    for(let i=2;i<points.length;i++)face.tri(start,start+i-1,start+i);
  }
  const rect=(u,y,w,h,c,d)=>W.panel('plain',...point(u,y,d),w,h,yaw,c);
  function dot(u,y,r,c,d,n=10){
    const p=[];
    for(let i=0;i<n;i++)p.push([u+r*Math.cos(i*2*pi/n),y+r*Math.sin(i*2*pi/n)]);
    shape(p,c,d);
  }
  function stroke(u,y,U,Y,w,c,d){
    const du=U-u,dv=Y-y,a=w*.5/Math.hypot(du,dv),l=du*a,h=dv*a;
    shape([[u+h-l*.37,y-l-h*.37],[U+h+l*.37,Y-l+h*.37],
      [U-h+l*.37,Y+l+h*.37],[u-h-l*.37,y+l-h*.37]],c,d);
  }
  function title(text,u,y,w,h,weight,col,d){
    const pitch=w/text.length;
    for(const [i,ch] of Array.from(text).entries()){
      if(ch===' ')continue;
      const l=u-w/2+(i+.145)*pitch;
      const c=Array.isArray(col)?col[i%col.length]:col;
      for(const line of letters[ch].split(' ')){
        for(let j=2;j<line.length;j+=2){
          const a=k=>l+Number(line[k])*pitch*.71/6,b=k=>y+Number(line[k])*h/9;
          stroke(a(j-2),b(j-1),a(j),b(j+1),weight,c,d);
        }
      }
    }
  }
  return {dot,shape,stroke,rect,title};
}

function welcome(W){
  const x=4.284,z=-5.49;
  const {shape,rect,title,stroke,dot}=paper(W,x,z,-pi/2);
  // Wire mesh surrounds a black illustrated sheet. Leave the five
  // GRADE cards and the plaque at the edge of 105 fully exposed.
  W.box('plain',x+.06,.606,z,.11,1.954,1.833,'#b6c4c0');
  for(let j=-9;j<=9;j++)rect(j*.095,.645,.008,1.86,pearl,.002);
  for(let j=0;j<19;j++)rect(0,.671+j*.098,1.772,.008,pearl,.003);
  rect(0,.682,1.54,1.807,'#151c31',.008);
  title('WELCOME',0,2.026,.91,.17,.018,pearl,.015);
  title('BACK',0,1.535,.953,.355,.058,paints,.023);
  title('TO SCHOOL',0,1.081,1.343,.245,.028,paints.slice(1),.023);
  // Bunting, crayons, the small globe at left and a stack of books.
  for(let i=0;i<11;i++){
    const x=(i-5)*.137,h=2.394-.003*i*(10-i);
    shape([[x-.056,h],[x,h-.096],[x+.056,h]],paints[i%6],.014);
    const u=(i-5)*.124;
    rect(u,.694,.098,.12+.04*(i%3),paints[(i+2)%6],.014);
    shape([[u-.049,.814+.04*(i%3)],[u,.908+.04*(i%3)],[u+.049,.814+.04*(i%3)]],'#e0bb85',.014);
  }
  dot(-.631,1.687,.105,'#67b9e1',.016,18);
  dot(-.65,1.73,.042,'#54b386',.019,6);
  dot(-.599,1.66,.039,'#7ed19a',.019,6);
  stroke(-.647,1.578,-.647,1.522,.021,gold,.016);
  rect(-.647,1.514,.114,.023,gold,.016);
  for(let i=0;i<4;i++){
    const u=.624+.019*(i%2),y=1.53+.065*i;
    rect(u,y,.176,.058,paints[(i+2)%6],.015);
    rect(u+.012,y+.009,.143,.039,pearl,.018);
  }
  for(const k of [-1,1])for(let j=0;j<3;j++){
    const y=1.976+j*.083,u=(.537+.071*(j%2))*k;
    stroke(u-.019,y,u+.019,y,.01,gold,.016);
    stroke(u,y-.019,u,y+.019,.01,gold,.016);
  }
}

// Two faces and a dark rounded case project perpendicular to the glazing.
function clock(W){
  const x=.739,z=-1.193,y=2.56,r=.263;
  W.box('metal',.271,y-.099,z,.138,.197,.132,ink);
  W.box('metal',.415,y-.034,z,.222,.068,.086,ink);
  for(const sign of [-1,1]){
    const {dot,stroke}=paper(W,x,z,sign<0?pi:0);
    dot(0,y,r,'#273643',.055,36);
    dot(0,y,.231,'#e8e4ce',.058,36);
    const hand=(angle,a,b,w,c,d)=>stroke(a*Math.sin(angle),y+a*Math.cos(angle),
      b*Math.sin(angle),y+b*Math.cos(angle),w,c,d);
    for(let i=0;i<60;i++)
      hand(i*pi/30,i%5?.206:.178,.218,i%5?.0037:.009,ink,.061);
    hand(9.25*pi/6,-.022,.115,.019,ink,.064);
    hand(pi/2,-.024,.168,.012,ink,.067);
    hand(3.75,-.031,.166,.005,'#d34935',.07);
    dot(0,y,.018,ink,.074);
  }
  const shell=W.buf('metal');
  for(let i=0;i<36;i++){
    const p=(k,a)=>[x+r*Math.sin(k*pi/18),y+r*Math.cos(k*pi/18),z+a*.055];
    const h=(i+.5)*pi/18;
    shell.quad(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),
      [Math.sin(h),Math.cos(h),0],[[0,0],[1,0],[1,1],[0,1]],W.lin('#25303a'));
  }
}

function timetable(W,crop,rooms){
  const {box,panel}=W,x=.58,z=-2.73;
  const {dot,rect,title}=paper(W,x,z,pi/2);
  for(const k of [-1,1]){
    const u=z+k*.611;
    box('metal',x,.059,u,.03,1.938,.04,steel);
    box('metal',x,.047,u,.536,.041,.048,ink);
    for(const side of [-1,1])
      box('plain',x+side*.196,.007,u,.067,.054,.051,ink);
  }
  box('metal',x,.69,z,.054,1.397,1.284,steel);
  rect(0,.718,1.238,1.34,pearl,.032);
  title('OPEN DAY',0,1.856,.794,.125,.016,navy,.039);
  // The photograph shows class rosters. Use the four current programme
  // doors instead, keeping the same blue stock and coloured magnets.
  for(let i=0;i<rooms.length;i++){
    const u=(i%2-.5)*.536,y=1.32-Math.floor(i/2)*.507;
    rect(u+.009,y-.009,.467,.451,'#a8b9c4',.04);
    rect(u,y,.467,.451,'#c3e4ef',.046);
    panel('exhibit',x+.052,y+.089,z-u,.37,.241,pi/2,pearl,crop(i*255,0,252,222));
    // The school photo shows a high central magnet on each sheet
    // and a contrasting lower one on the first pair.
    const magnet=(a,b,c)=>{
      dot(a+.006,b-.01,.032,'#8c9999',.051);
      dot(a,b,.03,c,.056);
      dot(a-.007,b+.009,.008,pearl,.059,6);
    };
    magnet(u+.045,y+.406,paints[[1,0,5,3][i]]);
    if(i<2)magnet(u+(i?.041:-.037),y+.046,paints[3-i]);
  }
  box('metal',x+.064,.695,z,.102,.026,1.217,steel);
  for(let i=0;i<3;i++)box('plain',x+.087,.726,z-.35+i*.136,.019,.017,.106,paints[i]);
}

function guidance(W,crop){
  const z=-8.17,x=4.202,desk=x-.481;
  const {rect,title}=paper(W,x,z,-pi/2);
  W.box('plain',x+.036,.932,z,.071,1.493,2.592,'#faf9f1');
  title('GUIDANCE',0,2.207,1.021,.123,.017,navy,.008);
  rect(0,.954,2.56,.063,navy,.005);
  rect(0,1.018,2.56,.014,gold,.005);
  // Group the earlier years as in the placement photograph. The
  // coloured marks below stand in for the small institutional badges.
  for(let i=0;i<8;i++){
    const u=(i-3.5)*.311;
    rect(u,2.024,.299,.097,navy,.006);
    title(i?String(2016+i):'2003 2016',u,2.046,i?.146:.265,.053,.006,pearl,.012);
    if(!i)rect(u,2.07,.022,.006,pearl,.012);
    for(let j=0;j<10;j++){
      const y=1.059+j*.095;
      rect(u,y,.298,.004,'#99a8b1',.006);
      rect(u-.119,y+.023,.039,.044,paints[(i+3*j)%6],.006);
      const w=.128+.013*((j*7+i*3)%6);
      rect(u-.087+w/2,y+.054,w,.01,navy,.006);
      rect(u-.087+w*.31,y+.029,w*.62,.007,j%3?'#b87769':ink,.006);
    }
  }
  for(let i=0;i<2;i++){
    const v=z+(i-.5)*1.206;
    W.box('plain',desk,.721,v,.717,.059,1.196,'#ebe4d5');
    W.box('metal',desk,.683,v,.641,.042,1.134,ink);
    for(const k of [-1,1])for(const s of [-1,1])
      W.box('metal',desk+k*.278,0,v+s*.511,.044,.697,.044,'#434958');
    // Uneven stacks of folded leaflets, with a coloured spine and a
    // landscape illustration rotated to face a visitor in the hall.
    for(let j=0;j<3;j++)for(let k=0;k<2;k++){
      const X=desk+(k-.5)*.321,Z=v+(j-1)*.362;
      const h=.018+.009*((j+2*i+k)%4);
      W.box('plain',X,.78,Z,.269,h,.191,pearl);
      const [a,b,c,d]=crop((i*4+j+k)*128,404+156*k,126,154);
      W.plane('exhibit',X,.784+h,Z,.257,.186,pearl,[b,c,d,a]);
      W.box('plain',X,.781,Z-.098,.271,h+.004,.011,paints[(3*i+2*j+k)%6]);
    }
  }
}

export function welcomeHall(W,crop,rooms){
  welcome(W);
  timetable(W,crop,rooms);
  clock(W);
  guidance(W,crop);
}
