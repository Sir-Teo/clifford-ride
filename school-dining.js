// Sports day, 03:42–04:45. Local room axes, inferred floor plan and exit.
// The gallery's backless benches remain in school-cafeteria.js.
import {turned} from './school-details.js';
import {DoubleSide} from './lib/three.module.min.js';

export const diningViews=[
  [4.982,1.094,17.43,356.4,-3.85,42.5],
  [6.082,1.126,13.58,304,-.9,32],
  [6.01,1.157,14.716,246,-18,31],
  [-4.91,1.48,8.98,233,-8,59],
  [-6.31,1.68,1.16,128,-9,62],
  [0,1.63,14.87,0,-6,64]
];

const pi=Math.PI,sides=[-1,1],uv=[[0,0],[1,0],[1,1],[0,1]];
const rows=[-4.92,-2.38,2.38,4.92],runs=[4.72,12.995];
const tops=rows.flatMap(x=>runs.map(z=>[x,z]));
const trays=[[5.095,14.965,true],[4.749,14.26,true],[2.566,5.88,false],[-2.206,9.999,true],[-4.703,3.895,false]];
const columnStations=[1.721,9.959,15.836];
const bays=[1.85,5.55,9.25,12.95,16.65];
const ivory='#f8f2e6',frame='#8a9598',dark='#282c30',steel='#bdc4c6';
const standX=-7.302,standZ=9.499,bandX=5.127,bandZ=15.427,bottleX=5.061,bottleZ=15.722;

// Nine places on each side of each run. Keep the central and window-side
// aisles open and leave a cross aisle by the middle pair of columns.
const seatZ=(z,i)=>z+(i-4)*.72;
const cupZ=(z,i)=>z+(i-1.5)*1.64;
// Use the open gaps between runs before turning towards the door.
export function diningExit(x,z){
  const a=Math.abs(x);
  if(a<.49)return;
  // Clear the pillar tips and the serving counter before crossing.
  if(a<1.96&&a>1.45){
    if(z>=1.17&&z<1.44)return [x,.73];
    if(z>9.4&&z<9.68)return [x,8.86];
    if(z>16.26&&z<16.52)return [x,17.41];
  }
  if(z>16.52)return [0,z>17.92?z:17.41];
  if(z<1.17)return z<.36?[x,.73]:[0,.73];
  if(z>8.2&&z<9.4)return [0,x< -7?z:8.86];
  if(a<1.96)return [0,z];
  const aisle=a<4.83?Math.sign(x)*3.65:x<0?-6.21:6.44;
  if(Math.abs(x-aisle)>.104)return [aisle,z];
  return [x,z<8.24?8.86:17.41];
}

function finishes({art,compact,plane}){
  function pool(g,x,y,w,h,c){
    g.save();g.translate(x,y);g.scale(w,h);
    const a=g.createRadialGradient(0,0,0,0,0,1);
    a.addColorStop(0,c);a.addColorStop(.3,c);a.addColorStop(1,c.slice(0,7)+'00');
    g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
  }
  art('diningFloor',compact?620:992,compact?740:1184,(g,w,h)=>{
    g.scale(w/15.5,h/18.5);g.translate(7.75,0);
    g.fillStyle='#948e82';g.fillRect(-7.75,0,15.5,18.5);
    for(let i=-13;i<13;i++)for(let j=0;j<31;j++){
      g.fillStyle=['#e3e1d9','#dad8d2','#dfddd5'][Math.abs(i*31+j*7+i*j)%3];
      g.fillRect(i*.6,j*.6,.592,.592);
    }
    for(const s of sides){
      pool(g,7.72*s,9.25,1.39,21,'#503d2f64');
      pool(g,0,9.25+s*9.28,17,.719,'#503d2f50');
      for(const z of columnStations)pool(g,1.117*s,z,.784,.758,'#4e3c2d92');
    }
    for(const z of bays)pool(g,6.91,z,4.49,2.074,'#f3fcffbf');
    for(const x of rows)for(const z of runs){
      pool(g,x,z,1.221,4.042,'#46332972');
      for(let i=0;i<9;i++)for(const s of sides){
        const u=x+s*.584,v=seatZ(z,i);
        pool(g,u,v,.438,.443,'#241f2056');
        for(const a of sides)for(const b of sides)pool(g,u+.186*a,v+.166*b,.084,.094,'#34221b89');
      }
    }
    for(const z of [3.11,6.48,11.422,15.378])pool(g,-7.35,z,.888,2.345,'#28343a91');
    pool(g,-7.337,7.10,.504,.43,'#2c2d399c');
    pool(g,standX,standZ-.26,.59,1.11,'#30262277');
    for(const s of sides)for(const t of sides)pool(g,standX+s*.267,standZ+t*.41,.101,.096,'#21191693');
  });
  plane('diningFloor',0,0,9.25,15.5,18.5);
  // One strip per tabletop. The dark stroke at a tray's foot softens
  // toward the aisle while the window edge picks up a cool reflection.
  art('ash',compact?648:972,compact?640:960,(g,w,h)=>{
    g.scale(w/648,h/640);
    for(const [x,z] of tops){
      const a=g.createLinearGradient(0,0,0,80);
      for(const [v,c] of [[0,'#c9b297'],[.08,'#f8e9d8'],[.24,'#e9d7c0'],[.83,'#f2e1cc'],[1,'#d8b895']])a.addColorStop(v,c);
      g.fillStyle=a;g.fillRect(0,0,648,80);
      for(let i=0;i<320;i++){
        g.fillStyle=i%2?'#e2b48724':'#fff9e815';g.fillRect(i*811%648,(i*9.12)%80,28+.2*i,.29);
      }
      for(const i of [162,324,486]){
        g.fillStyle='#7c665659';g.fillRect(i-.56,0,1.12,80);
        g.fillStyle='#fff8e791';g.fillRect(i+.56,0,.71,80);
      }
      for(let i=0;i<4;i++)pool(g,324+100*cupZ(0,i),40,10,7,'#47341fa7');
      if(x===rows[3]&&z===runs[1]){
        const spot=(X,Z,w,h)=>pool(g,324+100*(Z-z),40-100*(X-x),w,h,'#34232199');
        for(const s of sides)spot(bandX+s*.079,bandZ,7,5);
        spot(bandX,bandZ+.119,9,12);
        spot(bottleX,bottleZ,7,9);
      }
      for(const [X,Z,milk] of trays)if(Math.abs(x-X)<.4&&Math.abs(z-Z)<3.24){
        const u=324+100*(Z-z),v=40-100*(X-x);
        g.save();g.shadowBlur=w*.007;g.shadowColor='#432f19';g.fillStyle='#654b3d';
        g.fillRect(u-21,v-14,42,29);
        if(milk)g.fillRect(u+25,v-9,8,7);
        g.restore();
      }
      g.translate(0,80);
    }
  });
}

