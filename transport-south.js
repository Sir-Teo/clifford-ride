// 祈福交通中心, facing 祈福名望天下. The eight-by-four glazed visor,
// underlined inscription and two eight-bladed fans follow the 2022
// opening photographs. The 2025 views show colourful hoardings and
// three kerbside shuttles. Depths, glazing divisions and levels inside
// the building are estimates. Keep the road clear along the sloping edge.
import {ensureClubGlass} from './club-walk.js';
import {stationDiamonds} from './transport-sides.js';

const steel='#263542',aluminium='#87979e',ink='#162128',cream='#f3f2eb',
  granite='#272c32',silver='#cdd3d5',glass='stationGlass';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const font='"Noto Sans SC","Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';

function frontage(env,t){
  const [x,z]=t.p[2],[X,Z]=t.p[3],L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L;
  const yaw=Math.atan2(-s,c),point=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v];
  const level=u=>env.ground(x+c*u,z+s*u);
  const box=(u,y,v,w,h,d,col,m='metal',turn=0,tilt=0)=>
    env.box(m,...point(u,y,v),w,h,d,col,yaw+turn,0,tilt);
  const label=(txt,u,y,v,w,h,o)=>env.sign(txt,...point(u,y,v),yaw,w,h,o);
  function pane(a,b,y,Y,v,col,m='metal',mapping=uv){
    env.buf(m,x,z).quad(point(a,y,v),point(b,y,v),point(b,Y,v),point(a,Y,v),
      [-s,0,c],mapping,env.lin(col));
  }
  function flat(a,b,v,V,y,col,m='metal'){
    env.buf(m,x,z).quad(point(a,y,v),point(a,y,V),point(b,y,V),point(b,y,v),
      [0,1,0],uv,env.lin(col));
  }
  return {env,p:t.p,top:t.top,L,box,level,pane,flat,label,point,
    across:[c,0,s],out:[-s,0,c],
    light:env.mats?.courtGlow?'courtGlow':'white',
    canopy:env.mats?.clubGlass?'clubGlass':'metal',
    cylinder:(u,y,v,r,h,col)=>env.cyl('metal',...point(u,y,v),r,h,col,10)};
}

// One deep reveal in the middle of the curtain wall. The flanking
// sections project slightly in front of the eight-bay visor.
function curtain({env,p,top,L,pane,box,label}){
  const base=43.9,end=L-8.25;
  for(const [a,b,v,n] of [[0,25,.08,16],[25,46,0,14],[46,end,.08,24]]){
    const width=(b-a)/n;
    pane(a,b,base,top,v,steel);
    for(let j=0;j<n;j++){
      const u=a+j*width;
      for(let i=0;i<10;i++){
        const y=base+i*(top-base)/10;
        const col=['#729db9','#719bb5','#729ab4','#749fba'][(3*j+5*i+Math.floor(j*i/8))%4];
        pane(u+.019,u+width-.019,y+.035,y+(top-base)/10-.023,v+.035,col,glass);
      }
    }
    for(let i=0;i<=10;i++){
      const y=base+i*(top-base)/10;
      if(i%5===0)box((a+b)/2,y-.13,v+.11,b-a,.13,.32,i===10?steel:'#374956');
      else pane(a,b,y-.032,y+.035,v+.066,steel);
    }
    if(a!==25)for(let j=0;j<=n;j+=4){
      const u=a+j*width,lo=u>15.36&&u<21.64?43.9:37.55;
      box(u,lo,.255,.225,top-lo,.582,steel);
      pane(u-.077,u+.077,lo+.13,top-.04,.558,'#58646b');
      for(const y of [43.75,52.12])box(u,y,.38,.286,.197,.428,ink);
    }
  }
  box(L/2,top-.935,-.13,L,.935,.26,steel);
  box(L/2,top-.08,-.057,L,.08,.542,aluminium);
  // Diamond cladding and the deep, pale billboard at the eastern end.
  stationDiamonds(env,p[2],p[3],end,L,37.55,top-.08,.09);
  for(let j=0;j<3;j++){
    const y=45.02+4.813*j;
    box(end+.394,y,.187,.785,1.677,.474,steel);
    pane(end,end+.788,y+.06,y+1.603,.45,'#6f98b7',glass);
  }
  const u=(end+L)/2;
  box(u,42.2,.195,6.23,14.43,.29,'#ac9d95');
  label('',u,49.415,.358,5.82,14.03,{bg:'#e0eae1',draw:billboard,glow:.25});
}

