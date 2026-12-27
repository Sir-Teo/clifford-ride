// The short collector at the northern mouth of Hongfu / Grand Tunnel.
// Reference photographs and stationing in docs/jinshan-merge.md.
import {at} from './road-surface.js';
import {paintRect} from './road-markings.js';

const zinc='#a8acaa',chalk='#efeee7',dark='#343b3d',red='#b13029',amber='#e8b34a';
const uv=[[0,0],[1,0],[1,1],[0,1]],font='"PingFang SC","Microsoft YaHei",sans-serif';
const verge=d=>5.98+Math.max(0,(204-d)*.054);

function section(W,r,d){
  const [x,z]=at(r,d),[a,b]=at(r,d-1.6),[A,B]=at(r,d+1.6);
  const len=Math.hypot(A-a,B-b),tx=(A-a)/len,tz=(B-b)/len;
  const yaw=Math.atan2(-tx,-tz);
  const pt=(o,t=0)=>[x-tz*o+tx*t,z+tx*o+tz*t];
  const ground=o=>W.ground(...pt(o))+.18;
  const point=(o,y,t=0)=>{const [X,Z]=pt(o,t);return [X,y,Z]};
  const box=(o,y,t,w,h,l,c,m='metal')=>W.box(m,...point(o,y,t),w,h,l,c,yaw);
  const pole=(o,y,t,r,h,c)=>W.cyl('metal',...point(o,y,t),r,h,c,8);
  return {pt,point,ground,box,pole,yaw,normal:[tz,0,-tx]};
}

// Use the existing asphalt triangles, including the broad compact strip.
// Locate the 188 ribbon by the first transverse pair of road UVs, then
// retain the actual profile stations rather than resampling the grade.
function paint(W,r){
  const batch=W.buf('road',...r.p[0]),{U,P,nv}=batch;
  let first=0;
  for(;first<nv;first++){
    if(U[first*2]!==-5.5||U[first*2+1]!==0)continue;
    if(Math.hypot(P[3*first]-r.p[0][0],P[3*first+2]-r.p[0][1])<5.51)break;
  }
  if(first===nv)return;
  const stations=[],cols=[];
  for(let i=first;i<nv&&U[i*2+1]===0;i++)cols.push([U[i*2]]);
  for(let i=first;i<nv&&U[i*2]===-5.5;i+=cols.length)stations.push(U[i*2+1]);
  if(stations.at(-1)<480||cols.at(-1)[0]!==5.5)return;
  const ribbon={batch,first,stations,cols};
  function bar(d,end,l,h){
    paintRect(W.buf('paint',...at(r,d).slice(0,2)),ribbon,d,end,l,h);
  }
  function mark(d,end,l,h){
    const B=W.buf('white',...at(r,d).slice(0,2)),a=B.nv;
    paintRect(B,ribbon,d,end,l,h);
    const tint=W.lin('#dbb258');
    for(let i=a;i<B.nv;i++)for(let j=0;j<3;j++)B.C[i*4+j]=tint[j]*32768;
  }
  function point(d,o){
    const i=stations.findLastIndex(s=>s<=d),j=Math.min(cols.length-2,cols.findLastIndex(([l])=>l<=o));
    const u=(d-stations[i])/(stations[i+1]-stations[i]),v=(o-cols[j][0])/(cols[j+1][0]-cols[j][0]);
    const base=3*(first+i*cols.length+j),n=3*cols.length;
    return [0,1,2].map(k=>{
      const a=base+k;
      return P[a]*(1-Math.max(u,v))+P[a+n+3]*Math.min(u,v)+
        (u>v?P[a+n]*(u-v):P[a+3]*(v-u))+(k===1?.017:0);
    });
  }
  // Existing 188 dashes continue across the through lanes. Taper the
  // line from the ramp to the existing right-hand dashed line.
  const white=W.buf('paint',...at(r,195).slice(0,2));
  const line=(d,o,D,O,w,b)=>white.quad(point(d,o-w),point(d,o+w),
    point(D,O+b),point(D,O-b),[0,1,0],uv,[1,1,1]);
  for(let d=182;d<206;d++){
    const o=3.38-(d-182)*.095;
    line(d,o,d+1,o-.095,.064,.064);
  }
  // The yellow numerals repeat on the two right-hand lanes beside the
  // small utility building. Keep the faded paint clear of the dashes.
  for(const o of [-.55,2.94]){
    for(const [x,six] of [[o-.435,true],[o+.435,false]]){
      mark(346,350,x-.33,x-.225);
      mark(346,six?348:350,x+.225,x+.33);
      for(const d of six?[346,347.93,349.87]:[346,349.87])
        mark(d,d+.13,x-.225,x+.225);
    }
  }
  for(const o of [-3.84,-.55,2.94]){
    for(const d of [354,355,356])bar(d,d+1,o-.095,o+.095);
    line(357,o,358.28,o,.399,.012);
  }
  bar(204,206,3.63,3.81);
  line(206,3.72,207.1,3.16,.092,.092);
  line(207.1,3.16,208,2.69,.355,.012);
  for(let d=198;d<475;d+=34)bar(d,Math.min(d+34,475),5.08,5.21);
  for(const [start,count] of [[190,8],[242,7]]){
    for(let i=0;i<count;i++){
      const d=start+i*.76;
      bar(d,d+.14,-5.24,start===190?-.22:5.01);
      if(start===190&&i<3)bar(d,d+.14,.95,5.03);
    }
  }
}

