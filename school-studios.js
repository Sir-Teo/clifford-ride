// Clifford International School lists two art rooms and a maker space.
// This pair of illustrative rooms borrows motifs from the school's Showcase,
// not a surveyed layout. See docs/school-studios.md for the source limits.
import {artMural,hatRow} from './school-room-extras.js';
import {roomFittings,turned} from './school-details.js';
import {modelShow} from './school-showcase.js';
import {artwork,washCounter,easelWall,drawingTable,teachingDisplay} from './school-art-room.js';
import {roomShell,pi,ink,pearl,steel,trim,paint} from './school-fittings.js';

export const artViews=[
  [-.13,1.58,10.95,0,-8,61],
  [-3.46,1.54,1.33,136,-10,63],
  [-3.371,1.393,4.26,316,-9,64],
  [.41,1.33,7.66,49,-10,32],
  [.82,1.32,2.17,326,-5,50],
  [4.151,1.237,7.13,155,-16,43],
  [-.67,1.57,7.81,287,0,51]
];
export const makerViews=[
  [-3.85,1.61,1.66,136,-11,60],
  [.13,1.58,10.81,0,-9,59],
  [-.29,1.29,7.02,296,-15,48],
  [.39,1.48,5.6,114,-24,48],
  [.53,1.35,2.02,334,-11,58],
  [1.835,1.446,10.282,-27,-8,53],[-1.64,1.427,7.864,205,-11,51]
];

const maple='#cc955f',birch='#efc48d',teal='#146362',graphite='#4b5159',paper='#fffaf0';
const red='#d65842',sun='#f5b835',blue='#3781ab',leaf='#62915b';
const kit=[sun,teal,red,blue,leaf,'#72395d','#ee8c48','#60b0ab'];
const positions=[[-1.95,3.4],[1.95,3.4],[-1.95,6.3],[1.95,6.3],[-1.95,9.2],[1.95,9.2]];
const worktables=positions.slice(0,4);
const rackTable=i=>i===3||i===4;
const paletteZ=i=>rackTable(i) ? .352 : .27;
export function studioExit(id,x,z){
  if(z<1.98){
    if(x>4.11&&z>.4)return [3.84,z];
    if(z<1.39||x< -4.43&&z>1.8)return [x,1.56];
    return x> -2.14?[-2.43,1.54]:undefined;
  }
  // Step into the nearest gap between two worktables. The maker
  // exhibition uses two shorter banks of desks in the last row.
  const a=Math.abs(x),art=id==='art';
  if(x< -3.71&&z>10.74&&z<10.9)return [-3.55,z];
  if(z>10.87)return [x,10.63];
  if(art&&x< -4.21){
    if(z>3.61&&z<6&&x< -4.63)return [-4.56,z];
    if(z<3.41&&z>2.62)return [x,2.45];
    if(z>3.41&&z<4.29)return [x,4.64];
    if(z>5.12&&z<6)return [x,4.91];
    if(z>7.95&&z<8.37)return [x,8.58];
    if(z>8.94&&z<9.88)return x< -4.52?[-4.46,z]:[x,8.89];
    if(z>9.88&&z<10.75)return [x,10.84];
  }
  if(a<.6||x< -3.27&&x> -3.71||x>3.3&&x<4.11)return [x,1.65];
  if(a>1.54&&a<2.41){
    const row=Math.round((z-1.93)/2.9);
    const gap=[1.76,4.83,art?7.73:8.01,10.61][row];
    if(Math.abs(gap-z)>.19)return [x,gap];
  }
  return [a>1.95?Math.sign(x)*3.52:0,z];
}
const uv=[[0,0],[1,0],[1,1],[0,1]];
const page=i=>{
  const x=i%4/4,y=1-(i>>2)/2;
  return [[x+.002,y-.497],[x+.248,y-.497],[x+.248,y-.003],[x+.002,y-.003]];
};