// The advertiser in the oblique 2025 photo is illegible. Echo only
// the blue-and-yellow lettering and pale green foliage on ivory.
function billboard(g,w,h){
  g.save();g.scale(w/290,h/700);
  let seed=1936;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(const [x,y,r] of [[311,246,133],[138,655,188],[-24,435,97]]){
    for(let j=0;j<365;j++){
      const a=rand()*Math.PI*2,d=Math.sqrt(rand())*r;
      g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,2+rand()*8,0,Math.PI*2);
      g.fillStyle=['#93b953','#bbcd88','#eff2c5','#50856b','#678f54'][Math.floor(rand()*5)];
      g.fill();
    }
  }
  g.font='800 15px '+font;g.fillStyle='#777e78';g.fillText('祈福缤纷世界',79,52);
  g.fillStyle='#6284ac';g.font='800 42px '+font;g.fillText('缤纷世界',103,149);
  g.fillStyle='#e4b356';g.fillRect(12,179,163,55);
  g.fillStyle='#fffde9';g.font='800 36px '+font;g.fillText('祈福新邨',93,206);
  g.restore();
}

// Mirrored entry band. Letter spacing and two independent baselines
// allow both inscriptions to stay legible from an oblique street angle.
function title(g,w,h){
  g.save();g.scale(w/1350,h/285);
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  function raised(txt,x,y,m){
    g.fillStyle='#1b293d';g.fillText(txt,x-8,y+10,m);
    g.fillStyle='#9baeba';g.fillText(txt,x-4,y+5,m);
    g.fillStyle='#fffff9';g.fillText(txt,x,y,m);
  }
  g.font='900 137px '+font;
  for(const [i,ch] of [...'祈福交通中心'].entries())raised(ch,153+i*209,66,145);
  g.font='700 72px Arial,sans-serif';
  const english='CLIFFORD TRAFFIC CENTER';
  raised(english,675,200,1100);
  // A narrow inverted reflection in the black fascia is visible in
  // the October 2025 oblique views, clipped just below the lettering.
  g.scale(1,-.356);
  g.fillStyle='#33404e';g.fillText(english,675,-714,1100);
  g.restore();
}

// The double-height visor is open below. Each of the 32 laminated
// panels sits on dark steel purlins with a line of recessed downlights.
function visor({box,flat,canopy,light,env,point,across,out,p}){
  const steelwork=env.buf('metal',...p[2]),lenses=env.buf(light,...p[2]);
  const shell=env.lin('#1d252c'),lens=env.lin('#fff4d8');
  function pendant(u,v){
    const rim=[],r=.082;
    for(let k=0;k<8;k++){
      const angle=k*Math.PI/4,c=Math.cos(angle),s=Math.sin(angle);
      const n=[across[0]*c+out[0]*s,0,across[2]*c+out[2]*s];
      const pos=point(u+r*c,43.427,v+r*s);
      steelwork.v(...pos,...n,0,0,...shell);
      steelwork.v(pos[0],43.698,pos[2],...n,0,1,...shell);
      rim.push(lenses.v(...pos,0,-1,0,0,0,...lens));
    }
    const first=steelwork.nv-16;
    for(let k=0;k<8;k++){
      const l=first+2*k,h=first+2*((k+1)%8);
      steelwork.tri(l,h,h+1,l,h+1,l+1);
    }
    for(let k=2;k<8;k++)lenses.tri(rim[0],rim[k-1],rim[k]);
  }
  const a=26.14,w=18.72,d=5.08;
  box(35.5,43.05,-.098,20.91,.85,.56,steel);
  // The outer panes cantilever past the last crossbar. Leave a fine
  // joint over each beam. The raked clips are paired at internal joints
  // and single on both ends, as in the view from directly below.
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    const u=a+i*w/8,v=d*(j+1)/4;
    flat(u+.007,u+w/8-.007,v-d/4+.007,v+(j===3?.54:-.007),
      43.986,(i+j)%3?'#93cbd8':'#85c0cd',canopy);
    for(const side of [-1,1]){
      const b=u+(side>0?0:w/8),tip=b+side*.135;
      const bracket=(x,y)=>point(x,y,v+.042);
      steelwork.quad(bracket(b-.023,43.849),bracket(b+.023,43.849),
        bracket(tip+.023,43.984),bracket(tip-.023,43.984),out,uv,env.lin(silver));
      flat(tip-.043,tip+.043,v-.001,v+.085,43.971,ink);
    }
  }
  for(let i=0;i<=8;i++){
    const u=a+w*i/8;
    box(u,43.53,d/2,.151,.295,d,steel);
    box(u,43.811,d/2,.215,.063,d,aluminium);
  }
  for(let j=1;j<=4;j++){
    const v=d*j/4;
    box(35.5,j===4?43.48:43.678,v,w+.2,j===4?.34:.131,.154,steel);
    box(35.5,43.814,v,w+.22,.052,.147,aluminium);
    if(j===4)continue;
    for(let i=0;i<8;i++){
      const u=a+(i+.5)*w/8;
      pendant(u,v);
    }
  }
  for(const u of [a+.26,a+w-.26]){
    const l=Math.hypot(2.9,4.1);
    // Diagonal tension rods viewed in the yz plane.
    box(u,45.235,.38+4.1/2,l,.073,.076,silver,'metal',Math.PI/2,Math.atan2(2.9,4.1));
    box(u,46.6,.264,.23,.202,.52,steel);
    box(u,43.756,4.48,.229,.262,.233,aluminium);
  }
}

