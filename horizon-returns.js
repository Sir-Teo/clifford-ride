// Tianhu 10 and 11, the two sides of the path at station 584. The
// photographed first storeys and assumed upper repeats share a datum.
// See docs/horizon-returns.md for the two slightly different plans.
import {northLobby} from './horizon-bend.js';
import {eastLobby} from './horizon-east.js';

const ten={10:'hall',11:'service',0:'grille',1:'slot'};
const eleven={5:'hall',4:'grille',3:'slot'};
export function returnFace(name,p,i){
  if(name==='10座'&&ten[i]&&eastLobby(name,p)?.edge===9&&
    p[11][0]===1457&&p[11][1]===320.3&&p[0][0]===1454.6&&p[0][1]===315.9&&
    p[1][0]===1444.9&&p[1][1]===321&&p[2][0]===1448.6&&p[2][1]===328)return ten[i];
  if(name==='11座'&&eleven[i]&&northLobby(name,p)===6&&
    p[3][0]===1432.1&&p[3][1]===318.1&&p[4][0]===1434.7&&p[4][1]===312.1&&
    p[5][0]===1427.3&&p[5][1]===309)return eleven[i];
}

const plaster='#f5f5f2',putty='#dedbd2',iron='#3c4846',shadow='#696e6b';
const up=[0,1,0],down=[0,-1,0];
const unit=[[0,0],[1,0],[1,1],[0,1]];
export function gardenReturn({buf,lin,ground},name,p,i,base,top,compact=false){
  const face=returnFace(name,p,i);
  if(!face)return false;
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],L=Math.hypot(X-x,Z-z);
  const dx=(X-x)/L,dz=(Z-z)/L,n=[-dz,0,dx],right=[dx,0,dz],left=[-dx,0,-dz];
  const point=(u,y,d)=>[x+dx*u-dz*d,base+y,z+dz*u+dx*d];
  const wall=buf('plain',x,z),glass=buf('foyer',x,z);
  // Compact walls use the existing white casement and bay cells for the
  // upper repeats. The atlas stores 31 storeys with tan cladding below
  // the fifth. Start at the first plain band above that cladding.
  const tower=compact&&buf('compactTower',x,z),levels=compact?2:15;
  const room=(a,b,c,d,normal,l,r,rows,code)=>{
    tower.quad(a,b,c,d,normal,[[l,5],[r,5],[r,5+rows],[l,5+rows]],[1.804,1.924,1.977],i*240+code);
  };
  const first=name==='10座',high=top-base;
  const sill=Math.min(ground(x,z),ground(X,Z),ground((x+X)/2,(z+Z)/2))-base-.47;
  function pane(l,r,y,Y,d,c,m=wall,tiles=1){
    m.quad(point(l,y,d),point(r,y,d),point(r,Y,d),point(l,Y,d),n,
      tiles===1?unit:[[0,0],[tiles,0],[tiles,1],[0,1]],lin(c));
  }
  function block(l,r,y,Y,a,d,c,ends=true){
    pane(l,r,y,Y,d,c);
    if(compact&&(d<.38||!ends))return;
    const shade=lin(c).map(v=>v*.79);
    wall.quad(point(l,y,a),point(r,y,a),point(r,y,d),point(l,y,d),down,unit,shade);
    wall.quad(point(l,Y,d),point(r,Y,d),point(r,Y,a),point(l,Y,a),up,unit,lin(c));
    if(!ends)return;
    wall.quad(point(l,y,a),point(l,y,d),point(l,Y,d),point(l,Y,a),left,unit,shade);
    wall.quad(point(r,y,d),point(r,y,a),point(r,Y,a),point(r,Y,d),right,unit,shade);
  }

  // The existing two-storey glazed crown continues over the returns.
  const crown=high-7.6,cols=Math.max(1,Math.round(L/3.4));
  pane(0,L,crown,high-1.4,0,'#ffffff',buf('solarium',x,z),cols);
  pane(0,L,high-1.4,high,0,plaster);
  if(!compact)for(let j=0;j<=cols;j++){
    if(j%3&&j!==cols)continue;
    const u=Math.max(.18,Math.min(L-.18,L*j/cols));
    block(u-.17,u+.17,crown,high-1,0,.24,plaster);
  }
  for(const [y,h,d] of [[crown-.18,.34,.51],[high-1.05,.5,.68],[high-.27,.27,.97]])
    block(-d*.98,L+d*.98,y,y+h,0,d,plaster,false);

  // The colonnade occupies the end nearest each entrance. The backs
  // of the columns, the enclosing pier and the floor belong to the hall.
  if(face==='hall'){
    const c=first?2.437:5.49;
    pane(first?2.111:0,first?L:L-2.48,sill,c,0,plaster);
    if(!first){
      // Carry the side of the platform down to the sloping garden.
      pane(L-2.5,L,sill,.12,.04,plaster);
      block(L-2.504,L,.118,.315,0,.134,putty);
    }
    pane(0,L,c,crown,0,plaster);
  }else pane(0,L,sill,crown,0,plaster);
  const belt=first?3.14:2.98;
  const end=face==='hall'&&!first?L-2.5:L+.123;
  block(-.123,end,belt-.125,belt+.041,0,.174,putty);
  if(face!=='hall'){
    block(-.051,L+.051,belt-.934,belt-.13,0,.067,'#ecebe7');
    pane(0,L,belt-.984,belt-.934,.012,shadow);
  }

  // Flat sash pairs, a dark fanlight and curtain panels behind the
  // green frames. The shutters and slit lights have a shallower sill.
  function window(u,w,y,h,j,slit=false){
    const l=u-w/2,r=u+w/2,Y=y+h;
    const c=['#c9eee6','#a5c1c2','#dce3cd','#87a7a0'][(j+i)%4];
    if(compact){
      if(j===0){
        const a=u-w*.647,b=u+w*.647;
        room(point(a,6.2,.031),point(b,6.2,.031),point(b,crown,.031),point(a,crown,.031),n,.239,.761,13,13);
      }
      pane(l,r,y,Y,.041,c,glass,slit?1:2);
      pane(l-.043,r+.043,y-.076,y,.067,putty);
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
  function screen(u,y,j){
    const l=u-.749,r=u+.749,Y=y+1.72;
    block(l,r,y,Y,0,.494,putty);
    pane(l+.066,r-.066,y+.079,Y-.079,.502,'#4c5350');
    const count=compact?9:j<4?12:6;
    for(let k=0;k<count;k++){
      const h=y+.085+k*1.55/count,H=h+1.04/count;
      if(j>=4)pane(l+.07,r-.07,h,H,.526,'#c2c1b8');
      else wall.quad(point(l+.073,h,.568),point(r-.073,h,.568),
        point(r-.073,H,.513),point(l+.073,H,.513),[n[0]*.84,.541,n[2]*.84],unit,lin('#d5d1c3'));
    }
    if(j<4)block(l-.049,r+.049,y-.094,y,0,.572,putty);
  }
  function pipes(u){
    if(compact){
      pane(u-.14,u+.14,sill,crown-.31,.155,putty);
      pane(u-.009,u+.032,sill,crown-.31,.16,shadow);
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
    for(let j=0;j<levels;j++)window(first?.672:L-.672,.367,.707+3.1*j,1.377,j,true);
  }
  if(face==='grille'){
    const u=first?7.31:3.14;
    if(!first){
      // The exposed service level under 11 has a dark opening and
      // shuttered vents facing the end of the short concrete path.
      pane(.789,2.01,-3.81,-1.58,.03,'#372e28');
      block(.716,2.086,-1.58,-1.465,0,.186,putty);
      for(const u of [.79,2.01])block(u-.046,u+.046,-3.808,-1.58,0,.104,iron);
      for(const a of [3.128,5.689]){
        block(a-.875,a+.875,-3.318,-1.52,0,.083,iron);
        const count=compact?9:15;
        for(let j=0;j<count;j++)pane(a-.859,a+.859,-3.27+j*1.71/count,-3.27+(j+.55)*1.71/count,.107,'#838278');
      }
    }
    for(let j=0;j<levels;j++){
      const h=3.1*j;
      screen(u,h+.449,j);
      window(u-1.427,1.261,h+.487,1.518,j);
      window(u+1.427,1.261,h+.487,1.518,j);
      window(first?3.224:5.991,.362,h+.59,1.402,j,true);
      if(first)window(1.59,2.028,h+.466,1.539,j);
    }
    if(compact)for(let j=2;j<15;j++){
      const v=3.1*j+.451;
      pane(u-.677,u+.677,v,v+1.64,.143,'#8d928d');
    }
    pipes(first?4.204:6.899);
  }
  if(face==='service'){
    for(let j=0;j<levels;j++){
      const h=3.1*j;
      window(2.59,2.105,h+.49,1.535,j);
      window(.612,.373,h+.609,1.281,j,true);
    }
  }
  if(face==='hall'){
    const at=u=>first?u:L-u;
    // Chamfered green bay stack over the corner pier. Use the same
    // folded outline in both profiles, with continuous solid returns.
    const u=at(1.754),coords=[[-1.536,0],[-1.127,.813],[1.127,.813],[1.536,0]];
    const start=first?2.62:5.64;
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
      block(b-.552,b+.552,h+.466,h+1.144,0,.384,'#dcdad4');
      pane(b-.468,b+.456,h+.561,h+1.044,.396,shadow);
      if(j<4)for(let n=0;n<6;n++)pane(b-.423,b+.413,h+.573+.078*n,h+.614+.078*n,.414,putty);
    }
    pipes(at(8.012));
    if(!first){
      for(const a of [4.709,9.512]){
        const u=at(a);
        const y=a<5?-2.062:-2.876;
        block(u-.977,u+.977,y,y+1.358,0,.083,iron);
        const count=compact?8:14;
        for(let j=0;j<count;j++)pane(u-.942,u+.942,y+.059+j*1.274/count,y+.059+(j+.71)*1.274/count,.11,'#999991');
      }
    }
  }
  return true;
}
