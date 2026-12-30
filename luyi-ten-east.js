// The stepped pairs at the 绿怡东路 end of 十街. See docs/luyi-ten-east.md.
import {tenthFrame} from './luyi-ten-frame.js';
import {galleryRooms,washing} from './luyi-ten-middle.js';

const pale='#e8e7de',lip='#c4bfb2',iron='#473d37';
const uv=[[0,0],[1,0],[1,1],[0,1]];

// The pair of red lanterns hangs below the west balcony. The long
// canopy and the clipped planting on the opposite side stay in place.
function lanterns({cyl},{point,rail}){
  for(const u of [3.338,6.407]){
    const [x,y,z]=point(u,0,1.074);
    // Short hanging wire, shaded shoulders and a broad gold fringe.
    cyl('metal',x,y+2.78,z,.012,.123,iron,4);
    for(const [h,r,H,R,c,n] of [[2.74,.075,.04,.075,'#ad6928',5],
      [2.64,.219,.10,.075,'#a12616',7],[2.52,.219,.12,.219,'#98261a',7],
      [2.42,.075,.1,.219,'#bc3322',7],[2.2,.086,.22,.075,'#eda73b',4]])
      cyl('plain',x,y+h,z,r,H,c,n,R);
  }
  // Small hanging decoration on the wall behind the western lantern.
  const red=[.306,.017,.008];
  rail(6.604,6.685,1.48,2.09,.073,red);
  rail(6.526,6.762,2.09,2.324,.073,red);
}

// The expanded guard on one of the north casements has little arches
// above a rectangular lower grille and brackets back under the sill.
function cage(W,{point,yaw,k,n,rail},e){
  const metal=W.buf('metal',e.x,e.z),h=3.774,d=.584;
  const bar=(u,y,v,w,H,D)=>W.box('metal',...point(u,y,v),w,H,D,iron,yaw);
  for(const y of [h,h+.129,h+.365,h+1.832])bar(4.806,y,d,1.968,.035,.048);
  for(let j=0;j<4;j++){
    const u=3.855+j*.634;
    bar(u,h,.381,.033,.047,.433);
    bar(u,h,d,.038,1.85,.038);
    if(j===3)continue;
    rail(u+.304,u+.33,h,h+1.437,d+.013,[.06,.049,.042]);
    const p=(i,r)=>point(u+.317+k*r*Math.cos(i*Math.PI/8),h+1.402+r*Math.sin(i*Math.PI/8),d);
    for(let i=0;i<8;i++)metal.quad(p(i,.288),p(i,.32),p(i+1,.32),p(i+1,.288),n,uv,[.06,.049,.042]);
  }
}

export function projectingRoom(W,bay){
  const {x,side,base,outerDoor,wing:e,length:L}=bay;
  const outer={x:e.x,e,side,base};
  const frame=tenthFrame(W,outer),{wall,light,pane,rail,point,yaw}=frame;
  // Where the door lies on the recessed inner wall the whole corner
  // room is glazed. Otherwise leave its nearer quarter point open.
  if(!outerDoor)pane(.267,3.369,.177,2.266,.054,0,true);
  pane(3.827,L-.26,.163,2.322,.039,0);
  if(x===79.4||x===51.55)for(let j=1;j<18;j++){
    const u=3.827+(L-4.087)*j/18;
    rail(u-.013,u+.013,.174,2.32,.104,[.036,.031,.026]);
  }
  wall(.018,L-.019,2.848,10.063,.126,pale);
  for(let j=1;j<=3;j++){
    const h=3.1*j;
    wall(.021,L-.02,h-.264,.086,.237,lip);
    wall(.031,L-.03,h+.45,.105,.254,lip);
    const frames=[[.249,1.111],[1.334,3.47],[3.839,L-1.334],[L-1.111,L-.249]];
    for(const [i,[a,b]] of frames.entries()){
      const end=i===0||i===3;
      const y=h+.618,H=h+(end?1.921:2.562);
      light(a,b,y,H,.148,4*j+i);
      if(end){
        const u=(a+b)/2;
        rail(a,b,y+.522,y+.582,.192,[.041,.037,.031]);
        wall(u-.503,u+.503,h+2.013,.089,.679,lip);
        const [X,Y,Z]=point(u,h+2.438,.156);
        W.fits.push([3,X,Y,Z,yaw,1,1,[.793,.786,.759]]);
      }else{
        if(bay.curtain&&j<3){
          for(let k=0;k<14;k++){
            const left=a+k*(b-a)/14;
            rail(left,left+.093,y,H,.164,k%2?[.012,.067,.061]:[.027,.115,.105]);
          }
        }
        const u=a+(i===1?.614:b-a-.614);
        rail(u-.031,u+.031,y,H,.191,[.055,.051,.043]);
        rail(i===1?a:u,i===1?u:b,y+.764,y+.82,.186,[.061,.056,.048]);
      }
    }
  }
  wall(.014,L-.015,12.833,.153,.289,pale);
  wall(.012,L-.013,13.081,.113,.349,lip);
  if(x===79.4&&side<0)cage(W,frame,e);
  if(x===51.55&&side>0){
    // A low roof shelters the drying rack on the east of this gate.
    const Q=W.buf('courtScreen',e.x,e.z),width=L-.239;
    const p=(u,d)=>point(u,2.614-.031*d,d);
    for(let j=0;j<=8;j++){
      const u=.123+width*j/8;
      W.box('metal',...point(u,2.519,1.055),.047,.081,2.147,'#aea391',yaw,.031);
      if(j===8)continue;
      const a=k=>.123+width*k/8;
      const q=[p(u,.007),p(u,2.101),p(a(j+1),2.101),p(a(j+1),.007)];
      Q.quad(...(frame.k===1?q:q.reverse()),[0,.9995,.031*e.nz],uv,[.353,.412,.384]);
    }
    for(const d of [1.11,2.105])
      W.box('metal',...point(L/2,2.462-.031*d,d),L-.121,.108,.069,'#968e83',yaw);
    washing(W,outer,frame,2.261,.783,L-.652,1.666,'135042155103',.304);
  }
}

export function eastRooms(W,bay){
  const frame=galleryRooms(W,bay);
  if(!bay.keep)projectingRoom(W,bay);
  const {side,x}=bay,{point,yaw}=frame;
  if(x===80.1&&side<0)lanterns(W,frame);
  if(x===80.1||x===51.55){
    const pattern=x===80.1?(side>0?'1510130':'02135'):(side>0?'113201':'0121310');
    washing(W,bay,frame,5.814,3.461,6.385,.964,pattern);
    if(side<0)washing(W,bay,frame,8.914,3.38,6.39,.943,'101253');
  }
  // A light sheet over the west rail of the ninth southern arch and a
  // larger, pink one on a projecting drying frame west of the last north arch.
  if(side<0&&(x===51.55||x===79.4)){
    const pink=x===79.4;
    const h=pink?4.364:4.285,d=pink?1.68:1.29,w=pink?2.12:1.542;
    if(pink)for(const u of [3.71,5.918])
      W.box('metal',...point(u,h-.034,1.469),.049,.038,.58,iron,yaw);
    W.box('metal',...point(4.815,h-.026,d),w+.182,.036,.041,iron,yaw);
    const drop=pink?1.001:.316;
    W.box('plain',...point(4.815,h-drop,d+.042),w,drop,.065,pink?'#caa2b1':'#f1ede1',yaw);
    for(let j=1;j<8;j++)
      W.box('plain',...point(4.815+w*(j/8-.5),h-drop,d+.082),.035,drop,.034,
        pink?'#b9919d':'#d8d5c7',yaw);
  }
}