function fan({box,cylinder},u,offset){
  const v=-2.2;
  cylinder(u,40.83,v,.075,2.46,steel);
  cylinder(u,40.695,v,.186,.29,cream);
  cylinder(u,40.639,v,.132,.057,steel);
  const colors=u<35?['#22a643',cream,'#dbbd24',cream,'#d1863a',cream,'#d52b31',cream]:
    ['#22a643',cream,'#cb2c36',cream,'#cbb139',cream,'#dd7d24',cream];
  for(let j=0;j<8;j++){
    const a=offset+j*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
    box(u+1.056*c,40.79,v-1.056*s,1.812,.058,.16,colors[j],'white',a);
    box(u+1.953*c,40.715,v-1.953*s,.04,.144,.181,colors[j],'white',a);
  }
}

// The east return has dark and lime bands of planting beside a
// louvred wall. Tint the existing hedge texture on a shallow relief.
// The shape behind the parapet is obscured in the opening photograph.
function greenWall({env,p,point,across,box,flat}){
  const leaves=env.buf('hedge',...p[2]),nx=-across[0],nz=-across[2];
  const cols=14,rows=12;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const x=i/cols,y=j/rows,v=-4.48+4.05*x,h=37.92+4.51*y;
    const wave=x+.074*Math.sin(4.36*y+1.9)-.12*y;
    const spot=1-Math.hypot((x-.875)/.143,(y-.56)/.276);
    const tint=spot>0?[1.92,1.41,.24]:wave<.21?[.39,.54,.47]:wave<.48?
      [1.27,1.44,1.12]:[.41,.68,.99];
    const k=.86+.117*Math.sin(i*7+j*9.4);
    const id=leaves.v(...point(44.612-.18*k-.061*Math.max(0,spot),h,v),
      nx,0,nz,v*.71,h*.71,...tint.map(c=>c*k));
    if(i&&j)leaves.tri(id-cols-2,id-cols-1,id,id-cols-2,id,id-1);
  }
  box(44.746,37.9,-2.452,.469,4.53,4.055,'#2e4335','plain');
  box(44.672,42.43,-3.974,.53,.17,7.3,cream);
  const louvres=env.buf('metal',...p[2]);
  // The top and rear of the blade are hidden by the soffit and wall.
  for(let j=0;j<18;j++){
    const y=38+j*.245;
    flat(44.606,44.922,-7.63,-4.48,y,'#39434a');
    louvres.quad(point(44.606,y,-7.63),point(44.606,y,-4.48),
      point(44.606,y+.097,-4.48),point(44.606,y+.097,-7.63),
      [nx,0,nz],uv,env.lin('#71787b'));
  }
}

