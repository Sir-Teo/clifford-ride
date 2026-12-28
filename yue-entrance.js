// Details seen at the 月明轩 splitter, Fang album image 2/73.
// Negative u points to the name wall. Positive v points into the estate.
// Preserve both one-way lane centre lines.
import * as T from './lib/three.module.min.js';
import {yueFringe} from './yue-banks.js';

const light='#d3d8cc',iron='#404e4d',cream='#e5ddcb',silver='#adbbb5';
export function gateMaterials({mats,night}){
  for(const [name,tint,k] of [['yueBooth',0xf5d2a1,.32],['yueStrip',0xffefdd,2.43]]){
    const m=mats[name]=new T.MeshStandardMaterial({vertexColors:true,roughness:.21,
      metalness:.16,emissive:tint,emissiveIntensity:0});
    night.push([m,k]);
  }
}

export function gateDetails(e,{block,wall,h,grade,point,angle},plants){
  const {mesh,ground}=e;
  const box=(m,u,y,v,w,H,d,c,rx=0,rz=0)=>{
    const [x,z]=point(u,v);
    e.box(m,x,y,z,w,H,d,c,angle,rx,rz);
  };
  // Galvanised triangular webs support the cantilever, with a shallow
  // barrel of sea-green sheet over the taller window strip.
  for(const s of [-1,1]){
    for(let j=0;j<8;j++){
      const u=-1.106+.316*j;
      box('metal',u,h+2.422,2+s*1.302,.048,.396,.044,'#7e938e',0,j%2?.486:-.486);
    }
    box('metal',0,h+2.409,2+s*1.314,2.47,.06,.106,silver);
    box('yueStrip',0,h+2.738,2+s*1.557,1.87,.048,.123,'#ecedda');
    box('metal',s*1.157,h+.12,2,.032,2.58,2.31,'#698b89');
    box('yueBooth',s*1.181,h+1.13,2,.036,1.201,2.14,'#2b5956');
    for(const u of [-1.09,-.42,.33,1.09])box('metal',s*1.202,h+1.08,2+u,.077,1.32,.058,iron);
    // Dark lower sash, ticket shelf and fine white edge to each pane.
    box('metal',s*1.234,h+1.15,2,.265,.058,1.19,silver);
    const v=2+s*1.176;
    box('yueBooth',0,h+1.382,v,2.082,.656,.045,'#194344');
    box('metal',0,h+.968,v,2.084,.421,.053,'#5fa894');
    for(const u of [-1.054,-.368,.36,1.054])box('metal',u,h+1.119,v,.053,1.232,.089,iron);
    for(const y of [1.389,1.993])box('metal',0,h+y,v,2.167,.041,.094,iron);
    for(let j=0;j<2;j++)box('metal',.49-s*.17,h+1.64+j*.095,v+s*.035,.34,.081,.026,'#5b7b6c');
  }
  block('metal',0,h+2.713,2,3.57,.11,3.71,'#828582');
  block('white',0,h+2.812,2,3.621,.084,3.765,'#e9e6d8');
  block('plain',1.254,h-.36,2.98,.361,4.027,.716,cream);
  block('white',1.254,h+3.665,2.98,.42,.114,.803,light);
  block('yueBooth',0,h+2.892,2,1.95,.52,1.58,'#366a65');
  const cover=t=>[h+3.243+.42*Math.sin(t*Math.PI),.619+t*2.762];
  for(let i=0;i<14;i++){
    const [a,v]=cover(i/14),[b,V]=cover((i+1)/14);
    const rx=-Math.atan2(b-a,V-v),len=Math.hypot(V-v,b-a);
    box('metal',0,(a+b)/2-.033,(v+V)/2,2.53,.069,len+.009,'#438477',rx);
    for(const u of [-1.25,-.42,.42,1.25])
      box('metal',u,(a+b)/2,(v+V)/2,.041,.04,len+.009,'#afbfb1',rx);
  }
  for(const u of [-.93,.93])for(const v of [.71,3.29])
    block('metal',u,h+2.884,v,.053,.435,.058,iron);

  // Vertical bars and white piers behind the sign. Room at the far
  // side of the kiosk for the bank of green lockers in the entrance view.
  function pier(u){
    const v=2.18,y=grade(u,v);
    block('plain',u,y-.566,v,.519,3.642,.558,cream);
    block('plain',u,y+2.674,v,.61,.093,.632,'#988a79');
    block('white',u,y+3.064,v,.656,.166,.678,light);
    block('metal',u,y+3.223,v,.623,.05,.642,iron);
    wall(u-.24,v,u+.24,v);
  }
  for(const s of [-1,1]){
    for(const a of [6.63,9.94,13.25])pier(a*s);
    for(let j=0;j<40;j++){
      const u=s*(6.8+j*.159),v=2.18;
      block('metal',u,grade(u,v)-.18,v,.049,2.813,.061,'#233331');
    }
    for(const a of [8.286,11.596]){
      const Y=grade(a*s,2.18),slope=(grade((a+1.65)*s,2.18)-grade((a-1.65)*s,2.18))/3.3;
      for(const h of [.275,2.067,2.413])
        box('metal',a*s,Y+h,2.18,3.412,.062,.082,'#263739',0,s*Math.atan(slope));
    }
    wall(s*6.63,2.18,s*13.25,2.18);
  }
  const y=grade(8.97,1.37);
  block('metal',8.97,y-.55,1.37,3.39,2.896,.808,'#4c6051');
  for(let i=0;i<6;i++)for(let j=0;j<7;j++){
    const u=7.61+i*.544;
    block('metal',u,y+.109+.315*j,.947,.513,.288,.079,i===3&&j>2&&j<6?'#424947':'#a4b653');
    block('metal',u+.151,y+.245+.315*j,.902,.076,.023,.029,silver);
  }
  wall(7.26,.92,10.67,.92);
  // A small camera sits above the closest pier, clear of traffic.
  const base=grade(-6.63,2.18);
  block('metal',-6.63,base+3.26,2.18,.062,1.11,.062,silver);
  box('white',-6.63,base+4.312,2.018,.201,.169,.411,cream,-.36);
  box('metal',-6.63,base+4.224,1.806,.164,.116,.046,iron,-.36);
  const [x,z]=point(-12.317,-6.627),Y=ground(x,z);
  mesh('metal',new T.CylinderGeometry(.314,.26,.787,12),x,Y+.362,z,'#636d6a');
  mesh('metal',new T.CylinderGeometry(.123,.388,.21,12),x,Y+.859,z,'#67787a');
  block('metal',-12.317,Y+.524,-6.917,.296,.157,.061,'#242725');
  wall(-12.527,-6.627,-12.107,-6.627);

  // The guard rail and raised arm stand on the locker side. Leave
  // a continuous riding line through both lanes.
  const cabinet=grade(1.671,2.83);
  block('plain',1.671,cabinet-.126,2.83,.36,1.153,.511,'#bf9353');
  block('metal',1.671,cabinet+1.017,2.83,.386,.083,.538,'#8b6c4b');
  block('metal',1.671,cabinet+.874,2.562,.212,.127,.044,'#4d5b51');
  for(let j=0;j<9;j++)block('metal',1.71,cabinet+1.079+j*.403,2.83,.108,.405,.082,
    j===1||j===7?'#b45440':'#e5e4d9');
  wall(1.519,2.83,1.837,2.83);
  const y0=grade(6.78,.389);
  for(const v of [-.496,.991])block('metal',6.78,y0-.419,v,.066,1.316,.065,'#edbd46');
  for(let i=0;i<5;i++)block('metal',6.78,y0+.852,-.324+i*.295,.074,.072,.31,i%2?'#333e3f':'#e5bb54');
  for(let j=0;j<9;j++){
    const u=-7.26-j*.516;
    yueFringe(e,...point(u,-5.34-.076*Math.cos(j)),j,.593,.758,true);
    if(j%2===0)yueFringe(e,...point(u,-5.84-.086*Math.sin(j)),j+17,.643,.527,true);
  }

  // Continue from the two outer road kerbs. Taper the last stones into
  // the pavement above road 20, following the turn at each grass bank.
  for(const line of [
    [[-5.89,.56],[-5.868,-1.137],[-5.79,-2.665],[-5.713,-4.193],[-5.693,-5.34],
      [-5.747,-5.858],[-5.862,-6.21],[-6.112,-6.475],[-6.55,-6.596]],
    [[5.894,1.65],[5.914,.092],[5.684,-1.736],[5.454,-3.253],[5.225,-4.771],
      [5.224,-5.147],[5.32,-5.482],[5.505,-5.703],[5.85,-5.818]]
  ]){
    for(let j=1;j<line.length;j++){
      const [u,v]=line[j-1],[U,V]=line[j];
      const y=grade(u,v),Y=grade(U,V),l=Math.hypot(u-U,v-V);
      const [x,z]=point((u+U)/2,(v+V)/2);
      e.box('plain',x,(y+Y)/2-.112,z,.168,.382,Math.hypot(l,y-Y)+.021,
        '#bdbab0',angle+Math.atan2(u-U,v-V),-Math.atan2(y-Y,l));
    }
  }

  // Behind the turn the straight street paving ends early. Cast the
  // small fillet just below the asphalt so no earth shows at the joint.
  for(const line of [
    [[-5.07,-5.37],[-5.707,-5.375],[-6.609,-6.949],[-4.933,-6.961]],
    [[4.796,-4.762],[4.35,-6.211],[5.919,-6.065],[5.222,-4.75]]
  ]){
    const corners=line.reverse().map(([u,v])=>{
      const [x,z]=point(u,v);
      return [x,ground(x,z)+.144,z];
    });
    e.panel('lane',corners,[0,1,0],'#c7c2b8',corners.map(([x,,z])=>[x*.21,z*.21]));
  }

  // Separate converging pale kerbs from the two low red and green bands.
  for(const s of [-1,1]){
    for(let j=0;j<23;j++){
      const v=-4.31+j*.588;
      const u=s*(v< -1.9?.941:1.244);
      if(v>.35&&v<3.86)continue;
      for(const [f,w,h,c]of [[1,.292,.281,'#738942'],[.704,.414,.497,'#713a31']]){
        const y=grade(u*f,v);
        block('hedge',u*f,y-.14,v,w,h+.191,.646,c);
      }
      if(j%2===0)yueFringe(e,...point(u*.731,v),j,.314,.611,true);
    }
    // Return the edging between the narrow splitter and the wider kiosk plinth.
    block('plain',s*1.283,grade(s*1.283,-1.6)-.232,-1.6,.426,.459,.148,'#ded4b9');
    for(let i=0;i<10;i++){
      const u=s*(6.94+i*.52),v=-.543+.25*Math.sin(i);
      yueFringe(e,...point(u,v),u,.724,s===1?.678:.965,s===1);
      yueFringe(e,...point(u,v-1.054),u*3,.622,.442,false);
      if(s===-1){
        yueFringe(e,...point(u,2.91),u,.725,.943,true);
        yueFringe(e,...point(u,3.79),u*2,.693,.529,false);
      }
    }
  }
  for(const [u,v,s] of [[7.36,-2.26,1.14],[10.13,3.38,1.22],[12.63,-1.23,1.05],
    [-7.372,-3.44,1.09],[-11.83,-4.01,1.074],[-12.74,-1.77,1.17],[-8.13,5.88,.94],[-9.32,10.83,.92],[9.71,8.67,1.07]]){
    const [x,z]=point(u,v);
    plants.push({x,z,s,k:0,crown:0,stretch:1.04});
  }
}
