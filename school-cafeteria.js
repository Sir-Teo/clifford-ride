// The Student Cafeteria view in the school's facilities gallery.
// See docs/school-dining.md for the source and estimated dimensions.
import {clock,exitSign,switches} from './school-room-fittings.js';
import {steel,pi,ink,trim,pearl} from './school-fittings.js';
export const cafeViews=[
  [-5.683,1.506,9.446,46,-10.1,51],
  [4.438,1.22,9.26,308,-8,67],
  [-3.55,1.405,3.09,210,-13,56],
  [4.95,1.58,2.04,227,-9,66],
  [-3.574,1.262,6.189,120,-21,53],
  [-3.492,1.475,9.936,333,-16,54]
];
const rows=[-2.367,-.544,1.279,3.102],sides=[-1,1],uv=[[0,0],[1,0],[1,1],[0,1]];
const enamel='#eee9df',pewter='#bfc3bf',rail='#2e2c29',seat='#453630';
const windows=[1.403,4.105,7.027,9.469];
const vents=[2.73,8.336];

// The fixed seats and their low crossbars leave just three aisles.
// Clear the table ends before cutting across to the west entrance.
export function cafeteriaExit(x,z){
  if(z<.65)return [x,1];
  if(z>8.92&&x> -5.42&&x<4.08&&(x> -3.29||x< -3.79))
    return z<9.51||z>9.91?[x,9.7]:[-3.55,9.7];
  if(z>1.17){
    if(x< -5.35)return [-5.53,x> -5.42?z:1];
    if(x< -3.2)return [-3.55,z<9.91&&(x< -3.74||x> -3.33)?z:1];
    if(x>3.94)return x>4.83||x<4.22?[4.52,z]:[4.52,1];
    return [x,1];
  }
}