// A continuous pressed shell curls upward from the front lip into a
// rounded backrest. Share vertices along both curves for a soft reflection.
function chairs({mats,buf,beam,V,lin}){
  const plastic=mats.shell=mats.metal.clone();
  plastic.side=DoubleSide;plastic.shininess=34;plastic.specular.setHex(0x656e73);
  const shell=buf('shell');
  const path=[[-.202,.409,.157],[-.19,.438,.196],[-.109,.444,.208],[.079,.421,.208],
    [.154,.44,.193],[.186,.505,.171],[.189,.582,.169],[.184,.687,.202],[.209,.793,.208],
    [.214,.821,.182],[.228,.824,.172]];
  const across=[-1,-.82,0,.82,1],colours=['#425b70','#542d2b','#483033','#506c7b','#4a5053'].map(lin);
  function seat(X,Z,s,angle,col,rise=0){
    const c=Math.cos(angle),d=Math.sin(angle);
    const point=(u,y,v)=>V(X+s*c*u+d*v,y+rise,Z+c*v-s*d*u);
    for(let j=0;j<path.length;j++){
      // The straight lower back needs no intermediate ring. Keep its
      // profile sample for the normals on the two adjoining curves.
      if(j===6)continue;
      const [u,y,w]=path[j],a=path[Math.max(j-1,0)],b=path[Math.min(j+1,path.length-1)];
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(a[1]-b[1])/len,ny=(b[0]-a[0])/len;
      for(const [k,t] of across.entries()){
        const bow=t*t,nz=-t*(j>4?.31:.16),q=1/Math.hypot(1,nz);
        const p=point(u+bow*(j>4?-.032:.009),y+bow*(j>7?-.017:.018),w*t);
        const light=(j<5?.71:.91)+(j===9?.38:.1*bow);
        const sheen=(j===9?.28:j===8?.105:j===7?.061:.008)*(1-.68*bow);
        const h=shell.v(p.x,p.y,p.z,(nx*s*c+nz*d)*q,ny*q,(nz*c-nx*s*d)*q,0,0,
          col[0]*light+sheen*.32,col[1]*light+sheen*.73,col[2]*light+sheen);
        if(k&&j)shell.tri(h-6,h-5,h,h-6,h,h-1);
      }
    }
    // Stacking legs straddle the shell beneath and have exposed feet.
    const wide=rise>0,foot=wide ? .254 : .169,knee=wide ? .22 : .145,half=wide ? .231 : .171;
    for(const a of sides)for(const b of sides)
      beam('metal',point(.19*a,-.003,foot*b),point(.128*a,.392,knee*b),.021,.022,dark,!wide);
    beam('metal',point(0,.39,-half),point(0,.39,half),.285,.038,dark);
  }
  // Photo 3 shows navy shells. Keep the mixed window tables in the film.
  const navy=lin('#1c3765');
  let index=0;
  for(const x of rows)for(const z of runs)for(let i=0;i<9;i++)for(const s of sides){
    const n=index++;
    seat(x+s*(.581+.03*Math.cos(3*n)),seatZ(z,i)+.019*Math.cos(7*n),s,
      .065*Math.sin(11*n),Math.abs(x)<3?navy:colours[(n*7+(i%3))%colours.length]);
  }
  seat(standX,standZ-.689,1,1.485,colours[4]);
  // Photo 3, left edge. Nest the spare chairs beside the tiled pier,
  // each back just ahead of the one underneath.
  for(let i=0;i<6;i++)seat(-7.422+i*.036,7.10,-1,0,navy,i*.083);
}

