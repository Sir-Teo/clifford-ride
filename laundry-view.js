import {laundryFoliage} from './laundry-foliage.js';
import {laundrySkyline} from './laundry-skyline.js';
// Photo 3. An illustrative view across a northern courtyard towards 活力花园.
// The photo gives no address. See docs/laundry-view.md for the choice of row.
const x=-45.35,z=-473.2,roof=41.65;
export function laundryLook(hash,ground){
  if(hash!=='#laundry')return;
  // Moving closer keeps the AC units at their measured image scale
  // while including the second row of towers beyond the courtyard.
  const d=12.04,yaw=-.284,p=-.014,target=x+.104;
  return {x:target,z,d,yaw,p,focus:roof+.427-ground(target,z)-Math.sin(p)*d,
    fov:94,minHorizontalFov:47,minD:7};
}

const ivory='#ebeae5',edge='#c1c2bc',iron='#292d30',uv=[[0,0],[1,0],[1,1],[0,1]];
// One condenser on its shelf. An annular guard surrounds a recessed intake.
// The copper return line runs down to the through-wall connection.
function condenser({part,bar,face},u,y,d,screen=false){
  part(u,y-.111,d+.284,1.054,.106,.59,'#aaa89f');
  part(u,y,d+.28,.827,.595,.386,screen?'#c8c4b9':'#dedfdd');
  part(u-.407,y+.04,d+.276,.037,.506,.301,'#586567','metal');
  for(let i=0;i<5;i++)part(u-.426,y+.091*i+.078,d+.282,.018,.018,.326,edge);
  for(const s of [-1,1])bar([u+s*.37,y-.113,d+.51],[u+s*.37,y-.47,d-.072],.032,'#727979');
  part(u+.282,y+.449,d+.48,.146,.047,.016,'#698784','metal');
  bar([u+.38,y+.095,d+.32],[u+.57,y-.23,d+.32],.032,edge);
  bar([u+.57,y-.23,d+.32],[u+.58,y-.53,d-.072],.032,edge);
  if(screen){
    // The unit between the shirts has a rectangular dark ventilation panel.
    part(u-.089,y+.046,d+.478,.572,.51,.023,'#696868','metal');
    for(let i=0;i<15;i++)part(u-.089,y+.067+i*.033,d+.494,.548,.013,.014,'#99948a','metal');
    for(const s of [-1,1])part(u-.089+s*.269,y+.052,d+.502,.016,.49,.013,edge,'metal');
    return;
  }
  const P=(i,r,h)=>[u-.087+r*Math.cos(i*Math.PI/10),y+.3+r*Math.sin(i*Math.PI/10),d+h];
  for(let i=0;i<20;i++){
    face(P(i,.013,.48),P(i,.236,.48),P(i+1,.236,.48),P(i+1,.013,.48),'#677074');
    face(P(i,.238,.492),P(i,.258,.492),P(i+1,.258,.492),P(i+1,.238,.492),'#a6afb1');
    if(i%4===0)face(P(i,.037,.484),P(i+1,.202,.484),P(i+2,.185,.484),P(i+1,.058,.484),'#9da2a6');
  }
  for(let k=-4;k<=4;k++){
    const w=Math.sqrt(.235**2-(k*.051)**2);
    part(u-.087,y+.295+k*.051,d+.496,w*2,.011,.011,'#949b9d','metal');
  }
  part(u-.087,y+.064,d+.498,.014,.474,.012,'#91989b','metal');
}

// Cross sections through a shirt on a hanger. Each section narrows below
// the sleeves. Twist and vertical folds vary along the rail and down the hem.
function shirt({bar,face},u,y,d,i,c){
  const angle=1.27+.18*Math.sin(i*3.5),length=.46+.099*(i%4);
  const point=(t,v,w=0)=>{
    const a=angle+.14*v,f=.023*Math.sin(t*10+i+v*.5)+w;
    return [u+t*Math.cos(a)+f*Math.sin(a)+.038*v*v,y-v*length-.171,
      d+t*Math.sin(a)-f*Math.cos(a)];
  };
  bar([u,y,d],point(0,-.13),.014,iron);
  for(const s of [-1,1])bar(point(0,-.13),point(.213*s,.035),.016,'#b8bcbf');
  const widths=[.097,.234,.287,.192,.184,.207],heights=[-.05,.028,.362,.312,.655,1];
  const at=(k,j,w)=>point((k/4-1)*widths[j],heights[j]+(j===5?.026*Math.cos(k*2.47+i):0),w);
  for(let j=0;j<5;j++){
    for(let k=0;k<8;k++)for(const s of [-1,1]){
      const w=s*.031,shade=.77+.19*Math.sin(k*2.18+i+.17*j);
      face(at(k,j,w),at(k+1,j,w),at(k+1,j+1,w),at(k,j+1,w),c,s,shade);
    }
    for(const k of [0,8])face(at(k,j,-.031),at(k,j,.031),at(k,j+1,.031),at(k,j+1,-.031),c,k? -1:1);
  }
}

