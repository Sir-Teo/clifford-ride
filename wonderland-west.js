import {wallSeed} from './architecture.js';
import {retailMaterials} from './wonderland-window.js';
import {stationGlass} from './transport-north.js';

// West wall of OSM 1427830805. The aerial shows a two-lane apron in the
// gap between 10座 and 19座. The service portal and shop divisions are
// interpretations. The actual building boundary remains closed to riders.
const axis=-747, halfLane=3.5, radius=4.7;
const north=-828.4, south=-628.7, slope=2.2/(south-north);
const wallX=z=>259.2+(z-north)*slope;
const red='#9b4838', sand='#d8be97', bronze='#665240', ink='#242b2c';
const up=[0,1,0], white=[1,1,1];
const uv=(l,r,b=0,t=1)=>[[l,b],[r,b],[r,t],[l,t]];
export const wonderlandWestCuts=[[2410,-7510],[2410,-7470],[2410,-7430]];

export function blocksWonderlandWest({x,z,k}){
  if(z<north||z>south||x<238.5||x>wallX(z)+.5)return false;
  if(Math.abs(z-axis)<halfLane+radius+(k===4?2.8:.45))return true;
  return x>wallX(z)-5.9&&k<3;
}

// West kerb of the shopping centre. Follow the crossfall of the approach
// to road 282. At each end the kerb rounds back into the existing walk.
function approach({ground,patch,buf,lin}){
  const start=240.97, end=wallX(axis)+.09;
  const lanes=buf('lane',start,axis),stone=buf('kerb',start,axis);
  const marks=buf('paint',start,axis);
  // The kerb at road 282 on the west and the façade to the east
  // have slightly different bearings. Blend between their tangents.
  const at=(x,z,dy=0)=>{
    const t=(x-start)/(end-start);
    const X=x+(z-axis)*((1-t)*1.3/166.9+t*slope);
    return [X,ground(X,z)+.155+dy,z];
  };
  const top=(m,q,c)=>m.quad(...q,up,q.map(([x,,z])=>[x*.21,z*.21]),c);
  const verge=lin('#bfbaaa'), edge=lin('#928b80'), road=lin('#cbc7bf');
  const stations=[];
  for(let k=0;k<=9;k++){
    const a=k*Math.PI/18;
    stations.push([start+radius*(1-Math.cos(a)),halfLane+radius*(1-Math.sin(a)),a]);
  }
  for(let x=start+radius+2;x<end;x+=2)stations.push([x,halfLane,Math.PI/2]);
  stations.push([end,halfLane,Math.PI/2]);
  for(let i=1;i<stations.length;i++){
    const [a,A,aa]=stations[i-1],[b,B,bb]=stations[i];
    top(lanes,[at(a,axis-A),at(a,axis+A),at(b,axis+B),at(b,axis-B)],road);
    for(const side of [-1,1]){
      const l=axis+side*A,r=axis+side*B;
      const a1=at(a,l,.1),b1=at(b,r,.1);
      const dx=b1[0]-a1[0],dz=r-l;
      const normal=[dz,0,-dx].map(v=>v*side/Math.hypot(dx,dz));
      const order=q=>side<0?q:q.reverse();
      stone.quad(...order([at(a,l,-.11),at(b,r,-.11),b1,a1]),normal,uv(0,1),edge);
      // Adjacent sections share the same outer point at the bend.
      const back=(x,z,angle,h)=>at(x+.18*Math.cos(angle),z+side*.18*Math.sin(angle),h);
      const a2=back(a,l,aa,.1),b2=back(b,r,bb,.1);
      top(stone,order([a1,b1,b2,a2]),verge);
      stone.quad(...order([a2,b2,back(b,r,bb,-.15),back(a,l,aa,-.15)]),
        normal.map(v=>-v),uv(0,1),edge);
    }
  }
  for(let x=start+2.3;x<end-2.6;x+=4.25){
    const q=(s,d)=>at(x+s,axis+d,.019);
    top(marks,[q(0,-.067),q(0,.067),q(2.35,.067),q(2.35,-.067)],white);
  }
  // The low paving under the approach also suppresses procedural grass.
  patch(start,axis-8.8,end,axis+8.8,24,(g,w,d)=>{
    g.fillStyle='#c4b9a6';g.fillRect(0,0,w,d);
    g.strokeStyle='#ad9f8e';g.lineWidth=.024;
    for(let x=0;x<w;x+=1.25)for(let z=0;z<d;z+=.63)g.strokeRect(x,z,1.25,.63);
  },.082);
}

