// Six paired stair towers along 绿怡南路. The open upper terrace is one
// storey above the second dark handrail, below the flat roof of the
// adjoining room. See docs/luyi-south.md for the individual photographs.
import {tenthFrame} from './luyi-ten-frame.js';
import {washing} from './luyi-ten-middle.js';
import {projectingRoom} from './luyi-ten-east.js';

const face='#e8e7de',lip='#c7c1b2',metal='#403938',grey=[.25,.292,.281];
const laundry=[
  [457,2,'1554'],[460,2,'2001531'],[485,1,'11351012'],
  [486,1,'0351540'],[479,1,'103142'],[479,2,'5010210'],[494,2,'3211105']
];

// Shallow segmental relief below the coping of the glazed stair.
// Both ends meet the narrow projections flanking its double-height pane.
export function southLintel(W,x,h,z){
  const B=W.buf('plain',x,z),arc=u=>12.059-.217*u*u;
  const point=(u,d)=>[x+u,h+arc(u)+d,z+.735];
  for(let j=-6;j<6;j++){
    const a=j*.202,b=a+.202;
    B.quad(point(a,0),point(b,0),point(b,.072),point(a,.072),
      [0,0,1],[[0,0],[1,0],[1,1],[0,1]],[.525,.511,.459]);
  }
  W.box('plain',x,h+11.816,z+.747,.343,.476,.114,'#f5f2e8');
  W.box('plain',x,h+11.714,z+.544,3.188,.092,.391,lip);
}

// The striped blind at the second gate is below a draped patterned
// cover. Two white towels fold over the same handrail just to its east.
function linen({box},frame){
  const {point,yaw}=frame;
  const cloth=(u,h,w,H,d,c)=>box('plain',...point(u,h,d),w,H,.042,c,yaw);
  for(const u of [3.886,4.282]){
    cloth(u,3.677,.311,.526,1.396,'#f4f0e4');
    box('plain',...point(u,4.17,1.309),.315,.062,.218,face,yaw);
  }
  for(let j=0;j<8;j++){
    const u=2.139+.197*j,v=(u-2.82)**2;
    cloth(u,2.656+.296*v,.201,1.444,1.481+v*.083,j%2?'#d0bda3':'#d9cdb5');
    for(const d of [0,.546])
      cloth(u,2.795+d+.296*v,.201,.098,1.519+v*.083,'#f5e9d4');
  }
}

// A single shallow frame over the top parapet on 487, an opaque privacy
// screen by 481 and the exposed ribs above 495. Keep the roof slab intact.
function terrace(W,bay,{point,yaw,panel,rail},depth){
  const {id,x,e}=bay;
  if(id===481){
    W.box('plain',...point(4.874,10.441,depth-.128),3.294,1.567,.062,'#c5b383',yaw);
    for(let i=0;i<4;i++)
      W.box('metal',...point(3.211+i*1.114,10.346,depth-.066),.041,1.764,.047,lip,yaw);
  }
  if(id!==487&&id!==495)return;
  const y=12.114;
  for(let j=0;j<=6;j++){
    const u=3.194+.586*j;
    W.box('metal',...point(u,y,depth/2),.046,.059,depth+.07,metal,yaw);
    if(j%3===0)
      W.box('metal',...point(u,10.396,depth-.08),.037,1.768,.042,face,yaw);
  }
  W.box('metal',...point(4.953,y,depth),3.61,.085,.062,metal,yaw);
  if(id===495)return;
  const Q=W.buf('courtScreen',x,e.z);
  const p=(u,d)=>point(u,y+.066,d);
  Q.quad(p(3.163,depth),p(6.731,depth),p(6.731,0),p(3.163,0),[0,1,0],
    [[0,0],[1,0],[1,1],[0,1]],[.752,.717,.583]);
  panel(Q,1.633,3.154,10.421,12.111,depth-.341,[.623,.607,.491]);
  for(const u of [1.637,2.393,3.155])rail(u-.024,u+.024,10.421,12.144,depth-.303,grey);
}