// One small atlas of original works doubles as sheets on the tables,
// illustrations on the wall and canvases on the easels.
function prints(W,maker){
  const px=W.compact?160:232;
  W.art('studies',4*px,2*px*1.25,g=>{
    g.scale(px/200,px/200);
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const oval=(x,y,w,h,c,a=0)=>{
      g.beginPath();g.ellipse(x,y,w,h,a,0,2*pi);g.fillStyle=c;g.fill();
    };
    const line=(x,y,u,v,w,c)=>{
      g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke();
    };
    const shape=(p,c)=>{
      g.beginPath();g.moveTo(...p[0]);for(let j=1;j<p.length;j++)g.lineTo(...p[j]);
      g.closePath();g.fillStyle=c;g.fill();
    };
    for(let i=0;i<8;i++){
      g.save();g.translate(i%4*200,(i>>2)*250);
      rect(0,0,200,250,paper);
      g.beginPath();g.rect(10,10,180,230);g.clip();
      if(maker){
        const bg=i%2?'#f0ede3':'#245371',fg=i%2?ink:pearl,highlight=i%2?red:sun;
        rect(0,0,200,250,bg);
        for(let j=0;j<25;j++){
          rect(j*10,0,.5,250,fg+'4a');rect(0,j*10,200,.5,fg+'4a');
        }
        rect(19,22,70,5,fg);rect(19,33,36,3,highlight);
        for(let j=0;j<5;j++)rect(18,206+j*5,42+(j*27+i*11)%47,1.6,fg);
        for(let j=0;j<3;j++)rect(128+j*18,211,14,14,kit[(j+i)%8]);
        if(i%3===0){
          const y=86+i*3;
          for(let k=0;k<6;k++){
            const x=22+k*26;
            line(x,155,x+13,y,3,fg);line(x+13,y,x+26,155,3,fg);
            oval(x+13,y,4,4,highlight);oval(x,155,4,4,highlight);
          }
          rect(18,154,164,4,fg);rect(34,y,132,3,fg);
          for(const x of [21,179])rect(x,162,1,23,fg);
          rect(21,177,158,1,fg);
        }else if(i%3===1){
          for(const [x,y,r] of [[68,93,40],[136,143,34],[66,168,24]]){
            for(let j=0;j<12;j++){
              const a=j*pi/6;
              line(x,y,x+Math.sin(a)*r,y+Math.cos(a)*r,r*.28,fg);
            }
            oval(x,y,r*.81,r*.81,fg);oval(x,y,r*.69,r*.69,bg);
            oval(x,y,r*.33,r*.33,highlight);oval(x,y,r*.16,r*.16,bg);
          }
        }else{
          for(let j=0;j<24;j++)rect(24+(j%6)*25,56+Math.floor(j/6)*34,23,31,kit[(j*5+i+j%3)%8]);
          for(let j=0;j<6;j++)rect(32+j*25,60+j%3*34,3,24,fg);
        }
      }else if(i===0||i===4){
        // Cut-paper hillsides, with highlights following the waterline.
        rect(0,0,200,250,i?'#b8ded0':'#ffc085');
        oval(i?62:130,71,33,33,i?sun:'#ffedd1');
        const colors=i?['#749f91','#338485','#25535a']:['#ca695e','#944866','#4e3b57'];
        for(let n=0;n<3;n++){
          const p=[[0,250]];
          for(let x=0;x<=210;x+=5)p.push([x,103+n*27+Math.sin(x*.035+n*3+i)*27+3*Math.sin(x*.17)]);
          p.push([210,250]);shape(p,colors[n]);
        }
        rect(0,165,200,80,i?'#6eb2b0':'#626187');
        for(let k=0;k<32;k++)rect(99+43*Math.sin(k*8+i),165+k*2.6,32*Math.cos(k),1.8,'#fffbdc');
        shape([[95,193],[130,193],[123,200],[102,200]],ink);
        shape([[112,190],[112,161],[128,190]],paper);
      }else if(i===1||i===5){
        rect(0,0,200,250,i===1?'#d7e5dc':'#ffe5c1');
        rect(0,174,200,76,i===1?'#5b91a0':'#c77151');
        for(const [x,y,s] of [[109,133,1],[46,184,.59],[144,181,.63]]){
          oval(x-11,y+42*s,63*s,12*s,'#301c303a');
          oval(x,y,39*s,45*s,i===1?'#e77a24':'#c93351',-.28);
          oval(x+9*s,y-6*s,29*s,35*s,i===1?sun:'#ee5d55',-.38);
          oval(x+18*s,y-24*s,6*s,9*s,'#ffecb9',-.65);
          line(x,y-40*s,x-7*s,y-68*s,4*s,ink);
          oval(x-20*s,y-60*s,25*s,10*s,teal,.44);oval(x+12*s,y-68*s,22*s,7*s,leaf,-.73);
        }
      }else if(i===2||i===6){
        // Fashion sketches, pleat studies and small colour chips.
        const c=i===2?blue:red;
        shape([[74,37],[88,30],[101,50],[116,30],[125,37],[119,95],[80,95]],c);
        for(let k=-6;k<=6;k++)shape([[100+3*k,88],[100+11*k,201+12*Math.cos(k*.52)],[111+11*k,201+12*Math.cos((k+1)*.52)]],k%2?c:teal);
        rect(79,85,43,8,sun);
        for(let k=0;k<4;k++)rect(22+k*22,219,18,12,[teal,c,sun,ink][k]);
        for(let k=0;k<9;k++)line(135,59+k*6,156+(k*14)%27,59+k*6,1,ink);
      }else{
        rect(0,0,200,250,i===3?'#123f47':'#51416a');
        for(let k=0;k<12;k++){
          const x=28+k*13,y=48+54*(1+Math.sin(k*19));
          line(x,y,93+k*2,255,4,'#80b387');
          for(let j=0;j<6;j++){
            const a=pi*j/3;
            oval(x+10*Math.cos(a),y+10*Math.sin(a),12,6,[red,pearl,'#ffb047'][k%3],a);
          }
          oval(x,y,6,6,ink);
        }
        shape([[63,164],[142,164],[132,227],[75,227]],i===3?blue:red);rect(59,162,87,9,paper);
      }
      g.restore();
    }
  });
}