// The two runs are separate so each retains its own stone inlays and
// stops at the mouth of the drive, even on the steeper southwest end.
function pavement(patch,a,b){
  const x=wallX(a)-5.45;
  patch(x,a,wallX(b)+.1,b,17,(g,w,d)=>{
    g.save();
    g.transform(1,0,slope,1,0,0);
    g.fillStyle='#ab9e8e';g.fillRect(0,0,5.55,d);
    for(let j=0;j*.58<d;j++){
      for(let k=-1;k<5;k++){
        const tile=['#d3c6af','#d7cbb9','#d5c7b4','#d0c2ae'][(j*7+k+Math.floor(j/3)+1)%4];
        g.fillStyle=tile;
        const left=k*1.16+(j%2)*.58;
        const l=Math.max(left,0),r=Math.min(5.55,left+1.14);
        if(r>l)g.fillRect(l,j*.58,r-l,.56);
      }
    }
    g.fillStyle='#827263';
    for(const u of [.08,.42,4.42])g.fillRect(u,0,u===.08?.28:.08,d);
    for(let z=1;z<d;z+=8.12)g.fillRect(.5,z,3.92,.12);
    g.restore();
  },.082);
}

export function wonderlandWest({top},site){
  const {box,sign,buf,ground,patch,lin,SHOPS}=site;
  if(site.mats){
    retailMaterials(site);
    site.mats.stationGlass??=stationGlass(site.night);
  }
  const yaw=Math.atan2(-1,slope),nx=Math.sin(yaw),nz=Math.cos(yaw);
  const normal=[nx,0,nz],point=(z,y,d)=>[wallX(z)+nx*d,y,z+nz*d];
  const base=z=>ground(wallX(z),z);
  const block=(z,y,d,w,h,depth,c,m=c===red?'redCourse':'plain')=>
    box(m,...point(z,y,d),w/(-nx),h,depth,c,yaw);
  const facade=(material,z,y,d,w,h,coords,tint,seed)=>{
    const l=z-w/2,r=z+w/2;
    buf(material,wallX(z),z).quad(point(l,y,d),point(r,y,d),point(r,y+h,d),point(l,y+h,d),
      normal,coords,tint,seed);
  };
  const panel=(z,y,d,w,h,c)=>facade('white',z,y,d,w,h,uv(0,1),lin(c));
  const light=(z,y,d,w)=>block(z,y,d,w,.079,.112,'#ffe9b7','goldScreen');

  approach({ground,patch,buf,lin});
  pavement(patch,north,axis-8.8);
  pavement(patch,axis+8.8,south);

  // Thresholds step with the street. Larger groups share a parapet but
  // differ in mullion spacing and in the depth of the upper projection.
  const umber='#544944',ochre='#c38f6a';
  // End of unit in world Z, wall finish, number of upper openings,
  // optional design of the room behind the shop windows.
  const units=[
    [-818.6,sand,2],[-807.8,sand,2,1],[-798.9,red,1,2],[-787.5,red,1,3],
    [-777,umber,1],[-766.5,sand,2,0],[-756.3,sand,2],[-737.7,bronze,1],
    [-727.5,sand,2,1],[-718,red,1],[-707.1,red,1,3],[-698,red,1,0],
    [-687.7,umber,1],[-678.6,sand,2,2],[-667.5,sand,2,0],[-658,ochre,2],
    [-647.2,ochre,1,2],[-637.2,red,1,1],[south,red,1,3]
  ];
  for(const [i,[b,wall,slots,room]] of units.entries()){
    const a=i?units[i-1][0]:north,z=(a+b)/2,w=b-a;
    const dark=wall===umber,corner=a>=-647.2;
    const y=base(z)+.106,head=corner?base(b)+.092+5.88:y+5.28,cap=top-.18;
    const outer=dark?.98:wall===red?.76:.61;
    const opening=a<axis&&b>axis,restaurant=a< -673&&b> -673;
    // Slightly recessed upper storey. The shared glass material provides
    // per-cell light, interior perspective and reflections after dark.
    const h=cap-head;
    // Turn the red frame around the bevel. Carry the last rib, fascia
    // and coping out to the joint between the two projecting faces.
    const turn=b===south?.55:0,centre=z+turn/2;
    if(corner){
      block(centre,head,.09,w+turn,h,.18,red);
      facade('stationGlass',centre,head,.32,w+turn,h-.44,uv(0,1),lin('#497881'));
      for(let k=0;k<(turn?6:5);k++)
        block(a+(w+turn)*k/5,head,.635,.18,h-.44,.81,red);
      for(let k=1;k<4;k++)
        block(centre,head+(h-.44)*k/4,.395,w+turn,.087,.15,'#24363a','metal');
      block(centre,cap-.5,.67,w+turn,.5,1.4,red);
      block(centre,cap,.68,w+turn,.18,1.46,'#e2c79e');
    }else{
      block(z,head,.5*outer,w-.02,h,outer,wall);
      block(z,cap-.33,.5*outer+.07,w-.012,.33,outer+.16,'#e6d4b7');
    }
    const pair=slots===2;
    const offset=pair?1.22:.84,sill=head+(pair?h*.21:.36);
    for(let j=0;!corner&&j<slots;j++){
      const mid=z+w/slots*(j+.5-slots/2),width=w/slots-offset;
      const rise=cap-sill-(pair?h*.18:.69);
      const recess=outer+.11;
      block(mid,sill-.13,recess-.102,width+.26,rise+.26,.11,'#352d29');
      block(mid,sill+rise,recess+.061,width+.32,.136,.35,bronze);
      for(const side of [-1,1])
        block(mid+side*(width/2+.056),sill,recess+.04,.12,rise,.32,bronze);
      const spans=opening?3:pair?1:2;
      if(dark)
        facade('foyer',mid,sill,recess,width,rise,uv(0,4),[.42,.56,.55]);
      else facade('glass',mid,sill,recess,width,rise,uv(0,spans/4,.006,.249),
        pair?[.73,.9,.88]:[.5,.69,.72],wallSeed(925,2,i*2+j));
      block(mid,sill-.18,recess,width+.38,.18,.42,bronze);
      if(!pair){
        const frame=wall===red?red:ink;
        for(let n=1;n<spans*2;n++){
          block(mid+width*(n/(spans*2)-.5),sill,recess+.073,.105,rise,.172,frame);
        }
        block(mid,sill+rise*.69,recess+.049,width,.086,.13,frame);
      }
    }
    if(opening)continue;

    // Carry the view into each dining room across the recessed doors.
    // Blue-tinted glass and vertical timber screens separate the groups.
    const dining=(mid,Y,d,width,height)=>{
      const u=Z=>room+.5+(Z-z)/w,v=value=>(value-y)/3.43;
      facade('streetWindow',mid,Y,d,width,height,
        uv(u(mid-width/2),u(mid+width/2),v(Y),v(Y+height)),white);
    };
    const lip=base(z)+.16;
    const depth=dark?1.58:i%3?1.14:1.36;
    const fascia=restaurant?'#ae2820':dark?'#40322a':bronze;
    block(z,y-.72,.14,w-.02,head-y+.72,.25,'#2e302e');
    const door=2.21,span=(w-door)/2-.44, sillY=y+.29;
    for(const side of [-1,1]){
      const pier=z+side*(w/2-.17),Y=base(pier)-.42;
      block(pier,Y,.43,.31,head-Y,.85,corner?red:'#c8b292');
      const mid=z+side*((door+span)/2+.06);
      block(mid,y-.66,.39,span,.95,.76,'#776958');
      if(room!==undefined)dining(mid,sillY,.69,span,3.12);
      else{
        facade('foyer',mid,sillY,.69,span,3.12,uv(0,2),[.48,.6,.65]);
        for(let n=0;n<6;n++){
          const fin=mid+side*(span/2-.14-n*.195);
          block(fin,sillY,.805,.099,3.12,.266,dark?'#523d2e':'#ab7854');
        }
      }
      block(mid,y+.19,.68,span,.12,.24,'#a7947a');
      block(mid,sillY,.716,.057,3.12,.076,ink,'metal');
      block(mid,y+2.7,.727,span,.095,.12,ink);
      block(z+side*door/2,y-.15,.49,.103,3.66,.55,ink);
      block(z+side*.099,lip+.83,.441,.042,.96,.046,'#daba75','metal');
      for(const dy of [.9,1.68])block(z+side*.099,lip+dy,.391,.039,.039,.12,bronze,'metal');
    }
    if(room!==undefined)dining(z,y,.336,door,3.41);
    else{
      facade('foyer',z,y,.336,door,2.74,uv(0,2),[.64,.72,.77]);
      facade('foyer',z,y+2.74,.347,door,.67,uv(0,2),[.74,.8,.82]);
    }
    block(z,lip-.34,.615,door+.05,.34,.8,'#d7c7ad');
    block(z,y+.026,.38,.055,2.71,.062,ink,'metal');
    block(z,y+2.7,.415,door,.095,.16,ink);
    for(const dy of [1.14,1.205])panel(z,y+dy,.357,door,.022,'#e6e2cd');
    if(corner){
      if(turn)block(b+.216,base(b)-.35,.465,.53,6.08,.97,red);
      block(centre,y+3.4,.54,w+turn,head-y-3.4,1.15,'#191f20','metal');
      block(centre,y+3.41,1.156,w+turn,.068,.075,'#ffe79f','goldScreen');
      block(centre,head-.02,.76,w+turn,.14,.92,'#49565a','metal');
      continue;
    }
    block(z,y+3.4,.5,w-.645,head-y-3.4,.77,fascia);
    block(z,head-.315,depth/2,w-.033,.324,depth,dark?'#412d21':wall);
    block(z,head-.25,depth-.029,w-.04,.139,.124,'#ccb48a','metal');
    if(restaurant){
      const text='遇见小面',pos=point(z,y+4.12,.931);
      sign(text,...pos,yaw,5.58,1.14,{fg:'#fff3e1',glow:1.35,fill:.86});
      SHOPS.push([text,pos[0],pos[2],nx,nz]);
    }
    if(i%3===1||dark)light(z,head-.375,depth-.153,w-.99);
    else for(const side of [-1,1])light(z+side*w*.244,head-.384,depth-.22,.45);
    // Pairs of short striped awnings, as on the adjoining south elevation.
    if(i===1||i===3||i===8||i===11||i===16){
      const cloth=buf('white',wallX(z),z),stripes=13;
      const cream=lin('#ead6a8'),colour=lin(wall===red?'#933c2a':'#315451');
      for(const side of [-1,1]){
        const mid=z+side*((door+span)/2+.06),width=span+.08;
        const edge=(k,h,d)=>point(mid+width*(k/stripes-.5),y+h,d);
        for(let k=0;k<stripes;k++){
          const a=edge(k,3.07,1.84),b=edge(k+1,3.07,1.84),c=k%2?cream:colour;
          cloth.quad(a,b,edge(k+1,3.64,.87),edge(k,3.64,.87),
            [nx*.507,.862,nz*.507],uv(0,1),c);
          cloth.quad(edge(k,2.88,1.84),edge(k+1,2.88,1.84),b,a,normal,uv(0,1),c);
        }
        for(const e of [-1,1])block(mid+e*(width/2-.08),y+2.995,1.27,.052,.052,1.1,ink,'metal');
      }
    }
  }

  // Service bay. Keep a clear two-way drive between the striped corners.
  // A closed sectional shutter marks the limit of the exterior scene.
  const y=base(axis)+.155, ceiling=y+4.45;
  const dark='#222528';
  block(axis,y-.58,.137,18.56,5.83,.25,dark);
  panel(axis,y-.14,.296,7.03,4.602,'#0c1013');
  for(let k=0;k<9;k++){
    const h=y+k*.493;
    block(axis,h+.018,.351,6.83,.467,.094,'#41494a','metal');
    panel(axis,h+.041,.41,6.77,.018,'#58605d');
    if(k!==3)continue;
    for(let j=-2;j<=2;j++){
      const z=axis+j*1.31;
      panel(z,h+.08,.417,1.13,.336,'#171d1c');
      facade('foyer',z,h+.113,.434,1.06,.27,uv(.06,.94,.43,.72),[.42,.46,.49]);
    }
  }
  for(const side of [-1,1]){
    block(axis+side*3.46,y-.23,.47,.128,4.66,.39,ink,'metal');
    const centre=axis+side*6.39;
    block(centre,y-.54,.85,5.72,4.99,1.7,'#bfa886');
    panel(centre,y+.68,1.72,4.17,2.88,dark);
    for(let n=0;n<17;n++)block(centre,y+.79+n*.16,1.749,4.09,.061,.087,'#4f5451','metal');
    const guard=axis+side*3.7;
    block(guard,y-.41,1.86,.34,4.86,.74,'#433c32');
    for(let k=0;k<6;k++)block(guard,y-.1+k*.251,2.257,.337,.25,.074,k%2?'#e7b343':ink);
    light(axis+side*1.57,ceiling-.138,1.743,1.42);
  }
  block(axis,ceiling,1.17,18.56,.748,2.34,bronze);
  block(axis,ceiling+.459,2.34,18.56,.13,.093,'#d2b783','metal');
  for(let k=0;k<9;k++)block(axis,ceiling-.074,.42+.196*k,7.036,.086,.077,'#47423d','metal');
}
