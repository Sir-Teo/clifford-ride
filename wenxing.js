// 文星酒店, way 989295873. Seven horizontal window bands above the
// entrance storey, seen from 市广路 and the service yard. See docs/wenxing.md.
import {wenxingCourt} from './wenxing-court.js';

const ring=[8981,-10302,8955,-10132,9435,-10059,9461,-10229];
const name='文星酒店',storey=3.13,first=4.39,cap=first+7*storey,roof=cap+2.37;
export function wenxingSource(b){
  return b?.[3]===name&&b[0]===6&&b[1]===4&&b[4]?.length===8&&ring.every((v,i)=>b[4][i]===v);
}
export function wenxingShell(t,D){
  return t?.name===name&&t.st===6&&wenxingSource(D?.buildings?.[36])&&t.p?.length===4&&
    ring.every((v,i)=>t.p[i>>1]?.[i%2]===v/10);
}
export function wenxingRoof(p,ground){
  const lo=ground(...p[3])+.56;
  return {p,name,st:6,floors:8,lo,top:lo+roof};
}

const plaster='#b76b5a',deep='#8e4b41',grey='#787373',shell='#dbd7cb',smoke='#353638';
const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
function elevation(W,t,index){
  const [x,z]=t.p[index],[X,Z]=t.p[(index+1)%4];
  const w=Math.hypot(X-x,Z-z),a=(X-x)/w,b=(Z-z)/w,turn=Math.atan2(-b,a);
  const pt=(u,y,v)=>[x+a*u-b*v,t.lo+y,z+b*u+a*v],N=[-b,0,a];
  const slab=(u,y,v,l,h,d,c,m='plain')=>W.box(m,...pt(u,y,v),l,h,d,c,turn);
  function face(u,y,v,l,h,c,key='plain',seed,tex){
    const q=u-l/2,Q=u+l/2;
    W.buf(key,x,z).quad(pt(q,y,v),pt(Q,y,v),pt(Q,y+h,v),pt(q,y+h,v),
      N,tex||uv(l/3,h/3),W.lin(c),seed);
  }
  function glass(u,y,v,l,h,id){
    const shades=['#64747f','#61686c','#69686b','#788185','#59676c','#76777b'];
    face(u,y,v,l,h,smoke);
    if(W.mats?.compactHome){
      // Crop only the glass from the upper rows. Preserve per-room
      // occupancy and blinds without drawing a second window frame.
      const v0=.75-(128*(id%2)+91)*.75/512,v1=v0+60*.75/512;
      const tex=[[.051,v0],[.199,v0],[.199,v1],[.051,v1]];
      face(u,y+.055,v+.02,l-.1,h-.11,'#b5acad','compactHome',id*107,tex);
    }else face(u,y+.055,v+.02,l-.1,h-.11,shades[id%shades.length],'dquPane',id,uv(.25,.25));
    for(const side of [-1,1]){
      const mid=u+side*(l*.5-.36);
      face(mid,y,v+.07,.071,h,smoke);
      face(mid+side*.154,y+.73*h,v+.073,.31,.068,smoke);
      if(side===1&&id%9===3){
        const [x,Y,z]=pt(mid+.17,y+.04,v+.124);
        W.box('metal',x,Y,z,.33,.68*h,.037,grey,turn,-.16);
      }
    }
  }
  return {w,pt,turn,slab,face,glass};
}

// The continuous shades project ahead of the long bands. The service side
// has a blank core near each end. A change of depth splits the south front.
function longSide(W,t,i){
  const rear=i===3,{w,slab,face,glass}=elevation(W,t,i);
  const n=rear?10:12,dx=(w-(rear?8.24:0))/n;
  const u0=(w-dx*n)/2;
  const v=k=>rear?.105:k<6?.15:.78;
  for(let j=0;j<n;j++){
    const u=u0+(j+.5)*dx,d=v(j);
    if(!rear&&j===6)slab(u-dx/2,first,.44,.14,roof-first,.77,deep);
    face(u,first,d,dx,cap-first,plaster);
    for(let k=0;k<7;k++){
      const y=first+k*storey;
      face(u,y+.69,d+.033,dx,1.78,grey);
      glass(u,y+.69,d+.062,dx-1.05,1.78,71+37*i+13*k+5*j);
      face(u,y+2.47,d+.035,dx,.17,deep);
    }
  }
  for(const [u,l,d] of rear?[[w/2,w-8.24,v(0)]]:[[w/4,w/2,v(0)],[w*.75,w/2,v(6)]]){
    slab(u,first,d/2-.031,l-.01,cap-first,d+.02,deep);
    for(let k=0;k<7;k++)
      slab(u,first+k*storey+2.49,(d+.64)/2,l,.125,d+.64,'#d5bda3');
    slab(u,cap-.48,(d+.76)/2,l,.98,d+.76,plaster);
    slab(u,cap+.5,(d+.65)/2,l,roof-cap-.5,d+.65,shell);
    slab(u,first-.47,(d+.27)/2,l,.48,d+.27,deep);
  }
  // Slim pale drain lines, branches over the small bracket pairs.
  for(let j=1;j<n;j+=2){
    const u=u0+j*dx,d=v(j)+.17;
    slab(u,first-.34,d,.048,cap-first,.049,'#d0c8b8','metal');
    for(let k=0;k<7;k++){
      const y=first+k*storey;
      face(u,y+.021,d+.02,1.15,.04,shell,'metal');
      for(const s of [-.57,.57]){
        face(u+s,y+.02,d+.028,.035,.69,shell,'metal');
        slab(u+s,y+.36,d+.121,.042,.065,.29,'#6c5f58','metal');
      }
    }
  }
  if(rear){
    for(const u of [u0/2,w-u0/2])slab(u,0,.077,u0,cap,.19,deep);
    for(const [u,l] of [[6.41,2.81],[10.39,1.1]]){
      face(u,.15,.144,l,2.86,smoke);
      slab(u,3.09,.47,l+.65,.149,.99,'#ab9b91');
    }
    face(10.39,.15,.166,.96,2.54,'#aeaca0');
  }else{
    slab(w/2,3.7,1.01,w+.22,.41,2.11,'#81796e');
    for(let j=0;j<9;j++){
      const u=(j+.5)*w/9;
      glass(u,.21,.091,w/9-.49,3.52,71+j);
      slab(u-w/18,-.04,.92,.3,3.76,.32,'#968675');
    }
  }
}