// Bake the window spill and contact shadows into the glazed square tiles.
// A separate thin canvas catches the same light on all four tabletops.
function finishes(W){
  const {art,compact}=W;
  let seed=841;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function haze(g,x,y,w,h,c){
    g.save();g.translate(x,y);g.scale(w,h);
    const a=g.createRadialGradient(0,0,0,0,0,1);
    a.addColorStop(0,c);a.addColorStop(.31,c);a.addColorStop(1,c.slice(0,7)+'00');
    g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
  }
  art('diningFloor',compact?640:1024,compact?568:906,(g,w,h)=>{
    g.scale(w/11.8,h/10.44);g.translate(5.9,0);
    g.fillStyle='#8a8481';g.fillRect(-5.9,0,11.8,10.44);
    for(let i=-10;i<10;i++)for(let j=0;j<18;j++){
      g.fillStyle=['#d4cfc6','#d0ccc7','#d6d0ca'][r()*3|0];
      g.fillRect(.6*i,j*.6,.594,.594);
    }
    for(const x of sides)haze(g,x*6,5.2,.99,14,'#392f2664');
    for(const x of [-3.42,-1.17,1.15,3.45])haze(g,x,.19,1.87,2.58,'#fffdff67');
    for(const z of windows){
      haze(g,5.2,z,4,1.76,'#fffdf9b5');
      haze(g,2.4,z,3.64,1.4,'#fffdf949');
    }
    for(const z of vents)haze(g,5.52,z,.731,.639,'#282329a9');
    haze(g,-5.41,1,2.19,.847,'#fffdeca3');
    for(const x of rows){
      haze(g,x,5.369,1.294,6.641,'#3026235a');
      for(let k=0;k<10;k++){
        const z=1.874+k*.777;
        for(const t of sides){
          haze(g,x+t*.533,z+.043,.392,.413,'#40393352');
          if(t===-1)haze(g,x-.56,z,.161,.168,'#221c1ba8');
        }
        if(k%2===1)haze(g,x,z,.136,.144,'#292227b0');
      }
    }
    haze(g,-4.61,5.43,1.21,6.661,'#3e3430a8');
    for(const s of sides)for(const z of [2.379,4.063,5.832,7.259,8.663])haze(g,-4.613+s*.529,z,.181,.152,'#2a2723a0');
  });
  art('enamel',896,96,g=>{
    const a=g.createLinearGradient(0,0,896,0);
    for(const [k,c] of [[0,'#c4beb7'],[.19,'#fffefb'],[.37,'#dbd5d0'],[.75,'#ede8de'],[.93,'#fffdf2'],[1,'#dfdbd3']])a.addColorStop(k,c);
    g.fillStyle=a;g.fillRect(0,0,896,96);
    for(let i=0;i<5;i++)haze(g,93.3+i*178.04,48,8,8,'#3a32339f');
    for(const x of [162,269,686])haze(g,x,44,25,77,'#ffffff93');
  });
  art('steelSheet',256,256,g=>{
    const a=g.createLinearGradient(0,0,191,256);
    for(const [k,c] of [[0,'#929496'],[.26,'#dbd9d1'],[.54,'#aaa9a6'],[.81,'#cecdc9'],[1,'#939594']])a.addColorStop(k,c);
    g.fillStyle=a;g.fillRect(0,0,256,256);
    // Broken, warm reflections of the banks of windows on brushed steel.
    haze(g,58,63,92,157,'#5743325a');
    for(const x of [152,187,237])haze(g,x,137,.144*x,135,'#fff4d88c');
    for(let k=0;k<3000;k++){
      g.fillStyle=k%2?'#ffffff12':'#37393d0e';g.fillRect(r()*256,r()*256,r()*57,.62);
    }
  });
  art('serviceSheet',464,288,g=>{
    g.fillStyle='#e4e6e8';g.fillRect(0,0,464,288);
    g.fillStyle='#8b898a';g.fillRect(147,15,176,5);
    g.strokeStyle='#a9a6a7';g.lineWidth=1;
    for(let i=0;i<8;i++)for(let j=0;j<6;j++){
      const x=12+i*55,y=33+j*40;
      g.strokeRect(x,y,55,40);
      for(let n=0;n<4;n++)g.fillRect(x+5,y+6+n*8,15+r()*26,1.65);
    }
  });
  art('milkGlass',256,256,g=>{
    const a=g.createLinearGradient(0,0,0,256);
    a.addColorStop(0,'#d7e8f3');a.addColorStop(.59,'#fbfcfb');a.addColorStop(1,'#dfdbd9');
    g.fillStyle=a;g.fillRect(0,0,256,256);
    for(let j=0;j<106;j++)haze(g,r()*256,127+r()*129,8+r()*36,6+r()*32,j%2?'#adc3b943':'#fffef355');
    // Only the narrow gaps beneath tilted panes have clear views.
    for(let j=0;j<210;j++)haze(g,r()*256,238+r()*22,4+r()*15,4+r()*9,j%2?'#54805395':'#bfd69bab');
  },true);
}

// Narrow metal tumblers stand in the middle of each two-place section.
// Interpret the pale inserts in the sports day table pan as folded paper.
function tumbler(W,x,z){
  const {buf,lin}=W;
  const side=buf('metal');
  const lights=['#d7d1bf','#f4f4e8','#7f7a72','#464e4a','#787b75','#c4c0b6',
    '#bdbab3','#a29d93','#f6f5ef','#908c86','#535755','#c1c2b9'];
  const point=(a,r,y)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)];
  // A shaded funnel under the paper replaces the separate walls and cap.
  // Share the lip vertices, keeping the vertical reflections faceted.
  const cap=side.v(x,.862,z,0,1,0,0,0,...lin('#302f2c')),lip=lin(pewter),inside=lin('#77746f');
  for(let j=0;j<12;j++){
    const a=j*pi/6;
    for(const r of [.041,.035])side.v(...point(a,r,.918),0,1,0,0,0,...lip);
    side.v(...point(a,.035,.918),-.85*Math.cos(a),.53,-.85*Math.sin(a),0,0,...inside);
  }
  for(let j=0;j<12;j++){
    const a=j*pi/6,b=(j+1)*pi/6,t=(a+b)/2;
    const n=[Math.cos(t),-.069,Math.sin(t)];
    const p=point(a,.041,.918),q=point(b,.041,.918);
    side.quad(point(a,.032,.792),point(b,.032,.792),q,p,n,uv,lin(lights[j]),undefined,[.57,.56,1,.94]);
    const i=cap+1+j*3,k=cap+1+(j+1)%12*3;
    side.tri(i,i+1,k,k,i+1,k+1,i+2,cap,k+2);
  }
  // The slips flare beyond the lip at different heights in the 04:42 pan.
  const paper=buf('plain');
  for(const s of sides){
    const a=[x-.022,.91,z+s*.006],b=[x+.022,.91,z+s*.006];
    const c=[x+.04+s*.006,.965+s*.012,z+s*.022],d=[x-.04+s*.006,.964,z+s*.022];
    for(const t of sides)paper.quad(a,b,c,d,[0,-s*t*.28,t*.96],uv,lin(s>0?'#f4efe6':'#fffdf9'));
  }
}