function portal(e){
  const {pane,box,flat,label,light}=e;
  // The open upper coach level has a low mirrored parapet and the
  // projecting sign visible in the 2022 and October 2025 street views.
  box(35.5,34.37,-3.8,21,1.16,7.85,steel);
  box(35.5,35.53,-3.4,21,2.02,7.07,granite);
  box(35.5,37.55,-.018,21,.511,.24,granite);
  pane(25,46,35.53,38.01,.15,ink);
  // UV row two tags the entrance mirrors independently of the roof,
  // galleries and the glass shared by neighbouring buildings.
  const mirrors=[[0,2],[1,2],[1,3],[0,3]];
  for(let j=0;j<13;j++){
    const u=25+j*21/13;
    pane(u+.021,u+21/13-.021,35.565,37.979,.176,j%3===1?'#597d93':'#5f879d',glass,mirrors);
  }
  box(35.5,37.99,.107,21,.1,.345,aluminium);
  for(let j=0;j<13;j++){
    const a=25+j*21/13;
    pane(a+.008,a+21/13-.008,34.426,35.366,.151,j%3?'#2a3642':'#293442');
  }
  box(35.5,35.39,.144,21,.14,.31,ink);
  label('',35.5,36.586,.331,14.9,3.147,{draw:title,glow:1.35,day:.265});
  box(35.5,36.405,.318,14.17,.213,.21,'#fffef1',light);
  pane(25,46,37.55,43.9,-7.71,'#171d21','plain');
  // Jointed dark stone flanks the open coach floor. At each side the
  // outside face catches more sky than the narrow returns by the fans.
  for(const u of [25.55,45.45]){
    for(let j=0;j<5;j++)for(const side of [-1,1]){
      const a=u+(side<0?-.538:0),y=37.569+j*1.264;
      pane(a+.007,a+.531,y,y+1.246,.117,j%2?'#46535f':'#424e58');
    }
  }
  // Hanging red boarding boards, ducts and the white piers behind
  // the fans are visible from the approach under the footbridge.
  for(const v of [-4.7,-6.21]){
    box(35.5,42.76,v,18.75,.17,.19,'#5f6568');
    box(35.5,42.49,v,18.75,.089,.141,'#7e595c');
  }
  for(const u of [31.3,39.99]){
    for(const x of [u-1.48,u+1.48])box(x,41.085,-5.83,.041,1.915,.051,silver);
    box(u,40.405,-5.83,3.43,.728,.117,'#742c31','white');
    // Keep the two numbers from the opening photographs, without
    // presenting former destinations as present-day routes.
    label(['候车区','WAITING AREA'],u-.32,40.766,-5.747,2.725,.658,
      {fg:'#f5eee4',glow:.18,fill:.884});
    label(u<35?'02':'01',u+1.36,40.766,-5.75,.651,.702,
      {bg:'#9b8e7f',fg:cream,glow:.25,fill:.79});
  }
  box(35.5,43.27,-3.925,21,.63,7.85,ink);
  for(const u of [25.55,45.45])box(u,37.55,-3.82,1.08,6.35,7.83,granite,'plain');
  for(const u of [28.2,33.3,38.4,43.5]){
    box(u,37.55,-6.06,.75,5.92,.89,'#586062','plain');
    box(u,42.92,-3.85,.21,.35,7.65,steel);
  }
  for(const v of [-1.9,-5.41]){
    for(const u of [34.97,36.01])box(u,43.04,v,.044,.246,.044,silver);
    box(35.49,42.9,v,1.27,.18,.165,steel);
    box(35.49,42.844,v,1.18,.06,.139,cream,light);
  }
  greenWall(e);
  fan(e,29.68,-.142);fan(e,41.3,.137);
  visor(e);
}