function emblem(g,w,h){
  g.fillStyle='#274481';g.beginPath();g.ellipse(.5*w,.104*h,w*.29,h*.064,-.1,0,7);g.fill();
  g.fillStyle='#ede9df';g.beginPath();g.ellipse(.544*w,.081*h,w*.245,h*.045,-.1,0,7);g.fill();
  g.fillStyle='#ad362e';g.beginPath();
  for(let j=0;j<10;j++){
    const theta=j*Math.PI/5-Math.PI/2,r=(j%2?.073:.154)*w;
    g.lineTo(.527*w+r*Math.cos(theta),.088*h+r*Math.sin(theta));
  }
  g.fill();
}

function ends(W,t){
  const {w,slab,glass,face,pt,turn}=elevation(W,t,2),m=w/2;
  for(let k=0;k<7;k++){
    const y=first+k*storey;
    face(13.45,y+.5,.041,6.89,2.01,grey);
    glass(13.08,y+.62,.077,1.12,1.77,21+k);
    for(const b of [y+.45,y+2.51])face(13.45,b,.055,6.89,.08,shell);
    glass(2.32,y+.66,.09,4.43,1.81,140+k);
    slab(2.33,y+2.5,.37,4.68,.127,.86,shell);
  }
  slab(7.48,first,.44,5.87,roof-first,.97,'#efece3');
  slab(7.48,first,.92,5.72,roof-first-.12,.09,'#a2a49f');
  for(let k=0;k<28;k++)face(4.729+k*.204,first,.984,.146,roof-first-.13,shell);
  W.sign(['',...name],...pt(7.48,roof-8.89,1.024),turn,4.71,17.26,
    {pixelsPerMetre:28,fg:'#ae2825',fill:.82,draw:emblem,glow:.33});
  // Pale entrance frame and a low stair rising from the sloping forecourt.
  slab(m,3.64,1.49,w+.15,.87,3.11,shell);
  slab(m,4.17,3.068,w+.15,.094,.13,'#a89d89');
  for(const u of [.27,w-.27]){
    slab(u,.007,2.84,.55,3.7,.62,shell);
  }
  for(const u of [m-1.25,m+1.25]){
    slab(u,.007,2.79,.37,3.7,.37,'#93654e');
  }
  for(let i=0;i<3;i++)slab(m,-2.53,1.87-i*.175,w+.06,2.23+.16*i,3.74-i*.35,'#484544');
  for(let j=0;j<4;j++){
    const u=1.98+4.4*j;
    face(u,.023,.051,3.91,2.79,'#392d26');
    glass(u,.026,.11,3.47,2.73,32+j);
    face(u,0,.218,.081,2.73,'#433b32');
    face(u,2.22,.218,3.49,.067,'#514a42');
  }
  for(let j=0;j<12;j++)face(.91+1.39*j,2.79,.22,1.31,.87,'#908676');

  const west=elevation(W,t,0);
  for(let k=0;k<7;k++)west.glass(4.58,first+.69+k*storey,.096,4.66,1.78,97+k);
  west.slab(m,cap-.54,.27,w,.94,.61,plaster);
  west.slab(m,cap+.4,.243,w,roof-cap-.4,.52,shell);
  W.sign('文 星 酒 店',...west.pt(m,cap+1.38,.54),west.turn,12.46,1.88,
    {fg:'#93291d',pixelsPerMetre:35,fill:.91,glow:.27});
}

export function wenxingHotel(W){
  const t=W.tops.find(t=>wenxingShell(t,W.D));
  if(!t)return {plants:[]};
  const f=elevation(W,t,1),[x,z]=t.p[3];
  const depth=Math.hypot(x-t.p[2][0],z-t.p[2][1]);
  f.slab(f.w/2,-2.4,-depth/2,f.w,roof+2.4,depth,deep);
  f.slab(f.w/2,roof-.116,-depth/2,f.w+.14,.14,depth+.14,'#ae9e8c');
  longSide(W,t,1);
  longSide(W,t,3);
  ends(W,t);
  return wenxingCourt(W,t.lo);
}