function benches(W){
  const {box,plane,cyl,buf,lin,V,beam}=W;
  const saddle=buf('metal'),tone=lin(seat);
  function stool(x,z){
    // A moulded seat profile curves up at the ends. Taper the corners,
    // then close its underside and each side facing the aisle.
    const path=[-.218,-.19,-.094,0,.094,.19,.218];
    const p=(w,s,t=0)=>[x+s*(Math.abs(w)>.19?.153:.177),.438+.039*(w/.218)**2-t,z+w];
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=(a+b)*.82,f=1/Math.hypot(n,1);
      saddle.quad(p(a,-1),p(b,-1),p(b,1),p(a,1),[0,f,-n*f],uv,tone);
      saddle.quad(p(a,-1,.018),p(b,-1,.018),p(b,1,.018),p(a,1,.018),[0,-f,n*f],uv,tone);
      for(const s of sides)saddle.quad(p(a,s),p(a,s,.018),p(b,s,.018),p(b,s),[s,0,0],uv,tone);
    }
    for(const s of sides){
      const u=s*.218;
      saddle.quad(p(u,-1),p(u,1),p(u,1,.019),p(u,-1,.019),[0,0,s],uv,tone);
    }
    box('plain',x,.398,z,.319,.037,.317,seat);
  }
  for(const x of rows){
    box('plain',x,.749,5.369,.669,.04,7.82,enamel);
    const coords=[[1,0],[1,1],[0,1],[0,0]];
    plane('enamel',x,.79,5.369,.669,7.82,'#eee8dc',coords);
    box('metal',x,.733,5.369,.665,.017,7.813,steel);
    box('metal',x,.677,5.369,.422,.057,7.75,rail);
    for(let k=0;k<10;k++){
      const z=1.874+k*.777;
      if(k%2===1){
        beam('metal',V(x,0,z),V(x,.697,z),.068,.069,rail,true);
        box('metal',x,.146,z,1.193,.066,.067,rail);
        tumbler(W,x,z-.376);
      }
      for(const s of sides){
        const u=x+s*.56;
        if(k%2===0)box('metal',u,.19,z+.387,.068,.072,.842,rail);
        beam('metal',V(u,s<0?.012:.235,z),V(u,.417,z),.064,.067,rail,true);
        if(s>0){
          cyl('plain',u,.401,z,.181,.042,seat,14,.219,1);
          cyl('metal',u,.443,z,.219,.017,seat,14,.21,2);
        }else{
          box('metal',u,0,z,.073,.029,.073,'#1f1f1f');
          stool(u,z);
        }
      }
    }
  }
}