// The little flower and ring motifs sit behind the black railing. Keep
// their artwork generic. Current tenants and transfers are unverified.
function hoarding(g,w,h){
  g.save();g.scale(w/1000,h/265);
  const colors=['#8eab48','#bd7c39','#cc496f','#993764','#377e8f','#ecd383'];
  function disc(x,y,r,c){
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  for(const i of [0,1,2,3]){
    g.strokeStyle=['#7f2543','#aa2858','#be3a6b','#ba3462'][i];g.lineWidth=23;
    g.beginPath();g.moveTo(-14,239-i*25);g.bezierCurveTo(245,208-i*25,370,384,1050,136-i*25);g.stroke();
  }
  for(const [x,y,r,k] of [[77,207,30,2],[309,125,19,0],[692,184,28,1],
    [925,127,31,0],[376,198,26,5],[765,74,17,2]]){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      disc(x+r*Math.cos(a),y+r*Math.sin(a),r*.45,colors[k]);
    }
    disc(x,y,r*.55,'#fff6b8');
  }
  for(let i=0;i<7;i++){
    const x=65+i*138,y=66+Math.sin(i*1.7)*25,r=29+i%3*7;
    disc(x,y,r,colors[(i+3)%6]);disc(x,y,r*.87,i%3===0?'#efddc2':'#b7c78f');
    g.fillStyle=i%2?'#365e2f':'#a93d48';g.font='800 '+r+'px '+font;
    g.fillText('祈福缤纷世界Ⅱ'[i],x,y);
  }
  g.restore();
}

function column(e,u,v,y,w,d){
  const {box,pane,light}=e;
  const front=v+d*.5;
  box(u,y-.19,v,w,34.4-y+.19,d,granite,'plain');
  const n=Math.floor((34.4-y)/.875);
  for(let i=0;i<n;i++){
    const floor=y+i*(34.4-y)/n;
    pane(u-w*.5+.01,u+w*.5-.01,floor+.016,floor+(34.4-y)/n-.018,front+.021,
      i%2?'#414950':'#394248');
  }
  box(u,y-.046,v,w+.075,.266,d+.064,ink);
  box(u,y+2.57,front+.08,.28,.98,.12,steel);
  box(u,y+2.62,front+.16,.222,.886,.078,cream,light);
}

// Seen through the open automatic doors in the 2022 opening photo.
// The two glazed side panels flank an unobstructed view into the hall.
// This shallow interior supplies parallax from the bike on the street.
function lobby({box,pane,cylinder,light,canopy,point,env,p,across},door){
  box(40.09,22.48,-10.59,8.97,door-22.48,6.664,'#655c53','plain');
  box(40.09,33.67,-10.59,8.97,.743,6.664,'#716e68');
  for(const side of [-1,1]){
    box(40.09+side*4.36,door,-10.59,.395,4.19,6.7,'#baaa90','plain');
    const u=40.09+side*3.56;
    pane(u-.631,u+.631,door,33.38,-7.464,'#a9d6e2',canopy);
    for(const x of [u-.646,u+.646])box(x,door,-7.421,.122,3.442,.176,silver);
    pane(u-.641,u+.641,31.412,31.512,-7.263,'#bfcfc7','white');
    box(u,door,-7.447,1.32,.092,.224,aluminium);
  }
  box(40.09,33.38,-7.21,8.533,.458,.702,ink);
  box(40.09,33.289,-7.052,8.422,.094,.315,cream,light);
  pane(35.59,44.59,door,33.98,-13.819,'#2d2523','plain');
  for(const u of [36.484,37.674,38.864,42.344,43.534]){
    pane(u-.538,u+.538,door+.114,33.37,-13.707,'#274a53',glass);
    box(u,31.35,-13.648,1.081,.085,.101,silver);
  }
  for(const v of [-8.38,-11.31])for(const u of [36.951,38.796,41.384,43.229]){
    box(u,33.531,v,.963,.14,.395,steel);
    box(u,33.386,v,.832,.149,.346,cream,light);
    box(u,door+.013,v,.669,.015,.215,'#c7b58c','white');
  }
  // Recessed jambs, dark vertical fins and the top runner frame the
  // view through the open doors. Leave the central three metres clear.
  const metal=env.buf('metal',...p[2]);
  for(const side of [-1,1]){
    const centre=40.09+side*2.8;
    box(centre,door,-7.105,.095,3.35,.271,ink);
    box(centre,door+.031,-7.126,.131,.134,.31,steel);
    for(let i=0;i<(side<0?3:8);i++){
      const a=40.09+side*(4.309+.124*i),d=a-.054*side;
      pane(Math.min(a,d),Math.max(a,d),door,33.73,-6.016,ink);
      const P=(h,v)=>point(d,h,v);
      metal.quad(P(door,-6.016),P(door,-6.924),P(33.73,-6.924),P(33.73,-6.016),
        across.map(k=>-k*side),uv,env.lin('#313637'));
    }
  }
  box(40.09,33.115,-6.985,8.463,.125,.243,steel);
  box(40.09,door+.014,-7.018,8.46,.024,.265,silver);
  // Polished queue posts, two notice stands and a black belt.
  for(let i=0;i<5;i++){
    const u=37.041+i*1.524;
    cylinder(u,door,-8.621,.154,.036,silver);
    cylinder(u,door+.036,-8.621,.034,.856,silver);
    if(i%2===1){
      box(u,door+.853,-8.621,.712,.486,.051,aluminium);
      pane(u-.341,u+.341,door+.881,door+1.312,-8.579,'#283e4a');
      for(const h of [1.016,1.142])
        pane(u-.22,u+.22,door+h,door+h+.065,-8.563,silver,'white');
    }
  }
  box(40.089,door+.741,-8.615,6.096,.079,.047,ink);
}