function boom(W,r){
  const q=section(W,r,182);
  // Both lowered arms would span the two emerging lanes. The December
  // panorama shows them vertical, leaving the ramp open to traffic.
  for(const [o,side] of [[.51,-1],[6.48,1]]){
    const y=q.ground(o);
    q.box(o,y-.16,0,.41,.36,.46,dark);
    q.box(o,y+.18,0,.318,.94,.334,'#d99c52');
    q.box(o,y+1.12,0,.321,.042,.346,amber);
    q.box(o,y+.75,-.174,.201,.192,.012,dark);
    for(const j of [-1,0,1])q.box(o+j*.133,y+.038,-.233,.132,.145,.017,j?amber:dark);
    q.box(o-side*.19,y+.99,0,.104,2.94,.104,chalk);
    for(let k=0;k<8;k++)q.box(o-side*.19,y+1.13+k*.36,0,.111,.146,.114,red);
  }
  // A short red and white flexible divider keeps the two directions of
  // approach separate. Leave the last metre unlinked at the taper.
  for(let i=0;i<=13;i++){
    const p=section(W,r,183+1.44*i),o=.5-i*.014,y=p.ground(o);
    p.box(o,y-.038,0,.176,.08,.17,dark);
    p.box(o,y+.018,0,.087,.774,.087,red);
    for(const h of [.15,.44])p.box(o,y+h,0,.092,.14,.092,chalk);
    if(i<13){
      p.box(o,y+.208,.72,.047,.049,1.45,chalk);
      p.box(o,y+.502,.72,.05,.046,1.45,red);
    }
  }
}