// Open rails behind the inclined end of the serving cabinet. The near
// landing is at waist height and has a separate folded edge and legs.
function service(W){
  const {box,cyl,plane,buf,lin,V,beam}=W;
  const metal=(...p)=>box('metal',...p);
  const brushed=buf('steelSheet');
  const x=-4.613,end=7.327,half=.59,bottom=.886,top=1.447;
  const strip=(z,depth,high,wide)=>{
    metal(x,high-.06,z,wide,.059,depth,pewter);
    plane('steelSheet',x,high,z,wide,depth,'#d3cabd');
    for(const s of sides)metal(x+s*(wide/2-.012),high-.051,z,.027,.055,depth,steel);
  };
  strip(4.811,5.048,bottom,half*2);
  strip(4.725,4.924,top,.988);
  strip(8.027,1.389,bottom,half*2);
  for(const z of [2.379,4.063,5.832,7.259,8.663])for(const s of sides){
    beam('metal',V(x+s*.529,.014,z),V(x+s*.529,.84,z),.048,.048,steel,true);
    metal(x+s*.529,0,z,.056,.055,.056,ink);
  }
  for(const s of sides){
    const a=x+s*.553;
    metal(a,.087,4.783,.042,.747,4.892,steel);
    brushed.quad([a+s*.024,.111,2.423],[a+s*.024,.111,7.194],[a+s*.024,.783,7.194],
      [a+s*.024,.783,2.423],[s,0,0],uv,lin(pewter),undefined,[.54,.54,.83,.86]);
    metal(a,.127,4.799,.081,.054,4.953,pewter);
    for(const z of [2.349,3.694,5.039,6.384,7.252]){
      beam('metal',V(a,.876,z),V(x+s*.457,1.421,z),.041,.043,steel,true);
    }
    metal(x+s*.505,1.024,4.768,.031,.026,4.831,'#8c928f');
    metal(x+s*.471,1.261,4.768,.031,.026,4.831,'#8c928f');
  }
  for(let i=0;i<8;i++){
    const z=2.679+i*.593;
    metal(x,.886,z,.849,.028,.58,'#979b99');
    metal(x,.913,z,.777,.021,.533,'#333638');
    metal(x,.933,z,.727,.01,.487,'#666a68');
    plane('steelSheet',x,.944,z,.721,.482,'#b1b6b4');
    for(const s of sides)metal(x+s*.082,.946,z,.017,.035,.028,steel);
    metal(x,.976,z,.181,.012,.028,steel);
    for(const s of sides)metal(x+.405*s,.91,z,.034,.027,.541,pewter);
  }
  for(const z of [2.304,end]){
    const s=z===end?1:-1;
    const edge=(t,h,e=0)=>{
      const f=(h-bottom)/(top-bottom);
      return [x+t*(half-.103*f),h,z+s*(e-.138*f)];
    };
    const face=(b,t,y,Y,e,m,c)=>{
      const p=(d,h)=>[x+d,h,edge(0,h,e)[2]];
      buf(m).quad(p(-b,y),p(b,y),p(t,Y),p(-t,Y),[0,.239,.971*s],uv,lin(c));
    };
    face(half,.487,bottom,top,0,'steelSheet','#dedcd6');
    metal(x,.885,z,half*2,.031,.061,steel);
    if(s===1){
      metal(x,.093,z-.089,1.103,.737,.058,steel);
      brushed.quad([x-.537,.123,z-.056],[x+.537,.123,z-.056],[x+.537,.783,z-.056],
        [x-.537,.783,z-.056],[0,0,1],uv,lin('#a3a6a1'));
    }
    for(const d of sides){
      beam('metal',V(...edge(d,bottom)),V(...edge(d,top)),.031,.032,pewter);
      metal(x+d*.383,1.415,z-.123*s,.062,.036,.038,steel);
    }
    if(s===1){
      face(.287,.287,1.067,1.438,.005,'serviceSheet',pearl);
      for(const d of sides)metal(x+d*.264,1.421,z-.122,.046,.022,.014,'#dad9d2');
      metal(x,.938,z-.003,1.171,.011,.012,steel);
      metal(x,.916,z+.002,1.171,.008,.011,ink);
    }
  }
  // Thin bright rims on the top shelf in the facilities photograph.
  // A shared fan hollows each dish without a second solid cap.
  const dishes=buf('plain'),rim=lin(pearl),inside=lin('#d8d4c9');
  for(const [i,z] of [4.137,4.876,5.55,6.1,6.81].entries()){
    const u=x-.18+.061*Math.cos(i*5.1);
    cyl('plain',u,top,z,.111,.027,pearl,18,.165,0);
    const centre=dishes.v(u,top+.006,z,0,1,0,0,0,...inside);
    for(let j=0;j<18;j++){
      const a=j*pi/9,c=Math.cos(a),s=Math.sin(a);
      for(const r of [.165,.143])dishes.v(u+r*c,top+.027,z+r*s,0,1,0,0,0,...rim);
      dishes.v(u+.143*c,top+.027,z+.143*s,-.145*c,.989,-.145*s,0,0,...inside);
    }
    for(let j=0;j<18;j++){
      const a=centre+1+j*3,b=centre+1+(j+1)%18*3;
      dishes.tri(a,a+1,b,b,a+1,b+1,a+2,centre,b+2);
    }
  }
}

