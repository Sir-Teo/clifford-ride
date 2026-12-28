// Tianhu 1–3 and 5–13, the paired street fronts and garden returns. The
// photographed first storeys and assumed upper repeats share a datum.
// See docs/horizon-returns.md, horizon-join.md, horizon-fork.md horizon-thirteen.md, horizon-pergola.md and horizon-pair.md.
import {rampFace,rampWall} from './horizon-ramp-wings.js';
import {recessFace,recessWall} from './horizon-recess.js';
import {bayFront,bayWall} from './horizon-bays.js';
import {threeFace} from './horizon-three-plan.js';
import {threeWall} from './horizon-three.js';
import {fiveFace} from './horizon-five-plan.js';
import {brickFace,brickY} from './horizon-brick.js';
import {meetingFace,plazaY} from './horizon-meeting.js';
import {sevenFace,sevenWall} from './horizon-seven.js';
import {pairElevation} from './horizon-pair.js';
import {northLobby} from './horizon-bend.js';
import {eastLobby} from './horizon-east.js';

const ten={6:'grille',7:'service',8:'hall',10:'hall',11:'service',0:'grille',1:'slot'};
const eleven={5:'hall',4:'grille',3:'slot'};
const joined={7:'hall',8:'grille',9:'joint'};
const twelve={6:'joint',7:'grille',8:'hall',10:'hall',11:'grille',12:'slot'};
const thirteen={0:'slot',6:'slot',7:'grille',8:'hall',10:'hall',11:'grille'};
export function returnFace(name,p,i){
  const ramp=rampFace(name,p,i);
  if(ramp)return ramp;
  if(bayFront(name,p,i))return 'balconies';
  if(name==='1座'||name==='2座'||name==='3座'){
    const face=recessFace(name,p,i);
    if(face)return face;
  }
  if(name==='3座')return threeFace(p,i);
  if(name==='5座'&&i<6)return fiveFace(p,i);
  if(name==='5座'||name==='6座'&&i<9)return brickFace(name,p,i);
  if(name==='6座'||name==='7座'&&i<6)return meetingFace(name,p,i);
  if(name==='7座')return sevenFace(p,i);
  if(name==='8座'||name==='9座'){
    const e=eastLobby(name,p);
    if(e?.id===1143&&i===12&&p[i][0]===1414.6&&p[i][1]===415.4)return 'path';
    if(e&&i===e.edge)return 'street';
    if(e&&i===e.edge+Math.sign(e.shift))return 'party';
  }
  if(name==='10座'&&ten[i]&&eastLobby(name,p)?.edge===9&&
    p[6][0]===1459.8&&p[6][1]===349.2&&p[7][0]===1469.6&&p[7][1]===344.1&&
    p[8][0]===1467.3&&p[8][1]===339.7&&p[11][0]===1457&&p[11][1]===320.3&&p[0][0]===1454.6&&p[0][1]===315.9&&
    p[1][0]===1444.9&&p[1][1]===321&&p[2][0]===1448.6&&p[2][1]===328)return ten[i];
  if(name==='11座'&&eleven[i]&&northLobby(name,p)===6&&
    p[3][0]===1432.1&&p[3][1]===318.1&&p[4][0]===1434.7&&p[4][1]===312.1&&
    p[5][0]===1427.3&&p[5][1]===309)return eleven[i];
  if(name==='11座'&&joined[i]&&northLobby(name,p)===6&&p[8][0]===1407&&p[8][1]===300.4&&
    p[9][0]===1399.6&&p[9][1]===297.3&&p[10][0]===1397&&p[10][1]===303.3)return joined[i];
  if(name==='12座'&&twelve[i]&&northLobby(name,p)===9&&p[8][0]===1392.3&&p[8][1]===294.1&&
    p[7][0]===1399.6&&p[7][1]===297.3&&p[6][0]===1397&&p[6][1]===303.3&&
    p[10][0]===1376.4&&p[10][1]===275.1&&p[11][0]===1371.9&&p[11][1]===285.5&&
    p[12][0]===1364.6&&p[12][1]===282.4&&p[13][0]===1362&&p[13][1]===288.4)return twelve[i];
  if(name==='13座'&&thirteen[i]&&northLobby(name,p)===9&&p[6][0]===1356.5&&p[6][1]===279.3&&
    p[7][0]===1364.7&&p[7][1]===271.9&&p[8][0]===1361.3&&p[8][1]===268.2&&
    p[11][0]===1346.5&&p[11][1]===252&&p[0][0]===1343.1&&p[0][1]===248.3&&
    p[1][0]===1334.9&&p[1][1]===255.7)return thirteen[i];
}