// Ramp from the street up to the sliding doors. The real pavement is
// nearly level, but in the game this short approach falls by 1.35 m.
function entrance(e){
  const {box,pane,level,label,light}=e;
  const trim='#b4b4ad',door=29.97;
  const floor=u=>level(u)+.348;
  const places=[25,32.1,39.35,42.08,46];
  for(let i=1;i<places.length;i++){
    const a=places[i-1],b=places[i],width=b-a,y0=floor(a),y1=floor(b);
    const theta=Math.atan2(y1-y0,width),len=Math.hypot(width,y1-y0);
    box((a+b)/2,(y0+y1)*.5-.111,-3.91,len+.01,.11,7.84,trim,'pave',0,theta);
    box((a+b)/2,(y0+y1)*.5-.35,-.085,len+.015,.26,.184,'#969891','plain',0,theta);
    box((a+b)/2,(y0+y1)*.5+.014,-1.55,len,.038,.282,'#e2b361','white',0,theta);
    if(i===3)continue;
    const count=Math.ceil(width/1.73);
    for(let j=0;j<=count;j++){
      if(j===0&&i===2)continue;
      const u=a+j*width/count,y=y0+j*(y1-y0)/count;
      box(u,y-.03,-.102,.057,1.131,.057,ink);
      box(u,y-.01,-.102,.145,.07,.137,steel);
    }
    for(const y of [.246,.638,1.06])
      box((a+b)/2,(y0+y1)*.5+y,-.102,len,.055,.049,ink,'metal',0,theta);
  }
  // Only the undersides and two faces of each soffit channel are
  // exposed. Omit hidden caps and the face buried in the floor above.
  const ribs=e.env.buf('metal',...e.p[2]);
  for(let i=0;i<76;i++){
    const u=25.13+i*.274,color=i%4===1?'#a6977f':'#827869';
    e.flat(u-.0385,u+.0385,-7.673,.007,34.227,color);
    for(const d of [-1,1]){
      const corner=(y,v)=>e.point(u+d*.0385,y,v);
      ribs.quad(corner(34.227,.007),corner(34.227,-7.673),
        corner(34.378,-7.673),corner(34.378,.007),
        e.across.map(v=>v*d),uv,e.env.lin(color));
    }
  }
  for(const u of [27.5,30.9,34.43,38.15,41.76,45]){
    box(u,34.175,-3.25,.18,.11,1.19,steel);
    box(u,34.152,-3.25,.123,.06,1.043,cream,light);
  }
  pane(25,35.88,26,34.37,-7.677,'#524c46','plain');
  pane(44.26,46,26,34.37,-7.677,'#524c46','plain');
  box(30.35,28.18,-6.97,10.72,5.606,1.44,'#69604e','plain');
  label('',30.41,31.65,-6.207,10.552,3.342,{bg:'#605640',glow:.23,day:.025,draw:hoarding});
  for(let i=0;i<29;i++){
    const u=25.22+i*.36;
    // The wall and soffit conceal the rear and caps of these fins.
    pane(u-.043,u+.043,33.4,34.362,-6.109,steel);
    for(const side of [-1,1]){
      const P=(h,v)=>e.point(u+side*.043,h,v);
      ribs.quad(P(33.4,-6.109),P(33.4,-6.291),P(34.362,-6.291),P(34.362,-6.109),
        e.across.map(k=>k*side),uv,e.env.lin(ink));
    }
  }
  // Shallow steps at the eastern side meet the raised door track.
  for(let j=0;j<7;j++){
    const y=door-.21*j;
    box(40.14,28.06,-6.936+j*.491,8.668,y-28.06,.535,trim,'plain');
    box(40.14,y-.042,-6.673+j*.491,8.678,.048,.088,'#d9cb8a');
  }
  lobby(e,door);
  for(const [u,v] of [[25,-1.08],[32.07,-2.99],[46,-1.07]])
    column(e,u,v,level(u)+.31,1.42,1.61);
  // Stainless recycling bin and pair of printed notices by the entrance.
  const y=level(26.3)+.348;
  box(26.32,y,-.867,.742,.864,.58,'#455053');
  box(26.32,y+.864,-.867,.804,.125,.616,granite);
  for(const [j,col] of ['#508253','#ebb140'].entries()){
    const u=26.142+j*.356;
    pane(u-.168,u+.168,y+.068,y+.637,-.561,col,'white');
    pane(u-.131,u+.131,y+.698,y+.823,-.559,ink);
    pane(u-.055,u+.055,y+.381,y+.478,-.542,cream,'white');
  }
  label(['祈福缤纷世界','餐 饮  ·  购 物'],25,31.755,-.158,1.276,.915,
    {bg:'#ede9d6',fg:'#566d73',fill:.356,glow:.24});
  label(['祈福新邨','交通中心'],46,30.451,-.149,.74,1.103,
    {bg:'#492d57',fg:'#e5e6a8',fill:.311,glow:.35});
  for(const u of [25,46]){
    box(u,27.5,-5.08,.572,6.865,5.01,granite,'plain');
  }
  // Small secondary black directional panel lashed to the outer rail.
  box(33.97,floor(33.97)+.116,-.043,1.764,.961,.075,ink);
  label(['B2  购物中心','B3  停车场   →'],33.97,floor(33.97)+.59,.005,1.598,.635,
    {fg:'#e9f1f0',fill:.82,day:.08,glow:.62});
  for(let i=0;i<6;i++)pane(33.1+i*.29,33.39+i*.29,floor(33.97)+.109,
    floor(33.97)+.168,.006,['#6045aa','#2386e4','#46ae57','#ecd938','#eb832c','#ee433f'][i],'white');
}