// Grain and ambient contact around each project's footprint are baked
// into one opaque tabletop atlas. All work surfaces are level at 0.8 m.
function surfaces(W,maker){
  const size=W.compact?250:400,columns=maker?2:3;
  W.art('surfaces',columns*size,2*size*.54,g=>{
    g.scale(size/2.092,.54*size/1.132);
    for(let i=0;i<columns*2;i++){
      g.save();g.translate((i%columns+.5)*2.092,(Math.floor(i/columns)+.5)*1.132);
      g.beginPath();g.rect(-1.046,-.566,2.092,1.132);g.clip();
      g.fillStyle=maker?'#c68650':'#e7e5de';g.fillRect(-1.046,-.566,2.092,1.132);
      if(maker)for(let j=0;j<100;j++){
        g.fillStyle=j%2?'#67341b20':'#ffe3d034';
        g.fillRect(Math.sin(j*7+i)-.58,.55*Math.sin(j*1.3),1.31,.002+.002*(j%3));
      }
      const shade=(x,z,w,d)=>{
        g.shadowBlur=size*.024;g.shadowColor='#49352d';g.fillStyle='#35221397';
        g.fillRect(x-w/2,z-d/2,w,d);
      };
      if(maker){
        const puzzle=i===0||i===3,bridge=i===1;
        shade(0,0,puzzle?1.15:bridge?1.16:1.42,bridge?.36:.78);
        shade(.804,-.29,.333,.349);shade(-.821,-.16,.322,.412);
        for(let j=0;j<6;j++)shade(.776+.124*Math.sin(i+j*2.62),.052+j*.072,.101,.059);
      }else if(i===0){
        shade(-.512,.155,.409,.318);shade(-.543,-.256,.385,.25);
        shade(.331,.117,.521,.421);shade(.682,-.304,.269,.39);shade(.793,.148,.269,.39);
      }else{
        for(const s of [-1,1])shade(s*.539,.209,.381,.481);
        shade(0,paletteZ(i),.331,.177);shade(0,-.302,.111,.113);
        if(rackTable(i)){
          shade(0,0,.512,.146);shade(-.196,.177,.096,.096);
          shade(.184,.158,.093,.088);
        }else{shade(0,0,.096,.082);shade(-.158,.029,.098,.092)}
      }
      g.restore();
    }
  });
  for(const [i,[x,z]] of (maker?worktables:positions).entries()){
    const u=i%columns/columns,v=1-Math.floor(i/columns)/2;
    W.plane('surfaces',x,.801,z,2.092,1.132,'#ffffff',
      [[u+.001,v-.497],[u+1/columns-.001,v-.497],[u+1/columns-.001,v-.003],[u+.001,v-.003]]);
  }
}