// Uneven highlights wrap around a tapered steel tumbler. A pair of
// folded white slips project just beyond the rolled lip at 04:42.
function tumbler({buf,lin},x,z){
  const b=buf('metal'),inner=lin('#454950');
  const bands=['#b4ac99','#fff9eb','#a0a4a4','#4a505a','#b3c0c5','#ecede8','#b4b3a4','#e5ebeb','#505460','#a0a9a9'];
  const pt=(a,r,y)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)];
  for(let i=0;i<10;i++){
    const u=i*pi/5,v=(i+1)*pi/5,a=(u+v)/2;
    const p=pt(u,.05,.91),q=pt(v,.05,.91);
    b.quad(pt(u,.032,.774),pt(v,.032,.774),q,p,[Math.cos(a),-.13,Math.sin(a)],uv,lin(bands[i]),undefined,[.57,.62,1,1]);
    b.quad(p,q,pt(v,.044,.91),pt(u,.044,.91),[0,1,0],uv,lin(steel));
    const k=b.nv;
    for(const p of [pt(u,.044,.91),pt(v,.044,.91),[x,.861,z]])
      b.v(...p,-Math.cos(a)*.74,.67,-Math.sin(a)*.74,0,0,...inner);
    b.tri(k,k+1,k+2);
  }
  // The folded paper shares the two-sided chair material. The flared
  // edges are especially clear above the cups in the 04:42 pan.
  for(const s of sides){
    const p=(u,t)=>[x+u*(.026+t*.015)+s*t*.006,.895+t*(.049+.01*s+u*.006),z+s*(.009+t*.014)];
    buf('shell').quad(p(-1,0),p(1,0),p(1,1),p(-1,1),[0,.25,s*.97],uv,lin(ivory));
  }
}

function tables(W){
  const {box,plane,beam,V}=W;
  for(const [j,[x,z]] of tops.entries()){
    const v=1-j/8,low=v-.125;
    box('plain',x,.736,z,.8,.036,6.48,'#bb9571');
    plane('ash',x,.774,z,.8,6.48,'#fffafa',[[1,low],[1,v],[0,v],[0,low]]);
    for(const s of sides){
      box('metal',x+.32*s,.681,z,.043,.057,6.383,dark);
      // The legs meet the floor and the long rails. Both ends are hidden.
      for(const k of [-1,0,1]){
        const X=x+.32*s,Z=z+3.13*k;
        beam('metal',V(X,0,Z),V(X,.695,Z),.043,.046,dark,true);
      }
    }
    for(let i=0;i<4;i++)tumbler(W,x,cupZ(z,i));
  }
  chairs(W);
}

// Original illustrations for the indistinct food posters. One atlas also
// holds the framed column messages and the unbranded red milk carton.
function notices({art,box,panel,beam,V,compact}){
  const captions=['珍惜粮食','文明用餐','节约用水','拒绝浪费'];
  const replies=['按需取餐','安静有序','点滴珍贵','餐后清理'];
  art('notices',compact?512:768,compact?384:576,(g,w,h)=>{
    g.scale(w/1024,h/768);
    g.fillStyle='#fff9ea';g.fillRect(0,0,1024,768);
    const dot=(x,y,r,c)=>{
      g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();
    };
    for(let j=0;j<2;j++){
      g.save();g.translate(j*512,0);
      const ink=j?'#c06032':'#207560';
      g.fillStyle=j?'#fff1d8':'#ddf2ed';g.fillRect(4,4,504,370);
      g.fillStyle=ink;g.font='bold 42px sans-serif';g.fillText(j?'五色蔬果':'营养早餐',30,65);
      g.font='bold 17px sans-serif';g.fillText(j?'Fruit & vegetables':'Breakfast',282,62);
      dot(173,221,133,'#8ab6a5');dot(173,219,130,'#fffcf6');
      dot(173,219,112,'#ecdcbe');
      for(let i=0;i<15;i++){
        const a=i*.419;
        dot(173+92*Math.cos(a),218+92*Math.sin(a),21,i%3?'#729e41':'#c6cc51');
      }
      if(j){
        for(const [x,y,c] of [[133,178,'#d74c34'],[201,181,'#ffb53c'],[156,254,'#df7123'],[224,248,'#d43732']]){
          dot(x,y,41,c);dot(x-13,y-14,8,'#fff4b5');
          g.fillStyle='#547739';g.beginPath();g.ellipse(x+14,y-37,22,8,-.7,0,pi*2);g.fill();
        }
      }else{
        for(let i=-1;i<=1;i++){
          g.save();g.translate(173+48*i,221);g.rotate(.31);
          g.fillStyle='#bf6a43';g.beginPath();g.ellipse(0,4,32,76,0,0,2*pi);g.fill();
          g.fillStyle='#ec955f';g.beginPath();g.ellipse(0,0,28,71,0,0,2*pi);g.fill();
          for(let k=-2;k<=2;k++){g.fillStyle='#f9c782';g.fillRect(-18,k*22,30,5)}
          g.restore();
        }
      }
      g.fillStyle=ink;
      for(const [i,t] of (j?['红番茄','青苹果','甜橙']:['谷物','牛奶','鸡蛋']).entries()){
        g.font='bold 27px sans-serif';g.fillText(t,353,154+i*74);
        g.fillRect(354,167+i*74,85,3);
      }
      g.restore();
    }
    g.textAlign='center';
    for(const [i,t] of captions.entries()){
      const x=i*192;
      const blue=i!==1;
      g.fillStyle=blue?'#254a8a':'#4c8966';g.fillRect(x+6,396,180,360);
      g.fillStyle=blue?'#f8fbff':'#fbf3dc';g.fillRect(x+14,406,164,340);
      // Paired green vertical lines in a narrow pale mount at 04:03.
      g.fillStyle=blue?'#193763':'#2d7962';g.font='bold 49px serif';
      for(let k=0;k<t.length;k++)g.fillText(t[k],x+129,495+k*59);
      for(let k=0;k<t.length;k++)g.fillText(replies[i][k],x+64,495+k*59);
      g.fillStyle='#ae503a';g.fillRect(x+141,703,20,20);
    }
    // The refocus at 03:46 reveals a narrow print panel on the side of
    // each carton. Keep both paper faces in the same atlas cell.
    g.save();g.translate(384,0);g.scale(.5,1);
    g.fillStyle='#cf3934';g.fillRect(768,384,256,384);
    g.fillStyle='#fffdf7';
    g.beginPath();g.moveTo(768,384);g.lineTo(1024,384);g.lineTo(1024,449);
    g.quadraticCurveTo(932,450,896,526);g.quadraticCurveTo(862,450,768,449);g.fill();
    g.font='bold 66px sans-serif';g.fillText('牛奶',896,621);
    g.font='bold 35px sans-serif';g.fillText('MILK',896,672);
    g.fillRect(831,707,130,4);
    g.restore();
    g.fillStyle='#62818a';g.fillRect(912,415,59,9);
    for(let i=0;i<10;i++){
      g.fillRect(912,443+i*19,46+i%3*6,6);
      g.fillRect(981,443+i*19,25,6);
    }
    for(let i=0;i<12;i++)g.fillRect(922+7*i,666,2+(i*7%4),46);
  });
  const image=(x,y,z,w,h,a,i)=>{
    const c=Math.cos(a),s=Math.sin(a),u=i<2?.5*i:(i-2)*.1875,v=i<2?.5:0,U=u+(i<2?.5:.1875);
    box('plain',x,y-.024,z,w+.045,h+.048,.049,i<2?'#cac6b7':i===3?'#997958':'#325387',a);
    panel('notices',x+.026*s,y,z+.026*c,w,h,a,'#fffdf8',[[u,v],[U,v],[U,v+.5],[u,v+.5]]);
  };
  for(const s of sides)for(const [i,z] of columnStations.entries()){
    if(s<0||i===0)image(s*1.117,1.615,z+.319,.48,1.043,0,2+i);
    if(s>0||i===2)image(s*1.117,1.615,z-.319,.48,1.043,pi,2+(i+1)%4);
    if(i!==0)image(s*1.436,1.615,z,.421,.942,s*pi/2,2+(i+2)%4);
  }
  for(const [i,z] of [3.87,10.73,11.967,15.42].entries())image(-7.705,1.351,z,1.043,.771,pi/2,i%2);
  for(const [x,i] of [[-.34,1],[-4.896,0]])image(x,1.468,.047,1.478,1.098,0,i);
  // At 03:42 the bright centre sits between a grey hood and a much
  // darker lower rail. The fine grille pattern is an approximation.
  for(const x of [4.21,-3.453]){
    box('plain',x,1.985,.095,.924,.476,.189,frame);
    box('metal',x,1.985,.192,.924,.076,.053,'#374f5a');
    panel('glow',x,2.062,.196,.856,.285,0,'#80dfed');
    panel('glow',x,2.11,.2,.817,.178,0,'#cff8ff');
    for(let k=0;k<5;k++)panel('metal',x,2.091+k*.054,.207,.874,.008,0,steel);
    for(const s of sides)beam('metal',V(x+.3*s,2.456,.083),V(x+.3*s,3.42,.083),.019,.025,steel,true);
  }
}