function barrier(W,r){
  // Rolled W-section facing the emerging traffic. Its final return runs
  // down to the kerb beside the exposed stone slope.
  let last;
  const sections=[[0,.072,'#555c5a'],[.083,.013,'#bec0b6'],[.153,.085,'#717a78'],
    [.232,.013,'#b6b8ae'],[.31,.072,'#e3e4d8']];
  for(let i=0;i<=23;i++){
    const d=181.6+i*3.5,o=verge(d),q=section(W,r,d),y=q.ground(o),low=i===23?.135:.486;
    q.box(o+.145,y-.1,0,.097,low+.286,.163,zinc);
    q.box(o+.144,y+low+.18,0,.137,.034,.179,chalk);
    const row=sections.map(([h,v])=>q.point(o+v,y+low+h));
    if(last){
      const B=W.buf('metal',...q.pt(o));
      for(let j=1;j<row.length;j++)
        B.quad(last[j-1],row[j-1],row[j],last[j],q.normal,uv,W.lin(sections[j][2]));
    }
    if(i%2===1)q.box(o+.032,y+low+.288,0,.124,.063,.056,chalk,'white');
    last=row;
  }
  // Short white return wall behind the rail and the blue standpipe
  // visible beside the raised arm in the December 2022 exit panorama.
  const q=section(W,r,185.4),y=q.ground(7.96);
  q.box(7.96,y-.28,0,.29,1.42,8.34,'#dbdbd3','plain');
  q.box(7.96,y+1.14,0,.39,.08,8.38,'#bbbcb3','plain');
  q.box(7.96,y+.972,0,.314,.036,8.35,'#a2a599','plain');
  q.pole(7.59,y-.14,-2.75,.077,.98,'#497090');
  q.pole(7.59,y+.77,-2.75,.099,.116,'#a0473b');
  q.box(7.51,y+.58,-2.75,.236,.103,.119,'#62869a');
  q.box(7.39,y+.568,-2.75,.035,.128,.134,'#994439');
  // The alternating sleeves continue along the shoulder after the rail.
  for(let i=0;i<32;i++){
    const q=section(W,r,348+i*4.1),o=5.89,y=q.ground(o);
    q.box(o,y-.046,0,.176,.149,.162,dark);
    q.box(o,y+.081,0,.094,.763,.094,dark);
    for(const h of [.275,.65])q.box(o,y+h,0,.099,.152,.099,amber,'white');
  }
}

// Draw the sign faces once on small local canvases. The back of the
// concession sign is a separate galvanised panel. Distances refer to
// the 2021 and 2022 photographs, not the availability of services.
function painter(g,w,h){
  g.scale(w/100,h/100);
  const rect=(c,x,y,W,H)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  function disk(c,x,y,r){
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
  }
  function path(c,points,line=0){
    g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    if(line){g.lineWidth=line;g.strokeStyle=c;g.stroke()}
    else {g.closePath();g.fillStyle=c;g.fill()}
  }
  function text(c,s,x,y,k){
    g.font='bold '+k+'px '+font;g.fillStyle=c;g.fillText(s,x,y);
  }
  return {rect,disk,path,text};
}
const blue='#12489c',white='#fffdf5',rim='#c92028',black='#1f2730';
function yieldFace(...args){
  const {path,text}=painter(...args);
  path(rim,[[1,5],[99,5],[50,97]]);path(white,[[13,12],[87,12],[50,79]]);
  text(black,'让',50,37,32);
}
function speedFace(...args){
  const {disk,path,text}=painter(...args);
  disk(rim,50,24,47*.5);disk(blue,50,24,20);
  for(const s of [-1,1])path(rim,[[35,24+15*s],[65,24-15*s]],4);
  disk(rim,50,75,23.5);disk(white,50,75,19);
  text(black,'60',50,76,22);
}
function mergeFace(...args){
  const {rect,path}=painter(...args);
  rect(blue,11,1,78,80);
  path(white,[[32,65],[32,10]],5);
  path(white,[[65,65],[65,47],[38,33]],5);
  path(white,[[20,18],[32,6],[44,18]]);
  path(black,[[1,99],[50,52],[99,99]]);
  path('#ffbc27',[[11,96],[50,58],[89,96]]);
  path(black,[[39,93],[39,73],[47,66]],4);
  path(black,[[64,93],[64,73],[56,66]],4);
}
function cycleFace(...args){
  const {path,rect,disk,text}=painter(...args);
  path(black,[[50,1],[99,68],[1,68]]);
  path('#ffbb21',[[50,9],[91,64],[9,64]]);
  for(const x of [36,64]){disk(black,x,51,10);disk('#ffbb21',x,51,7)}
  path(black,[[36,51],[47,39],[57,39],[64,51],[55,34],[60,34]],3);
  path(black,[[38,34],[42,34],[51,51],[36,51]],3);
  rect(white,2,70,96,28);text(black,'注意非机动车',50,85,14);
}
function serviceFace(...args){
  const {rect,path,text,disk}=painter(...args);
  rect(blue,0,0,100,100);rect(white,1,2,98,48);rect(white,49,50,1,50);
  rect(blue,58,6,36,40);rect(white,75,8,1,36);
  for(const x of [67,85]){
    disk(white,x,13,3);rect(white,x-3.8,17,7.6,14);
    for(const d of [-2,2])rect(white,x+d-1,30,2,12);
  }
  path(white,[[85,19],[79,34],[91,34]]);
  text(blue,'P',41,27,43);
  rect(blue,12,6,12,37);rect(white,14,9,8,11);
  path(blue,[[9,43],[30,43],[28,23],[24,16]],2);
  rect(white,12,54,11,18);rect(white,26,54,11,18);
  disk('#f0a42d',17.5,63,5);disk('#78b147',31.5,63,5);
  text(white,'中 油 碧 辟',25,86,9);
  text(white,'500 m',69,76,13);
  path(white,[[85,75],[91,65],[97,75],[93,75],[93,89],[89,89],[89,75]]);
}
function worksFace(...args){
  const {rect,path,text,disk}=painter(...args);
  rect('#ec793c',0,0,100,100);
  text(black,'道路施工',40,19,17);text(black,'请绕行',29,44,14);
  path(black,[[58,57],[76,24],[94,57],[58,57]],2);
  disk(black,74,37,3);path(black,[[69,53],[74,42],[78,53]],3);
  path(black,[[71,42],[84,51]],2);
  rect(black,0,63,100,1.6);
  text(black,'↗',18,81,24);
  rect('#28745a',41,71,54,22);text(white,'前方',69,83,13);
}