export function southRooms(W,t){
  const bay=t.south;
  if(!bay)return;
  const {id,x,e,wing,side}=bay,west=x===-51.4,east=x>40;
  const {box,buf}=W,frame=tenthFrame(W,bay);
  const {point,yaw,panel,wall,pane,light,rail}=frame;
  const screen=buf('courtScreen',x,e.z);
  const depth=west?2.698:east?2.444:1.491;
  const left=west?1.642:3.196,right=west?5.03:6.856;
  const block=(a,b,h,H,d,D,c,m='plain')=>box(m,...point((a+b)/2,h,(d+D)/2),b-a,H,D-d,c,yaw);
  // Keep every threshold and its turn towards the paired walk open.
  // The small western doors sit between the inner bay and end window.
  if(west){
    pane(1.737,3.064,.189,2.381,.05,0);
    pane(6.794,7.342,.354,2.302,wing.z-e.z+.052,0,true);
  }else{
    pane(1.75,3.074,.234,2.363,.054,0,true);
    if(!east)pane(7.163,e.length-.192,.202,2.442,.049,0);
    if(east&&t.door.edge===bay.outer)pane(3.415,6.524,.197,2.417,.051,0);
  }
  // The service lights and two condenser shelves follow each floor
  // on the uphill run. The upper landing opens onto a terrace.
  if(!west)for(let f=1;f<=2;f++){
    const y=f*3.1;
    light(1.723,2.346,y+.246,y+1.642,.065,30+2*f);
    light(2.58,3.029,y+.247,y+2.572,.064,31+2*f);
    rail(2.58,3.029,y+1.3,y+1.352,.102,[.036,.04,.035]);
    wall(1.602,2.511,y+1.718,.12,.692,lip);
    W.fits.push([3,...point(2.056,y+2.151,.132),yaw,1,1,[.815,.804,.767]]);
  }
  if(east){
    if(t.eastEnd?.front!==bay.outer)projectingRoom(W,{...bay,outerDoor:t.door.edge===bay.outer,
      length:wing.length,curtain:id===494});
  }else{
    const outer=west?e.length+wing.length:e.length,bump=west?wing.z-e.z+.355:.483;
    const glass=right+.268;
    wall(right+.025,outer-.031,2.854,10.086,bump,face);
    for(let f=1;f<=3;f++){
      const y=f*3.1;
      wall(right+.018,outer-.021,y-.232,.136,bump+.111,lip);
      wall(right+.012,outer-.016,y+.397,.108,bump+.136,lip);
      pane(glass,outer-.247,y+.581,y+2.627,bump+.034,f);
      if(id===487&&f===3||id===485&&f===1||id===486&&f===2)
        for(let j=0;j<13;j++){
          const u=glass+.05+(outer-.347-glass)*j/13;
          rail(u,u+.088,y+.592,y+2.579,bump+.056,j%2?[.159,.259,.225]:[.119,.198,.167]);
        }
    }
    wall(right+.019,outer-.011,12.741,.126,bump+.155,lip);
    wall(right+.013,outer-.009,13.017,.149,bump+.221,face);
  }
  // Three outside rails. The uppermost has sky over it except for
  // the shade frames that can be seen above the two centre staircases.
  const u0=west?1.418:.04;
  if(west)wall(left,e.length+.019,2.856,9.766,u0,face);
  for(let f=1;f<=3;f++){
    const y=f*3.1,h=depth-.014;
    light(left+.185,right-.181,y+.128,y+2.454,u0+.077,40+f);
    const mid=(left+right)/2;
    rail(mid-.037,mid+.037,y+.13,y+2.459,u0+.119,[.036,.04,.035]);
    wall(left,right,y-.236,.287,depth,face);
    block(left,right,y,.683,h-.162,h+.031,face);
    block(left-.024,right+.024,y+.65,.108,h-.219,h+.091,lip);
    panel(screen,left+.089,right-.089,y+.748,y+1.081,h,[.104,.191,.178]);
    block(left-.019,right+.019,y+1.049,.089,h-.058,h+.066,metal,'metal');
    for(const u of [left+.066,right-.066]){
      block(u-.064,u+.064,y,.747,u0,h-.121,face);
      block(u-.024,u+.024,y+.703,.407,h-.031,h+.038,metal,'metal');
      block(u-.036,u+.036,y+1.05,.082,u0,h-.049,metal,'metal');
    }
    if(id===483&&f===1){
      // The west opening behind the rail has a folding iron screen.
      for(let j=0;j<=22;j++){
        const u=left+.073+(right-left-.146)*j/22;
        rail(u-.018,u+.018,y+.036,y+2.846,h-.266,[.122,.117,.105]);
      }
      for(const v of [.548,1.454,2.492])rail(left,right,y+v,y+v+.038,h-.24,grey);
    }
  }
  for(const [owner,f,sequence] of laundry)if(id===owner)
    washing(W,bay,frame,3.1*f+2.618,left+.157,right-.128,depth-.376,sequence,.246);
  if(id===485)linen(W,frame);
  if(!west)terrace(W,bay,frame,depth);
}

// The red, white and blue striped cover is tied behind the low screen
// east of the middle entrance. Its lower folds stop beyond the turn
// towards the door. The broad dark top rail belongs to the shelter.
export function southCover({box,buf,ground}){
  const y=ground(.65,78.64);
  const p=(x,z)=>[x,y+3.114+(79-z)*.038,z];
  const roof=buf('courtScreen',0,78.63);
  roof.quad(p(-3.434,78.879),p(4.82,78.879),p(4.82,75.512),p(-3.434,75.512),
    [0,.9993,.038],[[0,0],[1,0],[1,1],[0,1]],[.211,.256,.244]);
  for(const x of [-3.434,-1.863,1.503,4.82]){
    box('metal',x,y+1.29,78.823,.088,1.817,.083,'#393637');
    box('metal',x,y+3.026,77.173,.071,.079,3.367,'#393637',0,.038);
  }
  box('metal',.693,y+2.954,78.889,8.323,.178,.122,'#3c3b3b');
  const colours=[[.059,.074,.157],[.267,.218,.221],[.508,.496,.462],
    [.143,.181,.235],[.069,.087,.135],[.292,.131,.119]];
  const C=buf('plain',0,78.067);
  function fold(i,j){
    const u=i/20,t=j/18,wave=Math.cos(u*22);
    const z=78.267+.171*wave+.089*Math.sin(u*37+t*1.73);
    const h=.728+t*(1.317+.436*Math.cos((u-.136)*7.8))+.041*wave;
    return [-3.374+u*4.432-.096*t,y+h,z];
  }
  for(let i=0;i<20;i++)for(let j=0;j<18;j++){
    const a=fold(i,j),b=fold(i+1,j),dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz);
    C.quad(a,b,fold(i+1,j+1),fold(i,j+1),[-dz/L,0,dx/L],
      [[0,0],[1,0],[1,1],[0,1]],colours[j%6]);
  }
}