// Thin streaks below projecting ledges. Vary their length and fade
// back into the tiled paint at the foot of the stain.
function runoff(wall,u,h,w,n){
  for(let k=0;k<n;k++){
    const t=.5+.5*Math.cos(k*11.76+u),depth=.117+.99*t;
    const a=u+w*(k/n-.5),b=a+w/n*(.43+.54*Math.cos(k*.94)**2);
    const top=h+.015,foot=h-depth,point=(s,v)=>[x+s,v,z+1.342];
    const shade=.28+.31*t;
    wall.quad(point(a,foot),point(b,foot),point(b,top),point(a,top),[0,0,1],uv,
      [.67,.65,.591],undefined,[1,1,shade,shade]);
  }
}

function balcony(env,h,upper){
  const {part,bar,face}=env;
  const sill=h-3.34,rail=sill+1.05;
  part(-1.413,sill-.17,1.12,4.55,.18,2.24,edge);
  for(const [u,w] of [[-2.617,1.775],[-.135,1.428]]){
    part(u,sill,1.38,w,2.48,.09,'#1c242c','metal');
    part(u+.11,sill+.08,1.434,w*.75,2.29,.039,'#304b51','metal');
    for(const y of [sill+.204,rail-.127,rail])part(u,y,2.15,w+.37,.04,.047,iron,'metal');
    for(let j=0;j<=16;j++)part(u+(j/16-.5)*(w+.345),sill,2.148,.022,1.083,.02,iron,'metal');
    if(!upper)continue;
    const y=h-(u< -1?1.153:1.502);
    bar([u-w/2,y,2.024],[u+w/2,y,2.024],.031,'#747773');
    for(const s of [-1,1])bar([u+s*w*.465,h-1,2.024],[u+s*w*.465,y,2.024],.018,'#929a98');
    const colors=u< -1?['#98d5bc','#e7edf1','#515e78','#ead2c6','#a4b7cd','#f1e6da']:
      ['#7a7791','#e1eef1','#4c9978','#b6a6df','#d0d7dc'];
    colors.forEach((c,i)=>shirt(env,u+(i-(colors.length-1)*.5)*.147,y,2.024,i,c));
  }
  part(-1.352,sill,1.58,1.068,2.53,.54,'#92928c');
  if(!upper)return;
  condenser(env,-1.357,h-1.867,1.863,true);
  // Thin hoist cord from the roof and the projecting right-hand rail end.
  bar([-1.176,.197,2.274],[-1.176,-1.427,2.274],.019,edge);
  bar([-1.176,.197,2.274],[-1.176,.014,1.643],.022,edge);
  bar([-.743,-1.502,2.024],[.958,-1.422,2.304],.025,'#8c867b');
  bar([.958,-1.422,2.304],[.688,-1.033,2.097],.018,iron);
  // Shorter garments hanging from the lower bar and the return pipe
  // below the centre vent are partly obscured by the near canopy.
  bar([-1.856,-1.943,2.233],[-.811,-1.943,2.233],.034,iron);
  for(let i=0;i<4;i++){
    const u=-1.77+i*.223,y=-1.973;
    bar([u,y+.032,2.23],[u,y-.095,2.23],.015,iron);
    for(let j=0;j<4;j++){
      const p=(k,h)=>[u+k*.055-.112+h*.023,y-.09-h*(.44+i*.034),2.228+.029*Math.cos(i*2+k*2.11)];
      face(p(j,0),p(j+1,0),p(j+1,1),p(j,1),['#3f3845','#514957','#1c2227','#757478'][i],1,.69+.31*(j%2));
    }
  }
  // Towel folded over the top rail.
  const p=(k,v)=>[-2.974+k*.081,rail+.056-v*.46,2.213+.019*Math.cos(k*2.5)+.05*v];
  for(let k=0;k<8;k++){
    face(p(k,0),p(k+1,0),p(k+1,1),p(k,1),'#d3acc3');
    face(p(k,0),p(k+1,0),[-2.893+k*.081,rail,2.043],[-2.974+k*.081,rail,2.043],'#e3c3d7');
  }
}