function drinkingWater({box,cyl,panel}){
  const x=-7.437,z=10.713;
  const m=(...p)=>box('metal',...p);
  m(x,.011,z,.58,.754,1.109,steel);
  m(x,.756,z,.615,.048,1.147,'#7e8b91');
  m(x-.228,.793,z,.173,.396,1.112,steel);
  m(x-.113,1.16,z,.231,.055,1.135,'#c3cbd1');
  for(const s of [-1,0,1]){
    const Z=z+.352*s;
    m(x-.011,1.041,Z,.236,.034,.04,frame);
    cyl('metal',x+.094,.961,Z,.026,.097,steel,9);
    m(x-.025,1.065,Z,.079,.042,.052,'#276580');
    cyl('metal',x+.096,.796,Z,.083,.014,'#374040',12,.083,2);
  }
  m(x+.302,.514,z,.035,.181,.296,dark);
  box('glow',x+.323,.567,z,.012,.082,.099,'#ef493a');
  for(let i=0;i<6;i++)panel('metal',x+.306,.11+i*.034,z,.486,.015,pi/2,frame);
  cyl('plain',-7.64,0,z+.669,.026,3.42,'#307ea2',8,.026,0);
}

// At 04:42 the pan continues past the three taps. A braced side table
// holds an open carton. Treat the pale shapes over its rim as paper.
function sideTable({box,beam,V,buf,lin,panel,plane}){
  const x=standX,z=standZ;
  box('plain',x,.74,z,.644,.033,.97,'#dfc39c');
  for(const s of sides)for(const t of sides){
    const X=x+s*.267,Z=z+t*.41;
    beam('metal',V(X,0,Z),V(X,.74,Z),.037,.043,dark,true);
    beam('metal',V(X,.542,Z),V(X,.74,Z-t*.182),.025,.028,dark);
  }
  const u=x+.046,v=z+.164;
  box('plain',u,.773,v,.282,.219,.294,'#a67d50');
  plane('plain',u,.994,v,.263,.276,'#624a35');
  // At 04:42.44 three pale marks narrow down the brown face. The
  // adjacent face is largely pale. Keep these as unlettered patches.
  for(let i=0;i<3;i++)panel('plain',u+.143,.786+i*.059,v,.061+i*.043,.042,pi/2,ivory);
  panel('plain',u,.779,v-.149,.239,.202,pi,'#dedbd4');
  // Open leaves are thin, like the sheets folded over them.
  const flap=buf('shell');
  for(const s of sides){
    const end=(k,t)=>[u+s*(.141+.051*t),.992+.064*t,v+k*.146];
    const side=(k,t)=>[u+k*.14,.992+.12*t,v+s*(.147+.02*t)];
    flap.quad(end(-1,0),end(1,0),end(1,1),end(-1,1),[s*.78,-.62,0],uv,lin('#ca9c68'));
    flap.quad(side(-1,0),side(1,0),side(1,1),side(-1,1),[0,-.164,s*.986],uv,lin('#b28b60'));
  }
  // Fold four loose sheets over the lip at different heights.
  for(let i=0;i<4;i++){
    const Z=v-.108+i*.058,Y=1.074+.027*Math.sin(i*2);
    const p=(h,s)=>[u-.059+h*(i%2?.269:.182),Y+.013*s+.027*h,Z+.029*s];
    buf('shell').quad([u-.107,.994,Z-.025],[u-.107,.994,Z+.025],p(0,1),p(0,-1),[-.65,.76,0],uv,lin('#ddd6c8'));
    buf('shell').quad(p(0,-1),p(0,1),p(1,1),p(1,-1),[-.15,.99,0],uv,lin(i%2?ivory:'#e2e4df'));
    if(i%2)buf('shell').quad(p(1,-1),p(1,1),[u+.231,.958,Z+.033],[u+.236,.932,Z-.026],
      [.98,.15,0],uv,lin(ivory));
  }
  for(const Z of [14.162,14.714])panel('plain',-7.724,1.684,Z,.128,.204,pi/2,'#efb1b4');
}