// The white skirt links the smaller awnings on either side of the
// visor. Leave an opening through the second floor for gallery 6-4.
function wings(e){
  const {L,box,pane,flat,canopy,light}=e;
  for(const [a,b] of [[0,15.36],[21.64,25],[46,L-8.25]]){
    const n=Math.ceil((b-a)/1.66);
    pane(a,b,37.55,43.9,.046,steel);
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const u=a+i*(b-a)/n,y=37.55+j*1.5875;
      pane(u+.021,u+(b-a)/n-.02,y+.033,y+1.556,.09,j===3?'#54788e':'#42667a',glass);
    }
    box((a+b)/2,43.73,.151,b-a,.166,.425,steel);
  }
  for(const [a,b] of [[0,25],[46,L]]){
    const w=b-a,center=(a+b)/2;
    box(center,34.39,-.148,w,3.16,.491,granite);
    box(center,35.475,.169,w,2.074,.324,cream,'white');
    box(center,35.427,.213,w,.071,.272,silver);
    box(center,34.351,.154,w,.174,.32,steel);
    const n=Math.floor(w/2.46);
    for(let j=0;j<n;j++){
      const u=a+(j+.5)*w/n,dir=j%2?1:-1;
      box(u,36.496,.348,Math.hypot(w/n,2.025),.028,.03,aluminium,'metal',0,dir*Math.atan2(2.025,w/n));
    }
    const v=a===0?1.35:1.9;
    flat(a,b,.16,v,35.956,'#95bed1',canopy);
    box(center,35.798,v,w,.157,.08,steel);
    for(let j=0;j<=n;j++){
      const u=a+j*w/n;
      box(u,35.698,.158+v/2,.111,.232,v-.287,steel);
      box(u,35.491,.536,.136,.248,.614,aluminium);
    }
  }
  box(18.5,37.55,-3.13,6.32,.942,6.28,'#c7c6bf','plain');
  box(18.5,41.65,-3.13,6.32,2.25,6.28,steel);
  for(const u of [15.409,21.591])box(u,38.49,-3.13,.148,3.16,6.282,granite);
  for(const v of [-1.58,-4.63]){
    box(18.5,41.564,v,2.26,.109,.23,steel);
    box(18.5,41.538,v,2.18,.044,.137,cream,light);
  }
  pane(15.34,21.66,38.47,41.666,-6.24,'#274854',glass);
  for(const u of [16.39,17.458,18.496,19.552,20.617])box(u,38.467,-6.15,.06,3.21,.163,silver);
}

