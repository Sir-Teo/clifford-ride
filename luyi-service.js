// The pale louvred building between Sixth and Seventh. See
// docs/luyi-seven.md for the west elevation and limits of the roof fit.
import {luyiServiceRoof} from './luyi-seven-plan.js';

const shell='#dbd4bf',trim='#ebe5d5',sill='#aba08c',umber='#654635',dark='#322d25';
const uv=[[0,0],[1,0],[1,1],[0,1]];

// Recessed frame and angled fins of a brown louvre. Local x goes
// towards the viewer's right, local depth comes out of the facade.
function grille(W,x,z,y,w,h,n,dx,dz,door=false){
  const nx=-dz,nz=dx,theta=Math.atan2(-dz,dx);
  const frame=(u,v,d,width,H,D,c,m='metal')=>
    W.box(m,x+dx*u+nx*d,y+v,z+dz*u+nz*d,width,H,D,c,theta);
  const pt=(u,v,d)=>[x+dx*u+nx*d,y+v,z+dz*u+nz*d];
  const Q=W.buf('metal',x,z);
  frame(0,-.03,.036,w+.124,h+.062,.084,umber);
  frame(0,0,.082,w,h,.029,dark);
  const cell=h/n;
  for(let j=0;j<n;j++){
    const left=-w/2,right=w/2,a=j*cell,b=a+cell*.79;
    Q.quad(pt(left,a,.162),pt(right,a,.162),pt(right,b,.092),pt(left,b,.092),
      [nx*.775,.632,nz*.775],uv,W.lin(j%4===2?'#765540':'#635142'));
    Q.quad(pt(left,a-.016,.158),pt(right,a-.016,.158),pt(right,a,.162),pt(left,a,.162),
      [nx,0,nz],uv,W.lin('#9e8e78'));
  }
  for(const dir of [-1,1])frame(dir*(w/2+.046),-.055,.119,.092,h+.113,.158,shell,'plain');
  if(door){
    frame(0,-.017,.159,.056,h+.04,.091,umber);
    for(const v of [.282,1.1,h-.054])frame(0,v,.16,w,.071,.055,umber);
    for(const dir of [-1,1]){
      frame(dir*.088,.926,.246,.033,.43,.048,'#b4ab92');
      for(const v of [.94,1.328])frame(dir*.088,v,.204,.036,.036,.095,umber);
    }
  }else frame(0,-.118,.111,w+.296,.101,.268,sill,'plain');
}