// A dark bag with one loop above the back of a chair in the same pan.
function satchel({box,buf,lin}){
  const x=4.318,z=seatZ(runs[1],3),body=buf('plain'),navy=lin('#23324c');
  const seam=[[.431,.104,.158],[.667,.115,.174],[.819,.095,.155],[.863,.064,.116]];
  const p=(s,i,t)=>[x+s*seam[i][1],seam[i][0],z+t*seam[i][2]];
  for(const s of sides)for(let i=0;i<3;i++){
    const y=i===2?.57:.1;
    body.quad(p(s,i,-1),p(s,i,1),p(s,i+1,1),p(s,i+1,-1),[s,y,0],uv,navy,undefined,[.7,.75,1,1]);
    body.quad(p(-1,i,s),p(1,i,s),p(1,i+1,s),p(-1,i+1,s),[0,y,s],uv,navy);
  }
  body.quad(p(-1,3,-1),p(1,3,-1),p(1,3,1),p(-1,3,1),[0,1,0],uv,navy);
  box('plain',x+.096,.552,z,.07,.249,.262,'#344969');
  box('plain',x+.133,.784,z,.011,.014,.257,'#152339');
  box('metal',x+.142,.764,z+.094,.012,.037,.013,steel);
  const q=(i,s)=>[x+s*.024,.854+.14*Math.sin(i*pi/10),z+.113*Math.cos(i*pi/10)];
  for(let j=0;j<10;j++){
    const a=(j+.5)*pi/10;
    buf('shell').quad(q(j,-1),q(j,1),q(j+1,1),q(j+1,-1),[0,Math.sin(a),Math.cos(a)],uv,navy);
  }
}

// The camera shifts focus from the meal to two dark, padded earcups
// at 03:44–46. Their axis lies across the table, the band rests flat.
function headphones(W){
  const {buf,lin,beam,V,box}=W;
  const x=bandX,z=bandZ,b=buf('metal');
  const bands=[[.047,.024,'#242731'],[.044,.036,'#232630'],[.05,.048,'#303543'],
    [.071,.048,'#171e27'],[.074,.044,'#495b75'],[.081,.046,'#344962'],[.097,.044,'#28394d'],[.104,.037]];
  const p=(s,a,d,h)=>[x+s*d,.822+h*Math.cos(a),z+h*Math.sin(a)];
  for(const s of sides){
    for(let i=0;i<14;i++){
      const a=i*pi/7,A=(i+1)*pi/7,t=(a+A)/2;
      for(let j=1;j<bands.length;j++){
        const [u,r,tint]=bands[j-1],[U,R]=bands[j],n=Math.hypot(r-R,U-u);
        b.quad(p(s,a,u,r),p(s,A,u,r),p(s,A,U,R),p(s,a,U,R),
          [s*(r-R)/n,(U-u)*Math.cos(t)/n,(U-u)*Math.sin(t)/n],uv,lin(tint));
      }
      for(const [d,r,n,tint] of [[.104,.037,s,'#192534'],[.047,.024,-s,'#151922']]){
        const k=b.nv;
        for(const q of [p(s,a,d,r),p(s,A,d,r),p(s,a,d,0)])b.v(...q,n,0,0,0,0,...lin(tint));
        b.tri(k,k+1,k+2);
      }
    }
    beam('metal',V(x+s*.089,.823,z+.036),V(x+s*.101,.791,z+.088),.018,.023,'#334259');
    box('metal',x+s*.104,.812,z,.003,.021,.006,'#556e87');
  }
  const q=(a,h,r=.101)=>[x+r*Math.cos(a),.779+h,z+.086+r*Math.sin(a)];
  for(let i=0;i<14;i++){
    const a=i*pi/14,A=(i+1)*pi/14,t=(a+A)/2;
    buf('shell').quad(q(a,0),q(A,0),q(A,.026),q(a,.026),[Math.cos(t),0,Math.sin(t)],uv,lin('#263549'));
    b.quad(q(a,.026),q(A,.026),q(A,.026,.091),q(a,.026,.091),[0,1,0],uv,lin('#425169'));
  }
  turned(W,'plain',bottleX,.774,bottleZ,[[.039,0],[.042,.006],[.042,.198],[.038,.204],[.045,.206],[.045,.243],[.038,.256],[0,.258]],
    ['#5c9fbb','#64abc8','#64abc8','#3d7d97','#78b9db','#78b9db','#8ac6e4','#8ac6e4'],18);
  box('plain',bottleX+.041,.969,bottleZ,.012,.028,.019,'#347293');
}