function studio(W,maker){
  prints(W,maker);
  surfaces(W,maker);
  const {block:b,shadow}=roomShell(W,10.2,11.8,3.5,{doorway:{z:1.46,width:1.54,height:2.36}});
  roomFittings(W,10.2,11.8,3.5,{z:1.46,width:1.54});
  const {box,panel,plane,cyl}=W;
  const rod=(a,z,w,col)=>W.beam('plain',W.V(...a),W.V(...z),w,w,col);
  const pin=(x,y,z,i,w,angle=0)=>{
    const c=Math.cos(angle),s=Math.sin(angle),h=w*1.25;
    b(x,y,z,w+.022,h+.022,.02,trim,angle);
    panel('studies',x+.011*s,y+.011,z+.011*c,w,h,angle,pearl,page(i));
    b(x+.018*s,y+h-.02,z+.018*c,.036,.026,.021,i%2?sun:red,angle);
  };
  // Tile joints above, with flush vents and grey blinds pulled to
  // different heights over the same diffuse glass as the teaching rooms.
  // The thin grid is flush with the ceiling. Only its downward face
  // is visible from the studios, so avoid 35 closed boxes per room.
  const seam=(x,z,w,d,y,c='#c7cacb')=>{
    const p=(u,v)=>[x+u*w/2,y,z+v*d/2];
    W.buf('plain').quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),[0,-1,0],uv,W.lin(c));
  };
  for(let j=1;j<17;j++)seam(j*.6-5.1,5.9,.012,11.8,3.492);
  for(let j=1;j<20;j++)seam(0,.59*j,10.2,.013,3.491);
  for(const x of [-1.8,1.8])for(const z of [2.065,9.735]){
    // BV1w4411K7jb 01:39–01:41. A broad intake with a narrow
    // outlet on each side. Only the undersides face the aisles.
    b(x,3.46,z,.91,.038,.91,'#e0dfd6');
    seam(x,z,.563,.563,3.456,'#a3a299');
    for(let j=-4;j<=4;j++)seam(x,z+j*.059,.541,.009,3.453,'#93948e');
    for(const s of [-1,1]){
      seam(x+s*.358,z,.043,.596,3.456,graphite);
      seam(x,z+s*.358,.596,.043,3.456,graphite);
      seam(x+s*.38,z,.031,.596,3.452,trim);
      seam(x,z+s*.38,.596,.031,3.452,trim);
    }
  }
  for(let j=0;j<5;j++){
    const z=.43+(j+.5)*2.188,h=.64+.245*(j*7%4);
    b(4.94,3.14-h,z,.046,h,2.022,'#b9baba');
    b(4.93,3.11-h,z,.068,.043,2.039,steel);
  }
  // Teaching wall. A set of original examples stays at eye level.
  b(0,.986,.057,5.4,1.61,.11,graphite);
  b(0,1.017,.119,5.322,1.545,.021,maker?'#264c5e':'#246056');
  b(0,.991,.16,5.413,.046,.167,steel);
  if(maker)for(let i=0;i<6;i++)pin(-2.214+.886*i,1.292,.145,(i+1)%8,.751);
  else teachingDisplay(W);
  for(const s of [-1,1]){
    b(3.784*s,1.081,.056,1.444,1.493,.117,maple);
    b(3.784*s,1.107,.12,1.375,1.436,.028,'#c89c6f');
    for(const dx of [-.31,.31])for(const dy of [0,.67])
      pin(3.784*s+dx,1.187+dy,.145,(s+2+(dy?4:0)+(dx>0?1:0))%8,.47);
  }
  function bench(x,z,width,d,top){
    shadow(x,z,width+.09,d+.14,.26);
    b(x,.724,z,width,.061,d,maker?maple:'#a8896a');
    b(x,.777,z,width+.012,.023,d+.012,top);
    for(const s of [-1,1]){
      b(x,.65,z+s*(d/2-.077),width-.11,.078,.043,steel);
      const u=x+s*(width/2-.079);
      b(u,.176,z,.042,.043,d-.147,steel);
      for(const t of [-1,1]){
        const v=z+t*(d/2-.079);
        box('metal',u,.027,v,.058,.697,.058,steel);
        b(u,0,v,.068,.046,.068,ink);
      }
    }
  }
  function stool(x,z){
    shadow(x,z,.402,.408,.21);
    if(!maker&&z>9.8&&Math.abs(x)<2){
      // The two nearest chairs looking down the room in the film.
      const c=x<0?'#9ec845':'#c6c7bb';
      b(x,.427,z,.39,.044,.36,c);
      for(const t of [-1,1])b(x+t*.14,.453,z+.136,.02,.246,.027,steel);
      b(x,.598,z+.164,.387,.272,.034,c,0,.104);
    }else{
      const edge=maker?birch:maple,face=maker?maple:birch;
      turned(W,'plain',x,.429,z,[[.19,0],[.195,.047]],edge,16);turned(W,'plain',x,.476,z,[[.195,0],[0,.005]],face,16);
    }
    for(const s of [-1,1]){
      b(x,.163,z+s*.142,.295,.018,.019,steel);
      for(const t of [-1,1]){
        W.beam('plain',W.V(x+s*.109,.446,z+t*.109),W.V(x+s*.16,.018,z+t*.16),.026,.026,steel,true);
        b(x+s*.16,0,z+t*.16,.039,.038,.039,ink);
        shadow(x+s*.16,z+t*.16,.057,.055,.41);
      }
    }
  }
  bench(0,.678,2.97,.866,maker?'#c68650':pearl);
  for(const [x,z] of maker?worktables:positions){
    bench(x,z,2.08,1.12,maker?'#c68650':pearl);
    for(const s of [-1,1])for(const t of [-1,1])stool(x+s*.52,z+t*(.698+.038*Math.sin(z*s+x)));
  }

  // Lidded project boxes, orange ends on the maker room tubs.
  function bin(x,y,z,w,h,c,n){
    b(x,y,z,w,h,.341,c);
    b(x,y+h,z,w+.022,.025,.365,trim);
    panel('plain',x,y+h*.32,z-.174,w*.39,h*.45,pi,pearl);
    panel('plain',x,y+h*.49,z-.175,w*.27,.012,pi,graphite);
    for(const s of [-1,1])b(x+s*(w/2-.036),y+h-.037,z-.184,.076,.059,.017,maker?'#eb623e':paint[n%8]);
  }
  // Back wall of pale open shelving. Darker backs model the occlusion
  // inside the bays without requiring real shadow maps.
  for(let i=0;i<5;i++){
    const x=(i-2)*1.794,z=11.478;
    shadow(x,z,1.89,.927,.35);
    b(x,.011,z,1.784,.751,.541,'#93948f');
    for(let j=-1;j<=1;j++){
      b(x+j*.584,.062,z-.279,.571,.65,.048,'#d5d6d2');
      b(x+.204+j*.584,.516,z-.326,.027,.11,.045,graphite);
    }
    b(x,.737,z,1.787,.067,.609,pearl);
    // The painted wall takes the two bays at the window end.
    if(i<2&&!maker){
      for(let j=0;j<3;j++)if((i+j)%3)bin(x+(j-1)*.52,.804,z,.436,.197,paint[(i+j)%8],i+j);
      continue;
    }
    if(i%2&&!maker){
      pin(x,1.134,11.74,i+2,1.105,pi);
      for(let j=0;j<3;j++)bin(x+(j-1)*.52,.804,z,.436,.197,paint[(i+j)%8],i+j);
      continue;
    }
    b(x,.791,11.739,1.776,1.656,.052,'#abada6');
    for(const s of [-1,1])b(x+s*.863,.804,z,.048,1.667,.494,pearl);
    for(let j=0;j<4;j++){
      const y=.804+j*.415;
      b(x,y+.38,z,1.777,.042,.503,pearl);
      for(let k=0;k<3;k++){
        const n=i*37+j*7+k*13,u=x+(k-1)*.537;
        if(n%7===0)continue;
        if(n%4===0){
          for(let q=0;q<6;q++)b(u-.18+.071*q,y,z,.065,.302-.021*(q%3),.348,kit[(n+q)%8]);
        }else bin(u,y,z,.483,.219+(n%3)*.026,maker?(n%5?'#bdcdd4':'#7399b5'):kit[n%8],n);
      }
    }
  }
  // Low cupboards below the sill. A segmented counter runs over them.
  const edge=4.733;
  shadow(edge,5.837,.872,8.667,.31);
  b(edge,0,5.837,.609,maker?.769:.529,8.533,'#737473');
  for(let j=0;j<15;j++){
    const z=1.861+j*.568;
    b(edge-.314,.064,z,.032,.662,.56,'#d5dad8');
    b(edge-.347,.612,z,.034,.028,.136,graphite);
  }
  if(maker)b(edge,.769,5.837,.683,.067,8.61,maple);
  else washCounter(W);

  return {b,shadow,rod,panel,plane,cyl,pin,bin};
}