function air(W){
  const {box,panel,beam,V}=W;
  const b=(...p)=>box('plain',...p);
  const ac='#dbc897';
  for(const z of vents){
    const x=5.515;
    b(x,0,z,.447,2.218,.662,ac);
    b(x-.237,1.641,z,.034,.463,.594,'#292822');
    for(let j=0;j<7;j++)b(x-.269,1.672+j*.066,z,.051,.019,.568,'#c9b789',0,0,.214);
    for(let j=0;j<6;j++)b(x-.228,.16+.056*j,z,.027,.022,.59,'#a9976c');
    b(x-.231,1.346,z-.213,.024,.236,.114,'#c4c0b8');
    panel('glow',x-.247,1.445,z-.213,.088,.107,-pi/2,'#bbcacb');
    for(let j=0;j<3;j++)b(x-.249,1.36+j*.023,z-.213,.01,.017,.081,steel);
    for(let j=-3;j<=3;j++){
      const v=j*.032;
      b(x-.235,1.307-2.85*v*v,z+v,.025,.021,.035,ink,-pi/2,0,-.157*j);
    }
  }
  // Suspended screened boxes, thin hangers and a shallow supply trunk.
  for(const [x,z,a] of [[5.69,2.717,-pi/2],[5.69,8.336,-pi/2],[-1.351,.183,0]]){
    const s=Math.sin(a),c=Math.cos(a);
    const pt=(u,y,d)=>V(x+c*u+s*d,y,z-s*u+c*d);
    const block=(u,y,d,w,h,l,col)=>box('plain',...pt(u,y,d).toArray(),w,h,l,col,a);
    block(0,2.693,0,.588,.417,.251,'#c4c0b6');
    block(0,2.728,.122,.532,.331,.027,'#585957');
    // The far fixture in the gallery has a fine grid and a shallow
    // dip between the hanger shoulders. Keep the bars on the screen.
    const grille=(u,y,d,w,h,c)=>panel('plain',...pt(u,y,d).toArray(),w,h,a,c);
    for(let k=-6;k<=6;k++)grille(k*.037,2.728,.137,.006,.331,'#76736b');
    for(let k=1;k<5;k++)grille(0,2.722+k*.066,.139,.532,.012,'#8e8b81');
    for(const d of sides){
      block(d*.244,2.667,.144,.025,.491,.016,steel);
      const shoulder=pt(d*.172,3.263,.102);
      beam('metal',pt(d*.244,3.147,.144),shoulder,.014,.014,steel);
      beam('metal',shoulder,pt(0,3.233,.074),.014,.014,steel);
    }
    block(0,3.224,.074,.019,.256,.019,steel);
  }
}