// The high windows and white columns continue behind the warming
// cabinets. Trays can be collected from the end beside the water taps.
function service({box,beam,V,cyl,buf,lin}){
  const m=(...p)=>box('metal',...p);
  for(const [i,z] of [4.316,15.05].entries()){
    const x=-7.066;
    m(x,.153,z,.884,.675,4.095,'#b6bcbf');
    m(x,.806,z,1.025,.075,4.217,steel);
    for(const s of sides){
      for(const t of sides)m(x+.371*s,0,z+1.91*t,.055,.181,.058,frame);
      m(x+.451,.159,z+s,.023,.592,1.909,'#929ca3');
      m(x+.474,.65,z+s+.67,.044,.036,.324,dark);
    }
    for(let k=-2;k<=2;k++){
      const Z=z+.581*k;
      m(x,.881,Z,.763,.032,.532,frame);
      m(x,.913,Z,.697,.023,.478,'#e0ded6');
      for(const s of sides)m(x,.936,Z+s*.067,.021,.043,.021,frame);
      m(x,.973,Z,.019,.021,.156,frame);
    }
    for(const u of [-1.635,0,1.635])for(const s of sides)
      beam('metal',V(x+s*.432,.875,z+u),V(x+s*.287,1.403,z+u),.031,.03,steel,true);
    m(x,1.392,z,.696,.046,3.369,'#b5c2c8');
    // 04:02.6–04:03.4. The dark end narrows between the bright rails.
    for(const s of sides){
      const Z=z+1.635*s;
      buf('shell').quad([x-.43,.881,Z],[x+.43,.881,Z],[x+.287,1.396,Z],
        [x-.287,1.396,Z],[0,0,1],uv,lin('#777876'),undefined,[1,1,.69,.69]);
    }
    for(let j=0;j<7;j++)cyl('plain',x,1.439+j*.027,z-.84+i,.143,.037,ivory,10,.163,2);
    for(let j=0;j<9;j++)m(x,.88+j*.024,z+(i?-1.891:1.891),.4,.018,.297,steel);
  }
  for(const z of [1.34,7.732,12.64,17.45]){
    box('plain',-7.442,0,z,.591,3.42,.542,ivory);
    box('plain',-7.442,0,z,.617,.127,.56,frame);
  }
  // The two dark frames just below the high windows recur at 04:03
  // and 04:44. Only the upright rails and one crossbar are clear.
  for(const z of [1.95,2.54]){
    for(const s of sides)m(-7.607,0,z+s*.213,.044,1.896,.037,dark);
    m(-7.607,1.761,z,.041,.043,.42,dark);
  }
}

function meal(W,x,z,milk){
  const {box,buf,lin,panel}=W;
  // A shallow divided metal tray with chopsticks and a bun.
  const m=(...p)=>box('metal',...p);
  m(x,.776,z,.302,.023,.426,'#839095');
  for(const s of sides){
    m(x+.146*s,.79,z,.014,.029,.429,steel);
    m(x,.79,z+.206*s,.284,.029,.014,steel);
    box('plain',x+.103+s*.009,.802,z-.021,.007,.008,.246,'#96613a',.046);
  }
  m(x-.031,.799,z,.012,.023,.41,steel);
  m(x-.087,.799,z-.012,.114,.024,.011,steel);
  // A pleated bun, orange segments and greens for the estimated meal.
  const side=buf('plain');
  for(let i=0;i<24;i++){
    const a=i*pi/12,b=a+pi/12;
    const point=(v,h,r)=>[x+.031+r*Math.cos(v),h,z+.078+r*Math.sin(v)];
    const base=v=>point(v,.799,.046),rim=v=>point(v,.835,.057),fold=v=>point(v,.862,.044-.004*Math.cos(v*12));
    const n=t=>[Math.cos(a)*Math.cos(t),Math.sin(t),Math.sin(a)*Math.cos(t)];
    side.quad(base(a),base(b),rim(b),rim(a),n(-.26),uv,lin('#cf9b62'),undefined,[.52,.52,1,1]);
    side.quad(rim(a),rim(b),fold(b),fold(a),n(.478),uv,lin('#e4b880'));
    side.quad(fold(a),fold(b),point(b,.868,.004),point(a,.868,.004),n(1.37),uv,
      lin(i%2?'#fbe3b1':'#e3bf88'));
  }
  for(let j=0;j<3;j++){
    const u=x-.087,Z=z+.046+j*.05;
    turned(W,'plain',u,.799,Z,[[.016,0],[.028,.015],[.019,.035],[0,.04]],
      ['#d87d25','#dd8127','#ffb649','#ffc053'],10);
    for(const s of sides)box('plain',u+.019*s,.803+.008*j,z-.052-.054*j,.04,.022,.068,
      s<0?'#759135':'#4d792c',s*.47,j*.14,s*.23);
  }
  if(!milk)return;
  const X=x+.06,Z=z+.289;
  box('plain',X,.775,Z,.074,.113,.075,ivory);
  const red=lin('#d93736');
  for(const s of sides){
    panel('notices',X+s*.038,.776,Z,.074,.112,s*pi/2,'#ffffff',[[.75,0],[.875,0],[.875,.5],[.75,.5]]);
    panel('notices',X,.776,Z+s*.038,.074,.112,s<0?pi:0,'#ffffff',[[.875,0],[1,0],[1,.5],[.875,.5]]);
    const p=(u,y,v)=>[X+s*u,y,Z+v];
    buf('plain').quad(p(.037,.888,-.037),p(.037,.888,.037),p(.004,.919,.037),p(.004,.919,-.037),
      [s*.685,.729,0],uv,red);
    buf('plain').quad(p(-.037,.888,.037*s),p(.037,.888,.037*s),p(.004,.919,.037*s),p(-.004,.919,.037*s),
      [0,0,s],uv,lin('#ede3cd'),undefined,[.91,.91,.65,.65]);
    for(const j of [-.019,0,.019])buf('plain').quad(
      p(.026,.9,j-.005),p(.026,.9,j+.005),p(.019,.907,j+.005),p(.019,.907,j-.005),
      [s*.685,.729,0],uv,lin(ivory));
  }
  box('plain',X,.916,Z,.008,.017,.074,ivory);
}


