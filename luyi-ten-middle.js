// Three pairs with open galleries per side. See docs/luyi-ten-middle.md.
import {tenthFrame} from './luyi-ten-frame.js';

const face='#e8e7de',lip='#c7c1b2',edge='#aea89a',iron='#403938';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const clothTones=[[.076,.084,.103],[.842,.779,.658],[.228,.329,.373],
  [.427,.083,.093],[.718,.538,.143],[.259,.236,.29]];

export function washing({box,buf},bay,{k,n,point,yaw},h,l,r,d,sequence,drop=.196){
  const b=buf('cloth',bay.e.x,bay.e.z);
  box('metal',...point((l+r)/2,h,d),r-l,.032,.037,'#806f61',yaw);
  for(const u of [l+.074,r-.074])
    box('metal',...point(u,h,d),.03,drop,.033,'#786d5d',yaw);
  const w=(r-l)/sequence.length;
  for(const [i,s] of [...sequence].entries()){
    const t=i%4/4,y=h-.54-.078*(i%5),u=l+w*(i+.5),w0=k*w*.48;
    b.quad(point(u-w0,y,d),point(u+w0,y+.026,d),point(u+w0,h,d),point(u-w0,h,d),n,
      [[t+.004,0],[t+.246,0],[t+.246,1],[t+.004,1]],clothTones[Number(s)]);
  }
}

function ceiling(W,bay,{point,k}){
  // Shallow circular fitting below the first projecting slab.
  const {e}=bay,m=W.buf('metal',e.x,e.z),Q=W.buf('white',e.x,e.z);
  const p=(j,r)=>point(4.92+k*r*Math.cos(j*Math.PI/4),2.892,.768+r*Math.sin(j*Math.PI/4));
  for(let i=0;i<8;i++){
    m.quad(p(i,.126),p(i,.169),p(i+1,.169),p(i+1,.126),[0,-1,0],uv,[.186,.149,.117]);
    if(i%2===0)Q.quad(p(i,0),p(i,.126),p(i+1,.126),p(i+2,.126),[0,-1,0],uv,[.759,.718,.639]);
  }
}

export function galleryRooms(W,bay){
  const {x,side,gallery:L,e}=bay,{buf,box,fits}=W;
  const frame=tenthFrame(W,bay),{point,yaw,wall,panel,pane,light,rail}=frame;
  const screen=buf('courtScreen',e.x,e.z);
  const block=(u,h,d,w,H,D,c,m='plain')=>box(m,...point(u,h,d),w,H,D,c,yaw);
  const grille=(l,r,y,H)=>{
    for(let i=1;i<16;i++){
      const u=l+(r-l)*i/16;
      rail(u-.014,u+.014,y,y+H,.145,[.035,.036,.032]);
    }
  };
  // The inner door occupies the middle third. On the north side of the
  // first pair a red square hangs on each of the two patio sliders.
  pane(1.264,2.904,.293,2.34,.036,0,true);
  if(!bay.corner)pane(6.982,L-.212,.154,2.41,.034,0);
  else if(bay.outerDoor)pane(3.442,6.375,.131,2.385,.045,0);
  if(x===21.5||x===-.7||x===-1.4)grille(6.982,L-.212,.154,2.251);
  if(x===-23.6){
    const R=buf('metal',e.x,e.z),u=5.482,red=[.346,.024,.015];
    const p=(a,h)=>point(u+frame.k*a,h,.189);
    R.quad(p(-.174,1.622),p(0,1.448),p(.174,1.622),p(0,1.796),frame.n,uv,red);
  }
  ceiling(W,bay,frame);
  if(!bay.corner)wall(6.781,L-.019,2.893,9.927,.537,face);
  for(let j=1;j<=3;j++){
    const y=3.1*j;
    // The narrow service light and condenser shelf rise with each
    // individual home on the slope, clear of the taller side casement.
    light(1.177,2.034,y+.627,y+1.675,.04,8+3*j);
    light(2.246,2.866,y+.625,y+2.517,.04,9+3*j);
    rail(2.241,2.87,y+1.59,y+1.65,.084,[.041,.039,.035]);
    wall(1.087,2.127,y+1.763,.106,.669,lip);
    const [X,Y,Z]=point(1.599,y+2.195,.056);
    fits.push([3,X,Y,Z,yaw,1,1,[.784,.78,.742]]);
    if(!bay.corner){
      wall(6.798,L-.016,y-.134,.114,.607,lip);
      wall(6.755,L-.009,y+.449,.106,.645,lip);
      pane(6.993,L-.216,y+.614,y+2.644,.552,j);
    }

    // A dark-framed door sits back behind the balcony. A short clear
    // light above the tiled parapet carries the dark, square handrail.
    light(3.569,6.268,y+.136,y+2.352,.026,10+3*j);
    rail(4.878,4.939,y+.141,y+2.356,.071,[.038,.037,.034]);
    wall(3.036,6.757,y-.201,.232,1.325,face);
    block(4.896,y,1.209,3.673,.69,.18,face);
    block(4.896,y+.656,1.209,3.736,.094,.26,lip);
    panel(screen,3.134,6.658,y+.75,y+1.073,1.216,[.167,.266,.222]);
    block(4.896,y+1.057,1.216,3.755,.084,.112,iron,'metal');
    for(const u of [3.116,6.676]){
      block(u,y,.642,.113,.734,1.128,face);
      block(u,y+.724,1.216,.049,.348,.061,iron,'metal');
      block(u,y+1.058,.652,.061,.078,1.126,iron,'metal');
    }
    if(j===2&&x===-.7&&side>0){
      // The quilt at the second pair faces the road on the east half.
      // Five padded bands fold over the dark top rail.
      block(4.775,y+1.052,1.259,1.919,.109,.267,'#bc7c86');
      for(let i=0;i<5;i++)
        block(4.775,y+.869-i*.192,1.373,1.913,.19,.094,i%2?'#ca8d9a':'#cf949f');
    }
    if(j===1&&x===21.5&&side>0)
      screenBars(rail,y);
  }
  // The roof slab shelters the top rail and the outer room has two
  // thin square mouldings below the original shared roof deck.
  wall(2.951,6.798,12.176,.242,1.338,face);
  block(4.874,12.398,1.234,3.785,.509,.164,face);
  block(4.874,12.899,1.228,3.82,.101,.244,lip);
  if(bay.corner)return frame;
  wall(6.762,L-.012,12.726,.126,.683,edge);
  wall(6.721,L-.009,12.993,.156,.747,face);
  if(x===-22.9)washing(W,bay,frame,5.814,3.421,6.374,.962,side>0?'413101':'011204');
  if(x===-.7&&side<0)washing(W,bay,frame,5.814,3.407,6.526,.987,'1013401');
  if(x===21.5)washing(W,bay,frame,8.914,3.483,6.493,.991,side>0?'1002121':'01052');
}