function diningRoom(W){
  const {box,panel,beam,V,plane,buf,lin}=W;
  const b=(...p)=>box('plain',...p);
  plane('diningFloor',0,0,5.22,11.8,10.44,'#e6e2e0');
  b(0,3.48,5.22,11.87,.14,10.56,'#f3ebda');
  // Leave a 1.55 × 2.35 m opening at the end of the serving line.
  // Split the skirting too so the sill is flush with the tiled floor.
  for(const [s,a,c] of [[1,0,10.44],[-1,0,.169],[-1,1.831,10.44]]){
    b(5.972*s,0,(a+c)/2,.144,3.48,c-a,'#f1e7de');
    b(5.879*s,0,(a+c)/2,.041,.103,c-a,steel);
  }
  b(-5.972,2.416,1,.144,1.064,1.662,'#f1e7de');
  for(const s of sides){
    b(-5.952,0,1+.803*s,.184,2.35,.056,trim);
    b(0,0,5.22+5.292*s,11.8,3.48,.144,'#eee8e7');
    b(0,0,5.22+5.201*s,11.8,.106,.038,steel);
  }
  b(-5.952,2.35,1,.184,.066,1.662,trim);
  // Keep the tube pairs as light sources. Only the undersides of
  // the recessed trays and cross grilles are visible from the floor.
  const underside=(u,y,v,w,d,col)=>{
    const p=(i,j)=>[u+i*w/2,y,v+j*d/2];
    buf('plain').quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),[0,-1,0],uv,lin(col));
  };
  for(const x of [-3.943,-.052,3.929])for(const z of [1.2,4.112,7.024,9.436]){
    b(x,3.448,z,.488,.033,1.217,'#c3bfb4');
    underside(x,3.446,z,.417,1.11,'#948d7b');
    for(const e of sides)box('glow',x+e*.109,3.429,z,.114,.021,1.068,'#fff9ec');
    for(let j=-4;j<=4;j++)underside(x,3.426,z+j*.121,.444,.02,trim);
  }
  for(const z of [.204,5.718]){
    b(5.775,0,z,.268,3.48,.412,trim);
    b(5.749,3.232,z,.323,.248,.51,trim);
    if(z<1){
      for(let i=0;i<3;i++)b(5.592-i*.068,0,.157,.041,3.48,.039,'#cbc6b9');
      for(const y of [.57,1.64,2.99])b(5.522,y,.165,.211,.025,.052,steel);
    }
    b(5.63,1.378,z,.035,.13,.098,trim);
    panel('plain',5.61,1.413,z,.051,.064,-pi/2,steel);
  }
  // Transoms and paired awning sashes. Offset the lower edges so their
  // stays and the dark opening below the pivot are visible from the aisle.
  const frost=[[0,.13],[1,.13],[1,1],[0,1]];
  for(const [i,z] of windows.entries()){
    const w=i===3?1.385:2.023;
    panel('milkGlass',5.88,.885,z,w,2.074,-pi/2,'#ffffff',i===1||i===2?uv:frost);
    for(const t of [-1,0,1])b(5.832,.859,z+t*w/2,.118,2.134,.058,steel);
    for(const y of [.847,1.545,2.249,2.948])b(5.843,y,z,.084,.047,w,steel);
    b(5.777,.806,z,.27,.052,w+.132,pearl);
    if(i===1||i===2)for(const t of sides){
      const Z=z+t*w/4;
      for(const j of [0,1]){
        const y=.918+j*.704;
        const swing=(i===2||j===0)?.144:.021;
        for(const d of sides){
          const v=Z+d*(w/4-.048);
          beam('metal',V(5.814-swing,y,v),V(5.814,y+.62,v),.031,.028,trim,true);
          beam('metal',V(5.812,y+.036,v),V(5.817-swing*.672,y+.212,v),.017,.016,ink,true);
        }
        const pane=(s,k)=>[5.814-swing*(1-k),y+.62*k,Z+s*(w/4-.048)];
        buf('milkGlass').quad(pane(-1,0),pane(1,0),pane(1,1),pane(-1,1),
          [-.973,.225,0],frost,lin(j?'#eff6fb':'#f4f8fc'));
        b(5.812-swing,y,Z,.043,.044,w/2-.069,trim);
        b(5.792-swing,y+.013,Z,.036,.031,.106,steel);
      }
    }
  }
  b(5.75,.859,4.732,.155,.112,.396,'#cd6a33');
  b(5.747,.971,4.732,.171,.014,.412,'#e49253');
  for(const [i,x] of [-4.172,-.073,3.346].entries()){
    const door=i===1;
    const y=door?.039:.851,w=door?2.194:2.683;
    panel('milkGlass',x,y,.051,w,2.939-y,0,'#fffcfb',frost);
    for(const t of [-1,0,1])b(x+t*w/2,y,.092,.063,2.97-y,.082,trim);
    for(const h of [y,1.531,2.253,2.923])b(x,h,.108,w+.059,.048,.091,trim);
    if(door){
      for(const t of sides)box('metal',x+t*.137,.919,.191,.034,.513,.044,steel);
    }else b(x,.796,.126,w+.085,.062,.293,pearl);
  }
  for(const s of sides){
    const x=-3.876+s*.521;
    b(x,.01,10.37,1.047,2.508,.129,steel);
    panel('milkGlass',x,.154,10.291,.943,2.245,pi,'#ffffff',frost);
    box('metal',x-s*.34,.923,10.216,.041,.519,.055,steel);
  }
}

export function makeCafeteria(W){
  finishes(W);
  diningRoom(W);
  service(W);
  air(W);
  benches(W);
  // Inferred wall fittings beside the serving line.
  const wall=-5.899;
  exitSign(W,wall,2.56,1,Math.PI/2);
  switches(W,wall,2.16,Math.PI/2,4);
  clock(W,wall,2.55,4.85,Math.PI/2,.19);
  for(const z of [3.1,6.6])W.panel('serviceSheet',wall+.004,1.52,z,.93,.58,Math.PI/2,pearl);
}