function westLanding(e){
  const {level,pane,box,light}=e;
  pane(0,25,23,34.405,-3.715,ink,'plain');
  box(.58,23,-1.862,1.16,11.41,3.724,granite,'plain');
  for(let j=0;j<3;j++){
    const u=j*8.34,y=level(u)+.348,Y=level(u+8.34)+.348;
    box(u+4.17,(y+Y)*.5-.25,-1.86,Math.hypot(8.34,Y-y),.25,3.741,'#948f87','plain',0,Math.atan2(Y-y,8.34));
    box(u+4.17,34.178,-1.875,8.34,.23,3.709,steel);
    box(u+4.17,34.118,-2.339,2.41,.063,.104,cream,light);
    for(let k=0;k<5;k++){
      const a=u+k*1.66;
      pane(a,a+1.621,y+.201,33.81,-3.376,k%2?'#253847':'#304453',glass);
    }
    if(j!==0)column(e,u,-.879,y,1.255,1.227);
    box(u+4.192,33.72,-3.151,8.34,.551,.73,granite);
  }
}

// The road falls nearly four metres along this stretch. Register the
// loading strip at each axle and carry the raised kerb behind the buses.
// The first and last vehicles have the same 6.10 m wheelbase.
function bays(e){
  const {L,level,pane,box,light}=e;
  pane(46,L,22.32,34.412,-6.835,ink,'plain');
  box((L+91)/2,22.46,-3.46,L-91,12,6.92,granite,'plain');
  for(let i=0;i<3;i++){
    const a=46+i*15,u=a+7.5,y=level(a)+.18;
    const stops=[a,u-3.05,u+3.05,a+15];
    for(let k=1;k<stops.length;k++){
      const l=stops[k-1],r=stops[k],Y=level(l)+.18,Z=level(r)+.18;
      const slope=Math.atan2(Z-Y,r-l),span=Math.hypot(r-l,Z-Y);
      const slab=(v,h,d,H,col,m)=>box((l+r)/2,(Y+Z)/2+h-H,v,span,H,d,col,m,0,slope);
      slab(-3.412,0,6.844,.181,'#8c8a85','plain');
      slab(-5.21,.15,3.112,.192,'#bdb7a8','plain');
      slab(-4.13,.167,.267,.021,'#e2af4a','white');
      for(const v of [-.272,-3.446])slab(v,.017,.094,.018,cream,'white');
      if(k===2)continue;
      const x=k===1?l+1.05:r-1.05,h=Y+(Z-Y)*(x-l)/(r-l);
      box(x,h,-1.862,.108,.017,3.164,cream,'white',0,slope);
    }
    for(let j=0;j<5;j++){
      const v=a+1.5+j*3;
      pane(v-1.409,v+1.409,level(v)+.777,level(v)+3.594,-6.806,j%2?'#1e3842':'#243744',glass);
      box(v,33.927,-3.34,.093,.582,6.621,'#797469');
      box(v,33.866,-4.69,.128,.093,1.739,cream,light);
    }
    box(u,34.125,-3.46,15,.272,6.874,ink);
    box(u,y+3.743,-6.702,15,.222,.251,aluminium);
    if(i)column(e,a,-4.928,y,.915,1.226);
  }
}

export function makeTransportSouth(env,t){
  if(env.mats)ensureClubGlass(env.mats);
  const e=frontage(env,t);
  curtain(e);
  wings(e);
  portal(e);
  entrance(e);
  bays(e);
  westLanding(e);
}