function shell({box,beam,panel,V,buf,lin}){
  const b=(...p)=>box('plain',...p);
  b(0,3.42,9.25,15.74,.12,18.75,'#fff7e7');
  b(0,0,-.07,15.78,3.42,.14,ivory);
  b(0,0,.017,15.5,.12,.041,frame);
  // Pale lower wall behind the serving line. Narrow joints continue
  // around the water station and up to the base of the posters.
  for(let i=0;i<23;i++)
    panel('plain',-7.742,.12,(i+.5)*18.5/23,.8,1.243,pi/2,i%2?'#e4e4df':'#e4e5e2');
  panel('plain',-7.741,1.355,9.25,18.5,.018,pi/2,'#c1c5c2');
  // Leave an actual 1.76 m opening into the second-floor corridor.
  // Both door leaves and the sill belong to the hall.
  b(0,2.46,18.57,1.76,.96,.14,ivory);
  for(const s of sides){
    b(s*7.82,0,9.25,.14,3.42,18.5,ivory);
    b(s*4.385,0,18.57,7.01,3.42,.14,ivory);
    b(s*7.737,0,9.25,.041,.12,18.5,frame);
    b(s*4.315,0,18.483,6.87,.12,.041,frame);
  }
  // 03:41.6–03:42.6. The projecting rails and diagonal stays are up at
  // the middle transom, with a clear band of glazing down to the sill.
  // Infer the opening angles and latch shape. The backing panel remains
  // the sole daylight source so an open sash cannot double the lighting.
  for(const [i,z] of bays.entries()){
    // Seen from inside, the view runs on from one bay to the next.
    const view=(a,b,c,d)=>[[(i+a)/5,c],[(i+b)/5,c],[(i+b)/5,d],[(i+a)/5,d]];
    panel('daylight',7.727,.82,z,2.96,2.472,-pi/2,'#ffffff',view(.01,.99,0,1));
    b(7.561,3.259,z,.354,.062,3.014,'#6e777a');
    b(7.627,.76,z,.241,.073,3.052,'#e8ded0');
    for(let j=-2;j<=2;j++)b(7.676,.8,z+j*.74,.09,2.494,.044,frame);
    for(const y of [.807,1.624,2.428,3.272])b(7.671,y,z,.094,.045,2.988,frame);
    for(const j of [-1.5,-.5,.5,1.5]){
      const u=z+j*.74,swing=i===3&&j===-.5?.05:.237;
      const lip=7.63-swing,base=2.436-Math.sqrt(.755**2-swing**2);
      const point=(s,top)=>[top?7.63:lip,top?2.436:base,u+s*.327];
      for(const s of sides){
        const v=u+.327*s;
        beam('metal',V(...point(s,1)),V(...point(s,0)),.027,.031,frame,true);
        beam('metal',V(7.64,1.348,v+s*.022),V(lip,base,v+s*.022),.022,.018,'#586972',true);
        b(7.624,1.316,v+s*.022,.037,.082,.034,steel);
      }
      const slope=swing/.755;
      buf('daylight').quad(point(-1,0),point(1,0),point(1,1),point(-1,1),
        [-Math.sqrt(1-slope*slope),slope,0],view((j+1.5)/4,(j+2.5)/4,.36,.65),lin('#dbeaf3'),undefined,[.92,.92,1,1]);
      b(lip,base-.021,u,.055,.045,.701,frame);
      b(lip-.035,base-.015,u,.028,.031,.116,steel);
      b(lip-.055,base-.046,u,.018,.075,.027,dark);
    }
    // High interior windows above the service side.
    // Across the pier at 04:03 the two high lights differ in colour.
    panel('daylight',-7.724,2.191,z,2.63,.834,pi/2,i%2?'#aac2d2':'#d7cab5',view(.1,.9,.86,.98));
    // Large grey wall tiles below the sill, with a darker joint.
    for(let j=0;j<5;j++)panel('plain',7.744,.12,z-1.48+j*.74,.732,.632,-pi/2,(i+j)%3?'#c3c7c6':'#cbcecc');
    panel('plain',7.7455,.12,z,3.7,.636,-pi/2,'#979d9c');
    for(const k of [-1,0,1])b(-7.663,2.16,z+k*1.315,.11,.893,.045,frame);
    for(const y of [2.155,3.015])b(-7.67,y,z,.117,.041,2.682,frame);
    panel('plain',-7.706,2.915,z,2.63,.103,pi/2,'#454848');
    if(i===4)continue;
    b(7.538,0,z+1.85,.424,3.42,.57,ivory);
    b(7.49,3.165,z+1.85,.521,.255,.66,'#eeece3');
    b(7.301,0,z+1.63,.042,3.4,.041,'#b7b7af');
    for(const y of [.97,2.17,3.01])b(7.293,y,z+1.63,.071,.024,.103,steel);
  }
  // Photo 3. Recessed cassettes between the paired lights. Only the
  // undersides of the backing plates and return vents are visible.
  // Keep light tubes as boxes so the room still bakes their light.
  function under(x,y,z,w,d,tint){
    const p=(i,j)=>[x+i*w*.5,y,z+j*d*.5];
    buf('plain').quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),[0,-1,0],uv,lin(tint));
  }
  for(const x of [-5.72,-2.96,0,2.96,5.72])for(let j=0;j<7;j++){
    const z=1.432+j*2.593;
    b(x,3.376,z,.491,.045,1.217,'#cabfa8');
    under(x,3.368,z,.405,1.15,'#b4ac98');
    for(const s of sides)box('glow',x+s*.133,3.363,z,.119,.018,1.102,'#fffdf8');
  }
  for(const x of [-3.65,3.65])for(const z of [2.72,7.9,13.1]){
    b(x,3.339,z,.935,.084,.935,'#eceae5');
    under(x,3.336,z,.543,.543,'#66676a');
    for(const s of sides){
      under(x+s*.349,3.333,z,.059,.704,'#666569');
      under(x,3.333,z+s*.349,.62,.059,'#666569');
    }
    for(let i=-6;i<=6;i++)under(x,3.331,z+i*.04,.543,.016,'#b0afb0');
  }
  for(const s of sides){
    for(const z of columnStations){
      b(s*1.117,0,z,.587,3.42,.576,ivory);
      b(s*1.117,0,z,.609,.123,.593,frame);
    }
  }
}