export function luyiService(W){
  const {ground,box,cyl}=W;
  const roof=luyiServiceRoof(ground);
  const [[a,c],,[b,d]]=roof.p,x=(a+b)/2,z=(c+d)/2,w=b-a,h=d-c;
  const {lo,top}=roof,y=ground(a,-94.15);
  W.tops.push(roof);
  for(const [j,p] of roof.p.entries())W.walls.push([...p,...roof.p[(j+1)%4]]);
  box('schoolTile',x,lo,z,w,top-lo-.43,h,shell);
  box('plain',x,lo-.056,z,w+.11,1.28,h+.11,sill);
  // The aerial shows a dark inset, with a bright strip at the east
  // edge. The two courses wrap the end above the pilasters.
  box('plain',x,top-.52,z,w+.48,.106,h+.48,sill);
  box('plain',x,top-.418,z,w+.258,.118,h+.258,'#645d51');
  for(const X of [a,b])box('plain',X,top-.414,z,.29,.414,h+.283,trim);
  for(const Z of [c,d])box('plain',x,top-.414,Z,w-.28,.414,.29,trim);
  box('plain',b-.68,top-.302,z,1.075,.036,h-.29,'#baab93');
  // The west face, visible through the banyan canopies from 祈福大道.
  const entrance=-94.25;
  for(const Z of [c+.29,-102.95,-99.07,-95.93,d-.31]){
    box('schoolTile',a-.073,y+.69,Z,.145,top-y-1.24,.346,trim);
    box('plain',a-.12,y+.575,Z,.226,.246,.498,sill);
  }
  for(const Z of [-105.16,-101.19,-97.44,entrance]){
    const atDoor=Z===entrance;
    if(!atDoor)grille(W,a,Z,y+.164,1.317,.94,8,0,1);
    for(const level of [0,1,2]){
      if(atDoor&&level===0)continue;
      grille(W,a,Z,y+1.91+level*3.18,atDoor?1.03:1.4,1.34,13,0,1);
    }
  }
  grille(W,a,entrance,y+.212,2.222,3.25,26,0,1,true);
  for(const Z of [entrance-1.316,entrance+1.316]){
    box('plain',a-.206,y-.032,Z,.427,3.804,.21,shell);
    box('plain',a-.22,y+3.44,Z,.464,.226,.276,trim);
  }
  for(const [v,H,D,c] of [[3.628,.138,.798,sill],[3.761,.105,.867,trim],[3.866,.048,.912,'#c6b9a4']])
    box('plain',a-D/2,y+v,entrance,D,H,3.186,c);
  box('plain',a-.693,y-.217,entrance,1.399,.317,2.908,sill);
  box('plain',a-.514,y+.084,entrance,1.063,.126,2.686,trim);
  // Thin conduit runs and a shallow flush service panel beside the doors.
  for(const Z of [-105.96,-100.11,-99.97,-92.698]){
    cyl('plain',a-.233,y+.017,Z,.051,top-y-.62,'#c7bea7',7);
    for(const v of [1.12,3.96,7.54,9.87])cyl('metal',a-.233,y+v,Z,.061,.042,'#867963',7);
  }
  box('metal',a-.13,y+1.068,-92.47,.126,.831,.61,'#d5cebb');
  for(let j=0;j<4;j++)box('metal',a-.198,y+1.225+.073*j,-92.47,.018,.025,.354,'#a19985');

  // The return on Sixth is visible past the booth. Repeat the same bay
  // pitch on the more obscured street face, leaving solid corner piers.
  for(const Z of [c,d]){
    const sign=Z===c?-1:1;
    for(let j=0;j<6;j++){
      const X=a+(j+.5)*w/6;
      box('schoolTile',X-w/12+.23,y+.684,Z+sign*.069,.341,top-y-1.213,.146,trim);
      for(const level of [0,1,2]){
        if((j===1||j===4)&&level===0)continue;
        grille(W,X,Z,y+1.911+level*3.18,1.204,1.34,10,sign,0);
      }
      if(j%2===0)cyl('plain',X+1.365,y+.327,Z+sign*.153,.054,top-y-1.017,'#cbc1a9',7);
    }
  }
  // Low boundary planting with a break for the threshold and paving
  // between the trees facing the bus stop.
  for(const [X,Z,L,D] of [[a-1.225,-101.6,.696,9.15],[x,c-.562,w-.4,.647],[x,d+.51,w-.4,.656]]){
    const n=Math.ceil(Math.max(L,D)/1.16);
    for(let j=0;j<n;j++){
      const off=(j+.5)/n-.5,u=X+(L>D?off*L:0),v=Z+(D>L?off*D:0);
      box('hedge',u,ground(u,v)-.086,v,L>D?L/n+.028:L,.544+.131*Math.sin(j*12.4),D>L?D/n+.028:D,[.41,.55,.265]);
    }
  }
  const pad=W.buf('pave',a,entrance),tile=W.lin('#c6bca2');
  const P=(j,k)=>{
    const X=a-j*.506,Z=entrance+k*.444;
    return [X,ground(X,Z)+.072,Z];
  };
  for(let j=0;j<17;j++)for(let k=-2;k<2;k++)
    pad.quad(P(j,k),P(j+1,k),P(j+1,k+1),P(j,k+1),[0,1,0],uv,tile);
}