export function makeArt(W){
  // Plates by the door, at inferred heights.
  artwork(W);
  const {b,shadow,rod,cyl,plane,panel,pin}=studio(W,false);
  easelWall(W,pin);
  b(-2.69,.804,11.776,3.6,2.66,.03,'#3a3d40');
  artMural(W,-2.69,.81,11.7595,3.58,2.64,pi);
  hatRow(W,[[1.2,2.52,11.795,pi,'#24262b',0],[1.79,2.6,11.795,pi,'#e7e1d2',1],[2.38,2.52,11.795,pi,'#2c5d9c',0]]);
  // Retain the first and last of the original exhibition canvases.
  for(const j of [0,3]){
    const z=j?9.881:3.481,x=-4.117;
    shadow(x-.19,z,.896,1.055,.33);
    for(const s of [-1,1])rod([x,0,z+s*.443],[x,1.875,z+s*.09],.061,maple);
    rod([x-.674,0,z],[x,1.867,z],.069,maple);
    b(x,.287,z,.068,.054,.792,maple);
    b(x,.663,z,.064,1.304,.101,maple);
    b(x+.063,.616,z,.167,.059,1.046,birch);
    b(x+.063,.675,z,.053,1.073,.858,paper);
    panel('studies',x+.091,.675,z,.858,1.073,pi/2,pearl,page([0,5,3,6][j]));
    b(x+.06,1.748,z,.12,.065,.149,maple);
    b(x+.122,1.754,z,.027,.049,.041,graphite);
  }
  // Hide the ends of shafts where they meet a ferrule or a crosspiece.
  const joined=(a,b,w,c)=>W.beam('plain',W.V(...a),W.V(...b),w,w,c,true);
  function brushes(x,y,z,n){
    cyl('plain',x,y,z,.065,.129,paint[n%8],10,.076,2);
    cyl('plain',x,y+.129,z,.068,.003,ink,10,.068,2);
    for(let k=0;k<5;k++){
      const dx=.087*Math.sin(k*2.5+n),dz=.083*Math.cos(k*2.5+n);
      const point=(h)=>[x+dx*h,y+(.198+k*.037)*h,z+dz*h];
      joined(point(.28),point(.94),.011,k%2?maple:ink);
      rod(point(.94),point(1.07),.016,steel);
      rod(point(1.07),point(1.19),.014,paint[(n+k)%8]);
    }
  }
  function tray(x,y,z){
    b(x,y,z,.326,.018,.177,graphite);
    for(let j=0;j<8;j++)b(x-.114+j%4*.076,y+.018,z+(j<4?-.041:.041),.065,.009,.061,paint[j]);
  }
  // 2023 Showcase brush table. Borrow the openwork feet from the dark
  // foreground stand and the hanging brushes from the rack behind it.
  // The stepped braces, individual cords and ink colours are inferred.
  function hanging(x,y,z){
    const wood='#553429',edge='#845537';
    b(x,y,z,.512,.033,.151,wood);
    for(const s of [-1,1]){
      const X=x+.194*s;
      b(X,y+.033,z,.026,.542,.029,wood);
      b(X,y+.543,z,.041,.019,.043,edge);
      b(X,y+.033,z,.049,.054,.063,edge);
      const foot=[X+.052*s,y+.082,z];
      joined([X,y+.038,z],foot,.015,wood);
      joined(foot,[X,y+.156,z],.015,wood);
    }
    b(x,y+.515,z,.482,.026,.032,edge);
    b(x,y+.061,z,.38,.017,.019,edge);
    for(let i=-2;i<=2;i++){
      const u=x+i*.067,tip=y+.092+.015*Math.abs(i)+.008*(i%2);
      for(const s of [-1,1])joined([u,y+.477,z],[u+.012*s,y+.518,z],.004,ink);
      b(u,tip+.091,z,.014,y+.482-tip-.091,.014,i%2?maple:birch);
      b(u,tip+.054,z,.021,.038,.023,ink);
      cyl('plain',u,tip,z,.002,.055,i%2?'#c6ad8e':'#665043',6,.012,1);
    }
  }
  // A turquoise dish beside a squared ink stone. Build the flared shoulder,
  // rolled lip and dark inner well in the existing batch, without glass.
  function rinse(x,z){
    b(x+.184,.802,z+.158,.116,.021,.104,'#383639');
    cyl('plain',x+.184,.823,z+.158,.044,.003,'#171d25',12,.044,2);
    const u=x-.196,v=z+.177;
    cyl('plain',u,.802,v,.041,.034,'#449caa',12,.076,0);
    cyl('plain',u,.836,v,.076,.022,'#85d5d9',12,.068,0);
    const ring=(a,r,h)=>[u+r*Math.cos(a),h,v+r*Math.sin(a)];
    for(let k=0;k<12;k++){
      const a=k*pi/6,c=(k+1)*pi/6,t=(a+c)/2;
      const lip=q=>ring(q,.057,.861),water=q=>ring(q,.052,.847);
      W.buf('plain').quad(ring(a,.068,.858),ring(c,.068,.858),lip(c),lip(a),
        [0,1,0],uv,W.lin('#c9f1e9'));
      W.buf('plain').quad(lip(a),lip(c),water(c),water(a),
        [-.94*Math.cos(t),.34,-.94*Math.sin(t)],uv,W.lin('#5ba5aa'));
    }
    cyl('plain',u,.846,v,.052,.001,'#336a77',12,.052,2);
  }
  function fruit(x,y,z,n){
    const c=n%2?'#dc5429':'#ffb02f';
    turned(W,'plain',x,y,z,[[.03,0],[.062,.022],[.077,.06],[.071,.1],[.047,.134],[.016,.137],[0,.126]],c,W.compact?10:12);
    rod([x,y+.126,z],[x-.021,y+.184,z],.01,ink);
    b(x+.031,y+.153,z,.079,.014,.038,leaf,-.41,0,.28);
  }
  for(const [j,[x,z]] of positions.entries()){
    if(j===0){drawingTable(W,x,z);continue}
    for(const s of [-1,1]){
      const u=x+s*.539;
      plane('studies',u,.803,z+.209,.381,.481,paper,page((j+(s>0?2:5))%8));
      b(u,.802,z-.289,.41,.008,.353,paper,.087*s);
      b(u+.243,.803,z+.184,.019,.013,.263,maple,.164*s);
      b(u-.089,.813,z-.225,.018,.016,.217,ink,.751*s);
    }
    brushes(x,.8,z-.302,j);
    tray(x,.8,z+paletteZ(j));
    if(rackTable(j)){
      hanging(x,.8,z);
      rinse(x,z);
    }else{
      fruit(x,.8,z,j);
      fruit(x-.158,.8,z+.029,j+1);
    }
  }
  for(const z of [2,5.1,6.24,9.924])brushes(4.617,.836,z,Math.floor(z));
  // Demonstration still life, with the same citrus motif as the prints.
  b(0,.8,.655,1.383,.015,.753,teal,.072);
  turned(W,'plain',-.27,.815,.616,[[.112,0],[.139,.09],[.161,.2],[.152,.26],[.088,.335],[.066,.38],[.073,.435],[.058,.435],[.05,.38]],blue,18);
  for(let j=0;j<6;j++){
    const x=-.27+.212*Math.cos(j*6.95),y=1.469+.117*Math.sin(j*1.24),z=.616+.141*Math.sin(j*6.95);
    rod([-.27,1.237,.616],[x,y,z],.009,leaf);
    cyl('plain',x,y,z,.019,.077,j%2?sun:red,8,.071);
  }
  for(let i=0;i<5;i++)fruit(.111+.154*(i%3),.815,.621+.159*(i>>1),i);
  hanging(-1.029,.8,.715);
  tray(1.143,.8,.927);
  brushes(1.119,.8,.569,4);
}