export function laundryFront({tops,box,buf,beam,V,lin,items,mats}){
  // Match the entire straight south wall, independent of build order.
  const row=tops.find(t=>t.floors===5&&Math.abs(t.top-roof)<.06&&t.p.some(([a,b],i)=>{
    const [c,d]=t.p[(i+1)%t.p.length];
    return Math.abs(a+56.9)<.03&&Math.abs(c+33.8)<.03&&Math.abs(b-z)<.03&&Math.abs(d-z)<.03;
  }));
  if(!row)return;
  laundrySkyline({tops,buf,lin,compact:!!mats?.compactTower});
  const Y=row.top+.702,Q=buf('white',x,z);
  const p=([u,y,d])=>V(x+u,Y+y,z+d);
  const part=(u,y,d,w,h,b,c,m='plain')=>box(m,x+u,Y+y,z+d,w,h,b,c);
  const bar=(a,b,w,c)=>beam('metal',p(a),p(b),w,w,c);
  const face=(a,b,c,d,color,side=1,shade=1)=>{
    const A=p(a),B=p(b),C=p(c),D=p(d);
    const n=B.clone().sub(A).cross(D.clone().sub(A)).normalize();
    if(n.z*side<0)n.negate();
    Q.quad(A.toArray(),B.toArray(),C.toArray(),D.toArray(),n.toArray(),uv,lin(color).map(k=>k*shade));
  };
  const env={part,bar,face};
  // The roof return meets the existing tiled ridge. Project the two
  // upper storeys over the lower balconies, leaving the entry clear.
  part(0,-7.02,.655,23.05,6.92,1.363,'#ecece8');
  part(0,-.45,.591,23.22,.39,2.098,'#c6c8c1');
  part(0,-.081,.34,23.31,.11,2.911,'#aeafa8');
  part(0,-.64,1.414,23.121,.204,.255,ivory);
  part(0,-.504,1.537,23.14,.055,.081,edge);
  part(0,-7.092,.816,23.1,.179,1.754,edge);
  for(const u of [-11.31,-8.79,-7.491,-5.757,-4.69,-3.604,1.093,2.304,4.151,6.454,7.831,9.72,11.263]){
    part(u,-6.92,1.392,.183,6.391,.166,ivory);
    part(u,-.941,1.457,.274,.12,.202,edge);
  }
  for(const h of [0,-3.1]){
    for(const [u,w] of [[-10.152,1.693],[-8.19,.73],[-6.617,1.031],[-4.242,.636],[2.994,.823],[5.301,1.495],[7.141,.771],[8.706,1.108],[10.392,.88]]){
      const lift=u< -3&&!h?.118:0;
      part(u,h+lift-2.533,1.351,w+.106,1.371,.061,'#434b50','metal');
      const lit=(u< -6&&h<0||u>3&&h===0)&&mats?.lobbyGlass;
      part(u,h+lift-2.474,1.394,w,1.253,.045,lit?'#7c958f':'#3e5a60',lit?'lobbyGlass':'metal');
      for(let j=0;j<3;j++)part(u-w*.31+j*w*.1,h+lift-2.444,1.422,w*.1,1.193,.014,
        j%2?'#798c8b':'#657777','white');
      part(u,h+lift-2.503,1.447,.052,1.307,.051,iron,'metal');
      part(u,h+lift-2.559,1.412,w+.133,.065,.22,edge);
      if(!h)part(u,-.939,1.382,w+.44,.101,.151,ivory);
    }
    condenser(env,-5.193,h?h-.506:-1.575,1.387);
    condenser(env,1.815,h-1.786,1.387);
    balcony(env,h,!h);
  }
  runoff(Q,-6.617,-2.44,1.085,22);
  runoff(Q,-5.193,-1.753,.916,15);
  runoff(Q,-4.242,-2.44,.7,11);
  runoff(Q,-5.249,-4.686,.873,14);
  // Empty service niche, cable loop and the second shelf below the
  // lower-left unit. The recess is suggested by shaded reveals.
  part(-5.267,-4.571,1.351,.578,.703,.046,'#293037','metal');
  part(-5.249,-4.686,1.599,.905,.108,.537,'#a4a39d');
  for(const u of [-5.577,-4.956])part(u,-4.565,1.426,.061,.699,.179,'#a6a49e');
  const path=[[-5.642,-3.833,1.755],[-5.642,-4.29,1.71],[-5.566,-4.49,1.68],
      [-5.437,-4.549,1.616],[-5.332,-4.495,1.561],[-5.17,-4.271,1.448],[-5.096,-4.04,1.35]];
  for(const k of [0,1]){
    const bend=([u,h,d])=>[u+.042*k,h+.034*k,d];
    for(let i=1;i<path.length;i++){
      bar(bend(path[i-1]),bend(path[i]),.027,k?'#cbc7ba':'#67655e');
    }
  }
  // The near pair shows pleated curtains above, security bars below.
  for(const h of [0,-3.1]){
    for(let i=0;i<7;i++){
      const u=-7.089+i*.056,depth=1.435+.006*Math.sin(i*2.53);
      part(u,h?h-2.444:-2.326,depth,.056,1.187,.008,
        ['#738181','#849492','#626f71','#546262'][i%4],'white');
    }
    for(const u of [-7.038,-6.196])part(u,h?h-2.543:-2.425,1.451,.027,1.294,.025,'#333639','metal');
  }
  for(let i=0;i<9;i++)part(-7.08+i*.115,-5.666,1.494,.012,1.26,.021,'#606260','metal');
  for(const h of [-5.595,-5.21,-5.109,-4.533])
    part(-6.617,h,1.503,1.031,.022,.012,'#6f7673','metal');
  for(const u of [-3.598,.803])part(u,-6.891,1.752,.22,5.98,.865,ivory);
  part(-1.412,-1.043,1.692,4.786,.336,1.323,'#97968e');
  // A thin second projecting course and uneven concrete seams interrupt
  // the exposed front of the lintel. Stop the streaks at the drip edge.
  part(-1.412,-.745,1.726,4.852,.092,1.377,'#adaba3');
  for(const i of [0,3,6,9,12,15]){
    const u=-3.774+i*.307;
    part(u,-1.028,2.367,.012,.269,.029,'#6d6c5f');
  }
  for(const h of [-1.047,-.811])part(-1.412,h,2.326,4.83,.058,.112,'#575951');
  // Uneven water marks below the exposed drip. Three rows share
  // the same vertical break points so the stain fades into the concrete.
  const edgeAt=(i,j)=>{
    const width=4.76/36,u=-3.792+i*width;
    const variance=Math.sin(i*2.7)*.35+Math.cos(i*1.19)*.29+Math.cos(i*.493)*.36;
    const level=[-1.018,-.957+.047*variance,-.877+.026*variance,-.798][j];
    const value=[.28,.62,.32,.094][j]*(1+.92*variance);
    return [[x+u,Y+level,z+2.36],value];
  };
  for(let i=0;i<36;i++)for(let j=0;j<3;j++){
    const q=[edgeAt(i,j),edgeAt(i+1,j),edgeAt(i+1,j+1),edgeAt(i,j+1)];
    Q.quad(...q.map(([v])=>v),[0,0,1],uv,[.55,.518,.479],undefined,q.map(([,v])=>v));
  }
  // Broad crowns mark the flanks. The smaller crown in the foreground
  // stops just under the washing, preserving the sightline across the lane.
  for(const [u,d,s,stretch,azimuth,crown] of [
    [-2.32,5.673,1.54,1.23,1.32,0],[6.512,6.25,1.35,1.845,3.88,1],
    [-6.64,5.65,.97,1.49,4.67,0],[-2.82,8.59,.89,1.924,.89,3],
    [1.48,10.23,1.136,1.68,1.87,3]
  ])items.push({x:x+u,z:z+d,k:0,s,stretch,azimuth,crown,c:crown===3?[.308,.369,.443]:[.49,.603,.57]});
  // The left dip in the roof reveals a second line of trees. The roots
  // sit in the planting strips either side of the next row of walk-ups.
  for(const [x,z,s,stretch,azimuth,crown] of [
    // Keep the left crown on its original camera ray above 十六街.
    // Its trunk now sits in the garden behind the north verge.
    [-63.657,-502.2,1.409,2.026,2.87,1],[-58.8,-511,1.27,2.085,.17,0]
  ])items.push({x,z,k:0,s,stretch,azimuth,crown,c:[.68,.81,.74]});
  laundryFoliage(buf('gardenSpray',x,z),x,Y,z);
}