// A March 2026 school photograph looks from a children's dining room onto the
// swimming pool. Which dining room is not stated. Painted once across all five
// bays, so each window shows a different stretch of water, hedge and trees.
function poolView(g,w,h){
  g.scale(w/1280,h/256);
  let seed=61;const r=()=>(seed=seed*16807%2147483647)/2147483647;
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const sky=g.createLinearGradient(0,0,0,120);
  sky.addColorStop(0,'#b5d4e8');sky.addColorStop(1,'#eef7fb');rect(0,0,1280,256,'#f3ead8');
  g.fillStyle=sky;g.fillRect(0,0,1280,120);
  // Buildings beyond, soft and pale through the haze.
  for(let i=0;i<9;i++){const x=i*150-20,y=34+18*(i%3);rect(x,y,128,90,i%3===1?'#cfe0d8':'#e2e6e4');for(let j=0;j<3;j++)rect(x+6,y+12+j*22,116,8,'#9db4bd');if(i%4===2)rect(x+20,86,62,36,'#58b39c')}
  for(let i=0;i<420;i++){const x=1280*r(),y=70+44*r();g.fillStyle=['#8fb46d','#a9c983','#759c58','#c3d79a'][i&3];g.beginPath();g.ellipse(x,y,7+9*r(),5+7*r(),0,0,2*pi);g.fill()}
  for(let i=0;i<16;i++)rect(20+i*82,96,4,28,'#8b7a62');
  rect(0,119,1280,12,'#f6f5ef');for(let i=0;i<64;i++)rect(i*20,122,13,7,'#c8cfca');
  for(let i=0;i<260;i++){g.fillStyle=i%2?'#6f9a4f':'#88b062';g.beginPath();g.ellipse(1280*r(),134+5*r(),9,5,0,0,2*pi);g.fill()}
  rect(0,140,1280,116,'#ecdcc0');
  const shape=(c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
  shape('#f7f7f2',95,150,1190,150,1330,250,-60,250);shape('#57bddd',110,154,1176,154,1300,246,-30,246);
  for(let i=1;i<8;i++){const t=i/8;shape('#2f6f96',110+1066*t,154,113+1066*t,154,-27+1330*t,246,-35+1330*t,246)}
  for(let i=0;i<300;i++){const y=156+88*r();rect(1240*r(),y,6+20*r(),1,r()>.4?'#bdeaf3b0':'#3aa3c870')}
}

export function makeDining(W){
  W.art('daylight',W.compact?640:1280,W.compact?128:256,poolView,true);
  W.mats.daylight.userData.water=true;
  finishes(W);
  shell(W);
  tables(W);
  notices(W);
  // Tall mottoes along the head wall, as in the March 2026 serving room.
  for(let i=0;i<4;i++){
    const x=.85+i*.83,u=(i*3%4)*.1875+.003;
    W.panel('notices',x,1.36,.006,.66,1.29,0,'#fffdf8',[[u,.006],[u+.181,.006],[u+.181,.494],[u,.494]]);
  }
  drinkingWater(W);
  service(W);
  sideTable(W);
  satchel(W);
  headphones(W);
  for(const [x,z,milk] of trays)meal(W,x,z,milk);
}