const plaster='#f5f5f2',putty='#dedbd2',iron='#3c4846',shadow='#696e6b';
const up=[0,1,0],down=[0,-1,0];
const unit=[[0,0],[1,0],[1,1],[0,1]];
export function gardenReturn({buf,lin,ground},name,p,i,base,top,compact=false){
  const face=returnFace(name,p,i);
  if(!face)return false;
  if(face==='rampSlot'||face==='rampWing'||face==='rampScreen'){
    rampWall({buf,lin,ground},p,i,base,top,compact,face);
    return true;
  }
  if(face==='wing'||face==='vent'){
    recessWall({buf,lin,ground},p,i,base,top,compact);
    return true;
  }
  if(face==='balconies'){
    bayWall({buf,lin,ground},p,base,top,compact);
    return true;
  }
  if(name==='3座'){
    threeWall({buf,lin,ground},p,i,base,top,compact);
    return true;
  }
  if(face==='common'){
    // Each pair shares one exact reversed edge. Use the higher parapet.
    if(name==='5座'||name==='6座'&&i===12){
      const [x,z]=p[i],[X,Z]=p[i+1],l=Math.hypot(X-x,Z-z),sill=Math.min(ground(x,z),ground(X,Z))-.31;
      buf('plain',x,z).quad([x,sill,z],[X,sill,Z],[X,top,Z],[x,top,z],[(z-Z)/l,0,(X-x)/l],unit,lin(plaster));
    }
    return true;
  }
  if(face==='court'||face==='screened'){
    const west=name==='5座'||name==='6座'&&i<9;
    sevenWall({buf,lin,ground},p,i,west?brickY:plazaY,top,compact,face==='court'?7:8,
      name===(west?'6座':'7座'));
    return true;
  }
  if(name==='7座'||name==='5座'){
    const flip=name==='5座';
    sevenWall({buf,lin,ground},p,i,base,top,compact,flip?12-i:i,flip);
    return true;
  }
  if(face==='street'||face==='party'||face==='path'){
    pairElevation({buf,lin,ground},name,p,i,top,face,compact);
    return true;
  }
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],L=Math.hypot(X-x,Z-z);
  const dx=(X-x)/L,dz=(Z-z)/L,n=[-dz,0,dx],right=[dx,0,dz],left=[-dx,0,-dz];
  const short=name==='13座',west=short&&(i>=10||i===0),fork=name==='12座'&&i>=10;
  const paired=name==='12座'&&!fork||name==='11座'&&i>=7,mirror=west||fork||paired&&name==='11座';
  // The two overlapping sides share one central vertical joint in the
  // photographs. Carry the courses level across the bottom and absorb
  // the map's difference in the upper repeats, keeping each roof fixed.
  const rise=paired?27.546-base:short?-1.104:0,high=top-base,crown=high-7.6;
  const level=y=>base+y+rise*Math.min(1,Math.max(0,(crown-y)/(crown-6.2)));
  const point=(u,y,d)=>[x+dx*u-dz*d,level(y),z+dz*u+dx*d];
  const wall=buf('plain',x,z),glass=buf('foyer',x,z);
  // Compact walls use the existing white casement and bay cells for the
  // upper repeats. The atlas stores 31 storeys with tan cladding below
  // the fifth. Start at the first plain band above that cladding.
  const tower=compact&&buf('compactTower',x,z),levels=compact?2:15;
  const room=(a,b,c,d,normal,l,r,rows,code)=>{
    tower.quad(a,b,c,d,normal,[[l,5],[r,5],[r,5+rows],[l,5+rows]],[1.804,1.924,1.977],i*240+code);
  };
  const first=name==='10座',patio=first&&i>=6&&i<=8,opensLeft=first?!patio:mirror;
  const sill=Math.min(ground(x,z),ground(X,Z),ground((x+X)/2,(z+Z)/2))-base-rise-.47;
  function pane(l,r,y,Y,d,c,m=wall,tiles=1){
    m.quad(point(l,y,d),point(r,y,d),point(r,Y,d),point(l,Y,d),n,
      tiles===1?unit:[[0,0],[tiles,0],[tiles,1],[0,1]],lin(c));
  }
  function block(l,r,y,Y,a,d,c,ends=true){
    pane(l,r,y,Y,d,c);
    if(compact&&(d<.4||!ends))return;
    const shade=lin(c).map(v=>v*.79);
    wall.quad(point(l,y,a),point(r,y,a),point(r,y,d),point(l,y,d),down,unit,shade);
    wall.quad(point(l,Y,d),point(r,Y,d),point(r,Y,a),point(l,Y,a),up,unit,lin(c));
    if(!ends)return;
    wall.quad(point(l,y,a),point(l,y,d),point(l,Y,d),point(l,Y,a),left,unit,shade);
    wall.quad(point(r,y,d),point(r,y,a),point(r,Y,a),point(r,Y,d),right,unit,shade);
  }

  // The existing two-storey glazed crown continues over the returns.
  if(face==='joint'){
    // A single unbroken wall replaces the overlapping returns. Only
    // the short strip at the taller parapet shows above the other roof.
    if(!mirror)pane(0,L,sill,high,0,plaster);
    return true;
  }
  const cols=Math.max(1,Math.round(L/3.4));
  pane(0,L,crown,high-1.4,0,'#ffffff',buf('solarium',x,z),cols);
  pane(0,L,high-1.4,high,0,plaster);
  if(!compact)for(let j=0;j<=cols;j++){
    if(j%3&&j!==cols)continue;
    const u=Math.max(.18,Math.min(L-.18,L*j/cols));
    block(u-.17,u+.17,crown,high-1,0,.24,plaster);
  }
  for(const [y,h,d] of [[crown-.18,.34,.51],[high-1.05,.5,.68],[high-.27,.27,.97]]){
    // At this height only the outermost moulding reads in compact view.
    if(compact&&d!==.97)continue;
    block(-d*.98,L+d*.98,y,y+h,0,d,plaster,false);
  }

  // The colonnade occupies the end nearest each entrance. The backs
  // of the columns, the enclosing pier and the floor belong to the hall.
  if(face==='hall'){
    const c=first?2.437:5.49-rise;
    pane(opensLeft?(first?2.111:2.48):0,opensLeft?L:L-(first?2.111:2.48),sill,c,0,plaster);
    if(patio){
      const h=18.217-base;
      pane(L-2.13,L,sill,h,.022,plaster);
      block(L-2.185,L+.07,h-.153,h,.023,.151,putty);
    }
    if(!first){
      // Carry the side of the platform down to the sloping garden.
      const edge=mirror?0:L-2.5;
      pane(edge,edge+2.5,sill,.12-rise,.04,plaster);
      block(edge,edge+2.5,.118-rise,.315-rise,0,.134,putty);
    }
    pane(0,L,c,crown,0,plaster);
  }else pane(0,L,sill,crown,0,plaster);
  const belt=first?3.14:2.98;
  const end=face==='hall'&&!opensLeft?L-2.5:L+.123;
  block(face==='hall'&&mirror?2.5:-.123,end,belt-.125,belt+.041,0,.174,putty);
  if(face!=='hall'&&(!compact||face==='grille')){
    block(-.051,L+.051,belt-.934,belt-.13,0,.067,'#ecebe7');
    pane(0,L,belt-.984,belt-.934,.012,shadow);
  }

  // Flat sash pairs, a dark fanlight and curtain panels behind the
  // green frames. The shutters and slit lights have a shallower sill.
  function window(u,w,y,h,j,slit=false){
    const l=u-w/2,r=u+w/2,Y=y+h;
    const c=['#c9eee6','#a5c1c2','#dce3cd','#87a7a0'][(j+i)%4];
    if(compact){
      if(j)return;
      // Batch every casement above the lower sill into one room strip.
      const a=u-w*.647,b=u+w*.647;
      room(point(a,3.1,.031),point(b,3.1,.031),point(b,crown,.031),point(a,crown,.031),n,.239,.761,14,13);
      pane(l,r,y,Y,.041,c,glass,slit?1:2);
      if(!slit&&w>1.6)pane(l-.043,r+.043,y-.076,y,.067,putty);
      return;
    }
    pane(l-.039,r+.039,y-.034,Y+.047,.025,iron);
    pane(l,r,y,Y,.041,c,glass,slit?1:2);
    if(j>=4)return;
    pane(l,r,Y-.243,Y-.211,.056,iron);
    if(!slit){
      pane(u-.036,u+.036,y,Y,.062,iron);
      if((i+j)%3===1)pane(l+.078,u-.082,y+.081,Y-.256,.053,'#a8bfba');
    }
    block(l-.081,r+.081,y-.09,y+.013,0,slit?.119:.216,putty);
    pane(l-.081,r+.081,Y+.04,Y+.104,.064,shadow);
  }
  // The 8 vertical slits of the existing rail mask run horizontally
  // across the secondary grilles. Crop off both perimeter bars.
  function bars(l,r,y,Y,d,c,count){
    buf('rail',x,z).quad(point(l,y,d),point(r,y,d),point(r,Y,d),point(l,Y,d),n,
      [[0,.13],[0,.87],[count/8,.87],[count/8,.13]],lin(c));
  }
  function screen(u,y,j){
    const l=u-.749,r=u+.749,Y=y+1.72;
    // Share the square framing on the second grille with the wall.
    // Only the lower opening projects in the small-screen version.
    if(!compact||!j)block(l,r,y,Y,0,.494,putty);
    pane(l+.066,r-.066,y+.079,Y-.079,compact&&j?.094:.502,'#4c5350');
    if(compact&&j){
      bars(l+.07,r-.07,y+.08,Y-.08,.12,'#ece9e0',11);
      return;
    }
    // Keep the projecting lower vanes. Share the remaining rows on the
    // thin white mask, so an extra wing costs no new texture allocation.
    const count=j<4?12:6;
    if(compact)bars(l+.07,r-.07,y+.085+3*1.55/count,y+1.635,.533,'#ece9e0',count-3);
    for(let k=0;k<(compact?3:count);k++){
      const h=y+.085+k*1.55/count,H=h+1.04/count;
      if(j>=4)pane(l+.07,r-.07,h,H,.526,'#c2c1b8');
      else wall.quad(point(l+.073,h,.568),point(r-.073,h,.568),
        point(r-.073,H,.513),point(l+.073,H,.513),[n[0]*.84,.541,n[2]*.84],unit,lin('#d5d1c3'));
    }
    if(j<4&&(!compact||j===0))block(l-.049,r+.049,y-.094,y,0,.572,putty,!compact);
  }
  function pipes(u){
    if(compact){
      if(west&&face==='grille'){
        for(const a of [u-.103,u,u+.103])pane(a-.038,a+.038,sill,crown-.31,.155,putty);
      }else pane(u-.14,u+.14,sill,crown-.31,.155,putty);
      return;
    }
    for(let q=-1;q<=1;q++){
      const a=u+q*.128;
      block(a-.049,a+.049,sill,crown-.31,.021,.14,'#e0dfd9');
      for(let j=0;j<4;j++)block(a-.056,a+.056,j*3.1+.71,j*3.1+.787,.013,.154,'#b3afa2');
    }
  }

  // The intermediate wing has a painted blank side to the garden.
  // Only the narrow stack at the corner breaks the lower wall.
  if(face==='slot'){
    for(let j=0;j<levels;j++)window(first||fork||west?.672:L-.672,.367,.707+3.1*j,1.377,j,true);
  }
  if(face==='grille'){
    const at=u=>mirror?L-u:u;
    const u=patio?L-3.16:first?7.31:short?2.508:at(3.14);
    function vent(a,y,w=1.75){
      block(a-w/2,a+w/2,y,y+1.358,0,.083,iron);
      if(compact)bars(a-w/2+.035,a+w/2-.035,y+.051,y+1.31,.104,'#d4d5ca',12);
      else for(let j=0;j<14;j++)
        pane(a-w/2+.035,a+w/2-.035,y+.054+j*.09,y+.11+j*.09,.107,'#999991');
    }
    if(paired){
      for(const v of [2.351,5.206]){
        const a=at(v);
        pane(a-1.196,a+1.196,-2.13,-.619,.034,iron);
        const count=12;
        if(compact)bars(a-1.178,a+1.178,-2.11,-.67,.061,'#dddcd4',count);
        else for(let j=0;j<count;j++)
          pane(a-1.178,a+1.178,-2.11+1.44*j/count,-2.11+1.44*(j+.645)/count,.058,'#c2c1b7');
        block(a-1.245,a+1.245,-.621,-.51,0,.17,putty);
      }
      if(mirror)block(L-.157,L+.146,sill,crown-.21,0,.232,'#a4a4a0');
    }else if(patio){
      vent(L-1.132,-3.409,1.781);
      vent(L-3.439,-3.409,1.782);
    }else if(west){
      // Shallow low-level louvres behind the clipped privet.
      for(const u of [1.152,3.761])vent(u,-1.088,1.879);
    }else if(fork||short){
      // Two separate dark openings, each just above the terminal tiles.
      const a=short?1.87:L-1.4,y=(short?25.752:24.207)-base-rise;
      pane(a-.621,a+.621,y,y+2.129,.045,'#2b312e');
      block(a-.696,a+.696,y+2.12,y+2.217,0,.136,putty);
      if(!compact){
        for(const k of [-1,1])block(a+k*.633-.043,a+k*.633+.043,y,y+2.125,0,.098,iron);
        pane(a-.45,a-.395,y+.94,y+.998,.059,'#b1ac98');
      }
      if(short)vent(3.839,y+.511,1.477);
      else for(const v of [3.459,5.701])vent(at(v),y+.641);
    }else if(!first){
      // The exposed service level under 11 has a dark opening and
      // shuttered vents facing the end of the short concrete path.
      pane(.789,2.01,-3.81,-1.58,.03,'#372e28');
      block(.716,2.086,-1.58,-1.465,0,.186,putty);
      for(const u of [.79,2.01])block(u-.046,u+.046,-3.808,-1.58,0,.104,iron);
      for(const a of [3.128,5.689]){
        block(a-.875,a+.875,-3.318,-1.52,0,.083,iron);
        const count=15;
        if(compact)bars(a-.859,a+.859,-3.27,-1.56,.107,'#c3c3ba',count);
        else for(let j=0;j<count;j++)pane(a-.859,a+.859,-3.27+j*1.71/count,-3.27+(j+.55)*1.71/count,.107,'#838278');
      }
    }
    for(let j=0;j<levels;j++){
      const h=3.1*j;
      screen(u,h+.449,j);
      if(west){
        window(.488,.745,h+.499,1.514,j);
        window(1.505,.271,h+.491,1.524,j,true);
        window(3.956,1.105,h+.491,1.524,j);
      }else for(const k of [-1,1])window(u+k*1.427,short?1.006:1.261,h+.487,1.518,j);
      window(patio?L-5.817:first?3.224:short?at(.229):at(5.991),short?.256:.362,h+.59,1.402,j,true);
      if(first)window(patio?2.382:1.59,2.028,h+.466,1.539,j);
    }
    if(compact){
      const a=u-.723,b=u+.723;
      room(point(a,6.2,.139),point(b,6.2,.139),point(b,crown,.139),point(a,crown,.139),n,.347,.653,13,13);
    }
    pipes(patio?L-.267:first?4.204:west?1.098:short?4.748:at(6.899));
  }
  if(face==='service'){
    if(patio){
      const h=15.359-base,a=2.482;
      pane(a-.687,a+.687,h,h+2.22,.051,'#262522');
      for(const u of [a-.712,a+.712])block(u-.046,u+.046,h,h+2.22,0,.139,iron);
      block(a-.791,a+.791,h+2.209,h+2.303,0,.15,shadow);
      if(!compact)pane(a-.576,a-.514,h+.957,h+1.01,.074,'#b1ac98');
    }
    for(let j=0;j<levels;j++){
      const h=3.1*j;
      window(2.59,2.105,h+.49,1.535,j);
      window(patio?4.305:.612,.373,h+.609,1.281,j,true);
    }
  }
  if(face==='hall'){
    const at=u=>opensLeft?u:L-u;
    // Chamfered green bay stack over the corner pier. Use the same
    // folded outline in both profiles, with continuous solid returns.
    const u=at(1.754),coords=[[-1.536,0],[-1.127,.813],[1.127,.813],[1.536,0]];
    const start=first?2.62:5.64-rise;
    for(let k=0;k<3;k++){
      const [a,d]=coords[k],[b,D]=coords[k+1],len=Math.hypot(b-a,D-d);
      const normal=[((b-a)*n[0]-(D-d)*dx)/len,0,((b-a)*n[2]-(D-d)*dz)/len];
      const panel=(y,Y,c,m)=>m.quad(point(u+a,y,d),point(u+b,y,D),
        point(u+b,Y,D),point(u+a,Y,d),normal,unit,lin(c));
      if(compact){
        room(point(u+a,start,d),point(u+b,start,D),
          point(u+b,crown,D),point(u+a,crown,d),normal,0,1,(crown-start)/3.1,11);
      }else for(let j=0;j<14;j++){
        const y=start+3.1*j;
        if(y>=crown)break;
        panel(y,y+.421,plaster,wall);
        panel(y+.421,Math.min(y+2.529,crown),'#d7efe5',glass);
        if(y+2.529<crown)panel(y+2.529,Math.min(y+3.1,crown),plaster,wall);
      }
      if(k===1){
        wall.quad(point(u-1.536,start,0),point(u+1.536,start,0),
          point(u+b,start,D),point(u+a,start,d),down,unit,lin(putty));
        wall.quad(point(u-1.536,crown,0),point(u+a,crown,d),
          point(u+b,crown,D),point(u+1.536,crown,0),up,unit,lin(putty));
        if(!compact)for(let j=0;j<3;j++){
          const y=start+3.1*j;
          for(const t of [-1.116,0,1.116])pane(u+t-.031,u+t+.031,y+.421,y+2.529,.846,iron);
          pane(u+a,u+b,y+2.01,y+2.058,.853,iron);
          block(u+a-.033,u+b+.033,y+.304,y+.447,.726,.934,putty);
        }
      }
    }
    for(let j=0;j<levels;j++){
      const h=3.1*j;
      const a=at(5.122);
      window(a,2.17,h+.49,1.58,j);
      window(at(9.352),2.21,h+.47,1.58,j);
      if(j===0)continue;
      const b=at(6.94);
      if(!compact)block(b-.552,b+.552,h+.466,h+1.144,0,.384,'#dcdad4');
      pane(b-.468,b+.456,h+.561,h+1.044,compact?.057:.396,shadow);
      if(!compact&&j<4)for(let n=0;n<6;n++)pane(b-.423,b+.413,h+.573+.078*n,h+.614+.078*n,.414,putty);
    }
    pipes(at(8.012));
    if(!first){
      for(const a of paired?[4.709]:[4.709,9.512]){
        const u=at(a);
        const y=paired?-2.033:a<5?-2.062:-2.876;
        block(u-.977,u+.977,y,y+1.358,0,.083,iron);
        const count=14;
        if(compact)bars(u-.942,u+.942,y+.059,y+1.324,.11,'#c3c3ba',count);
        else for(let j=0;j<count;j++)pane(u-.942,u+.942,y+.059+j*1.274/count,y+.059+(j+.71)*1.274/count,.11,'#999991');
      }
    }
  }
  return true;
}