// The southern east wing has a close folding screen set just inside
// its first balcony. Leave the open space over the rail on the others.
function screenBars(rail,y){
  for(let i=0;i<=14;i++){
    const u=3.289+i*.228;
    rail(u-.019,u+.019,y+.037,y+2.864,.989,[.077,.063,.046]);
  }
}

// Two light metal-and-glass covers on the south. Wall braces leave
// the route behind each arch clear for the turn towards both doors.
export function galleryCanopy(W,g){
  if(g.x===20.8){
    // The two north-side rails both fit beneath the cover. The earlier
    // outer run extended a metre beyond the garden's eastern return.
    const {x,y,z}=g,front=z+.015;
    const roof=W.ground(x+(1.092*g.scale+.13+g.right-x-.192)/2,front)+2.89;
    const frame={k:1,n:[0,0,1],yaw:0,point:(u,h,d)=>[x+u,y+h,z+d]};
    for(const [l,r,d,line] of [[4.119,7.201,.326,'012301'],[7.443,10.533,.637,'110325']])
      washing(W,{e:g},frame,roof-y+.035*(d+.015)-.292,l,r,-d,line,.295);
    return;
  }
  if(g.x!==-22.9&&g.x!==21.5)return;
  const {x,z,base,e}=g,{buf,box}=W;
  const l=x-9.767,r=x-1.582,w=r-l,d=e.z-z-.236,Y=base+2.556;
  const glass=buf('courtScreen',x,z),c='#aab0b0',step=w/9;
  for(let i=0;i<=9;i++){
    const u=l+i*step;
    box('metal',u,Y-.045,z+d*.5,.061,.086,d-.123,c,0,-.037);
    // Carry the cantilevers back to the actual wall. Its end is 5 cm
    // out of square with the other end at the sixth gate.
    box('metal',u,Y+.037*d-.152,e.z-.143,.092,.116,.534,c);
    if(i===9)continue;
    const at=(s,v)=>[u+s,Y+v*.037,z+v];
    glass.quad(at(0,.083),at(0,d),at(step,d),at(step,.083),
      [0,.999316,-.036975],uv,[.495,.569,.594]);
  }
  for(const v of [.081,d*.5,d])
    box('metal',(l+r)*.5,Y-.128+v*.037,z+v,w+.092,.113,.061,c);
  // The covered patio has a short row of black, white and yellow
  // clothes just inside the outer glass, west of the eastern arch.
  if(x===21.5){
    const frame=tenthFrame(W,{x,side:-1,e,base});
    washing(W,{e},frame,2.378,6.139,9.537,e.z-z-.46,'00211104');
  }
}