function signs(W,r,compact){
  function post(d,o,y,w,h,draw){
    const q=section(W,r,d),base=q.ground(o);
    q.pole(o,base-.19,0,.041,y+h*.24+.19,zinc);
    q.pole(o,base-.04,0,.087,.226,dark);
    W.sign('',...q.point(o,base+y,-.064),q.yaw,w,h,{draw,glow:.43,pixelsPerMetre:compact?136:192});
    return {q,base};
  }
  post(184,7.35,2.12,.91,.81,yieldFace);
  const merge=post(209,6.36,2.39,.82,1.51,mergeFace);
  for(let i=0;i<7;i++)merge.q.pole(6.36,merge.base+.69+.123*i,0,.046,.123,i%2?dark:chalk);
  post(228,6.35,2.19,1.57,1.57,speedFace);
  const bike=post(355,6.24,1.84,.84,1.13,cycleFace);
  bike.q.box(6.24,bike.base+2.39,0,.337,.379,.34,dark);
  bike.q.box(6.24,bike.base+2.76,-.074,.36,.036,.417,zinc);
  const q=section(W,r,367),base=q.ground(6.24);
  const y=Math.max(base,q.ground(-1),q.ground(3))+6.63;
  q.pole(6.24,base-.15,0,.123,y-base+.63,zinc);
  q.pole(6.24,base-.09,0,.195,.38,dark);
  q.box(2.76,y-.092,0,6.96,.184,.203,zinc);
  for(const [o,w,draw] of [[1.11,3.62,serviceFace],[4.44,2.09,worksFace]]){
    q.box(o,y-1.076,-.159,w+.051,2.15,.104,zinc);
    W.sign('',...q.point(o,y,-.224),q.yaw,w,2.09,{draw,glow:.41,pixelsPerMetre:compact?76:106});
    for(const a of [-1,1])q.box(o,y+.68*a,-.062,w-.074,.076,.061,dark);
  }
}

export function jinshanMerge(W,route,compact=false){
  const r=W.roads[188],ramp=W.roads[291];
  if(!route||r?.w!==11||r.n!=='金山大道西'||r.p[5]?.join()!=='736.9,-1368.4'||
    ramp?.p.at(-1)?.join()!==r.p[5].join())return;
  paint(W,r);
  boom(W,r);
  barrier(W,r);
  signs(W,r,compact);
}