export function makeMaker(W){
  const {b,shadow,rod,plane,cyl,bin}=studio(W,true);
  // Open kits on the side wall, with loose parts in divided bins.
  for(let i=0;i<4;i++){
    const z=3.49+i*2;
    shadow(-4.815,z,.76,2.083,.24);
    b(-5.047,.067,z,.072,2.512,1.968,graphite);
    for(const s of [-1,1])b(-4.81,.059,z+s*.968,.457,2.54,.051,steel);
    for(let j=0;j<5;j++){
      const y=.079+j*.49;
      b(-4.807,y,z,.512,.043,1.991,pearl);
      for(let k=0;k<4;k++){
        const n=i*11+j*7+k,u=z+(k-1.5)*.471;
        const c=kit[n%8];
        if(n%5===0){
          for(let m=0;m<4;m++)b(-4.755,y+.046+m*.072,u,.321,.063,.39,paint[(n+2*m)%8]);
        }else{
          b(-4.756,y+.043,u,.395,.291,.407,c);
          b(-4.546,y+.217,u,.033,.146,.418,c);
          W.panel('plain',-4.527,y+.231,u,.226,.091,pi/2,pearl);
          W.panel('plain',-4.525,y+.269,u,.132,.016,pi/2,ink);
        }
      }
    }
  }
  // A table-sized Warren truss. Cross members tie the sides together.
  function bridge(x,y,z,r){
    const d=.221*r,l=.256*r,h=.326*r,w=.034*r;
    b(x,y,z,6.6*l,.063*r,2.32*d,graphite);
    for(let j=0;j<6;j++){
      const u=x+(j-3)*l;
      b(u+l*.5,y+.062*r,z,l-.006,.021*r,2.24*d,birch);
      b(u+l*.5,y+h+.08*r,z,w,w,d*2,sun);
      for(const s of [-1,1]){
        const k=z+s*d;
        for(const dx of [0,l])rod([u+dx,y+.083*r,k],[u+l*.5,y+h+.083*r,k],w,red);
      }
    }
    for(const s of [-1,1]){
      b(x,y+.072*r,z+s*d,6.21*l,w,w,red);
      b(x,y+h+.072*r,z+s*d,5.14*l,w,w,red);
    }
  }
  // Colourful plate puzzle and miniature planted plots, inspired by
  // the wood table and garden model in the school Showcase pictures.
  function puzzle(x,y,z,n){
    // The 2023 close-up resolves teeth around the foam tiles, a sheet
    // over the yellow half and the two little eyes on the blue half.
    const foam=s=>s<0?'#f2c740':'#5daeda';
    for(const s of [-1,1]){
      b(x+.302*s,y,z,.536,.026,.783,foam(s));
      for(let i=0;i<4;i++){
        const v=z+(i-1.5)*.196;
        b(x,y,v+.049*s,.068,.026,.097,foam(s));
        b(x+s*.585,y,v,.03,.026,.096,foam(s));
        for(const d of [-1,1])b(x+s*(.102+.131*i),y,z+d*.407,.066,.026,.031,foam(s));
      }
      for(let j=0;j<8;j++){
        const u=x+.289*s+(j%2-.5)*.252,v=z+(Math.floor(j/2)-1.5)*.185;
        if(s<0&&j>=2&&j<6||s>0&&j===3||(n+j+s)%6===0)continue;
        const c=s>0&&j===7?ink:kit[(n+j*5+s+8)%8];
        b(u,y+.026,v,.177,.048,.077,c);
        b(u+s*.047,y+.026,v-.061,.083,.046,.064,c);
        if(!W.compact)for(const du of [-.047,.047])cyl('plain',u+du,y+.074,v,.017,.009,c,7,.017,2);
      }
      cyl('plain',x+.42+s*.026,y+.026,z-.076,.025,.028,pearl,9,.025,2);
      cyl('plain',x+.42+s*.026,y+.054,z-.076,.012,.004,ink,8,.012,2);
    }
    plane('studies',x-.302,y+.028,z-.023,.401,.302,paper,page(5));
  }
  function garden(x,y,z){
    b(x,y,z,1.42,.044,.831,'#328363');
    b(x,y+.044,z,1.366,.009,.168,birch);
    b(x,y+.044,z,.171,.011,.787,birch);
    for(const s of [-1,1])for(const t of [-1,1]){
      const u=x+s*.349,v=z+t*.233;
      b(u,y+.044,v,.452,.033,.242,'#95b643');
      for(let j=-1;j<=1;j++){
        const X=u+j*.129,h=.123+Math.abs(j+t+s)*.054;
        cyl('plain',X,y+.077,v,.019,h,maple,6,.019,0);
        cyl('plain',X,y+h,v,.085,.211,j===0?'#cab92f':j>0?'#357e3f':'#709931',7,.026);
      }
    }
  }
  modelShow(W,shadow);
  for(const [i,[x,z]] of worktables.entries()){
    if(i===2)garden(x,.8,z);
    else if(i===0||i===3)puzzle(x,.8,z,i);
    else bridge(x,.8,z,.69);
    bin(x+.804,.8,z-.29,.326,.148,'#b3c6cc',i);
    plane('studies',x-.821,.802,z-.16,.316,.41,paper,page(i));
    b(x-.812,.803,z+.137,.187,.016,.017,sun,.287);
    for(let j=0;j<6;j++)b(x+.776+.124*Math.sin(i+j*2.62),.8,z+.052+j*.072,.096,.044,.057,kit[(j+i)%8],j*.143);
  }
  for(let j=0;j<8;j++)bin(4.678,.836,2.245+j*.993,.413,.187,kit[j],j);
  bridge(0,.8,.681,1.18);
  bin(1.211,.8,.762,.433,.218,'#a1bfc5',3);
  plane('studies',-1.205,.802,.67,.427,.536,paper,page(0));
}
