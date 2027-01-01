// Upper Elementary Library. Gallery photograph and inferred areas are
// described in docs/school-stacks.md. Dimensions are in local metres.
import {sockets,switches,exitSign} from './school-room-fittings.js';
import {roomShell,ink,steel,pearl,pi,paint} from './school-fittings.js';

export const stackViews=[
  [-.224,1.194,9.52,8.2,-3.1,38.75],
  [-4.58,1.5,9.64,38,-8,62],
  [4.59,1.45,5.731,268,-6,67],
  [-.33,1.45,.91,163,-5,69],
  [1.53,1.17,8.142,22,1,61],
  [-4.84,1.27,3.114,110,-4,70]
];
const silver='#b5b8b4',oat='#e7ab4b',oak='#c08439',black='#29282d';
const sides=[-1,1],units=[[0,0],[1,0],[1,1],[0,1]];
const rows=[2.47,4.72,6.99];
const colors=['#194880','#237fa8','#6e95b6','#c4afa4','#89393f','#768997','#a49656','#b79453',
  '#364256','#e5e3d4','#477897','#8e4c60','#304a60','#e4dacf','#718c7d','#b23728'];

// Individual books share a small atlas. The rows have different mixtures
// of slim paperbacks, sturdy bindings, white catalogue labels and gaps.
function artwork({art,compact},r){
  art('bindings',768,256,g=>{
    colors.forEach((col,i)=>{
      const x=i*48;
      g.fillStyle=col;g.fillRect(x,0,48,256);
      const shine=g.createLinearGradient(x,0,x+48,0);
      for(const [u,v] of [[0,'#0a0f1a88'],[.14,'#ffffff3a'],[.27,'#ffffff10'],[.83,'#0709102b'],[1,'#06091280']])
        shine.addColorStop(u,v);
      g.fillStyle=shine;g.fillRect(x,0,48,256);
      if(i%3===1){
        g.fillStyle='#e8bc6f';g.fillRect(x,21,48,3);g.fillRect(x,27,48,2);
      }
      g.fillStyle=i===13||i===9?'#3a4451':'#fff1d5';
      for(let j=0;j<10;j++)g.fillRect(x+11+r()*7,42+j*6,8+r()*17,2+r()*2);
      g.fillRect(x+8,132,32,4);
      if(i%4!==2){
        g.fillStyle=pearl;g.fillRect(x,203,48,39);
        g.fillStyle=ink;
        for(let j=0;j<6;j++)g.fillRect(x+4+j*7,211,2+r()*3,13+r()*7);
      }
    });
  });
  const size=compact?256:512;
  art('inventory',size,size,g=>{
    g.scale(size/512,size/512);
    g.fillStyle='#f8f7f2';g.fillRect(0,0,512,512);
    for(let j=0;j<4;j++)for(let i=0;i<2;i++){
      const x=256*i+13,y=128*j+14;
      g.fillStyle='#bcbcbc';g.fillRect(x,y,218,4);
      for(let k=0;k<11;k++){
        g.fillStyle=k%5?'#838788':'#697786';
        g.fillRect(x,y+10+k*8,22,2.5);
        g.fillRect(x+34,y+10+k*8,81+r()*88,2.6);
        g.fillRect(x+206,y+10+k*8,11,2.4);
      }
    }
    // Keep one quarter for the open picture book and the ruled reading log.
    g.fillStyle='#fffbed';g.fillRect(0,384,512,128);
    g.fillStyle='#66bfcb';g.fillRect(0,384,117,128);
    g.fillStyle='#d75385';g.fillRect(117,384,117,128);
    for(let i=0;i<2;i++){
      const x=117*i;
      const dot=(u,v,a,c)=>{g.fillStyle=c;g.beginPath();g.arc(x+u,384+v,a,0,2*pi);g.fill()};
      dot(52,50,32,i?'#ffda65':'#f9f2cd');
      dot(64,43,7,pearl);dot(66,44,4,ink);
      dot(79,53,6,paint[6]);
      for(let j=0;j<3;j++){
        g.fillStyle=pearl;g.fillRect(x+20,477+6*j,74-6*j,3);
      }
    }
    g.fillStyle='#578585';g.fillRect(268,396,66,6);
    for(let i=0;i<10;i++)g.fillRect(267,409+i*10,233,1);
    for(const x of [268,312,458,499])g.fillRect(x,409,1,91);
    for(let i=0;i<6;i++){
      g.fillStyle=ink;g.fillRect(318,413+10*i,52+13*(i%4),2);
      g.fillStyle=paint[0];g.fillRect(466,413+10*i,14,2);
    }
  });
  art('catalogue',512,48,g=>{
    g.fillStyle='#f6f5ed';g.fillRect(0,0,512,48);
    g.fillStyle=ink;g.font='bold 23px sans-serif';g.textBaseline='middle';
    g.fillText('000 – 099',8,25);g.fillText('100 – 199',144,25);
    g.fillText('200 – 299',273,25);g.fillText('300 – 399',398,25);
  });
  // Angled scrapbook-style sheets on the wall. No photographs, personal
  // information, book titles or copied school notices appear on them.
  art('collage',768,384,g=>{
    for(let i=0;i<3;i++){
      const x=256*i;
      g.fillStyle='#faf8f5';g.fillRect(x,0,256,384);
      g.fillStyle=ink;g.fillRect(x+37,19,103,8);
      for(let j=0;j<7;j++){
        g.save();
        const a=j%2?61:184,b=j*42+55;
        g.translate(x+a,b);g.rotate(r()*.35-.175);
        g.fillStyle=colors[(i*4+j)%16];g.fillRect(-43,-27,86,54);
        g.fillStyle='#d4d2bf';g.fillRect(-30,-19,20,30);
        g.fillStyle=paint[(i+j)%8];g.fillRect(-10,-11,40,27);
        g.fillStyle=pearl;g.beginPath();g.arc(22,-13,7,0,2*pi);g.fill();
        g.restore();
        g.fillStyle='#787579';
        for(let k=0;k<4;k++)g.fillRect(x+(j%2?133:18),b-17+9*k,48+r()*47,3);
      }
    }
  });
}

function shelves(W,block,shadow,r){
  const {buf,panel,lin}=W;
  const spines=buf('bindings'),paper=buf('plain');
  const edgeColors=colors.map(lin),pages=lin('#9e998c'),paperTint=lin('#f6f6f3');
  const cell=.942,n=4,depth=.632,pitch=.346,height=1.837;
  const width=cell*n+.036;
  const sticker=(x,y,z,w,h,yaw,i)=>{
    const uv=units.map(([u,v])=>[(u*.974+.013+i%4)/4,h<.04?.21+.58*v:v]);
    panel('catalogue',x,y,z,w,h,yaw,pearl,uv);
  };
  function book(anchor,y,z,s,w,h,d,tilt,k,left,right){
    const p=(u,v,l)=>[anchor+u+tilt*v,y+v*h,z+s*l];
    const a=p(0,0,0),b=p(w,0,0),c=p(w,1,0),e=p(0,1,0);
    const A=p(0,0,-d),B=p(w,0,-d),C=p(w,1,-d),E=p(0,1,-d);
    const coords=units.map(([u,v])=>[(k+.012+u*.976)/16,v]);
    const shade=[.76,.78,.84,.83];
    spines.quad(a,b,c,e,[0,0,s],coords,paperTint,undefined,shade);
    const l=1/Math.hypot(h,tilt);
    if(left)paper.quad(a,e,E,A,[-h*l,tilt*l,0],units,edgeColors[k],undefined,[1,1,.77,.64]);
    if(right)paper.quad(b,c,C,B,[h*l,-tilt*l,0],units,edgeColors[k],undefined,[1,1,.77,.64]);
    paper.quad(c,e,E,C,[0,1,0],units,pages,undefined,[1,1,.61,.61]);
  }
  for(const [row,z] of rows.entries()){
    const left=.218-(2-row)*.258,mid=left+width/2;
    shadow(mid,z,width+.06,depth+.081);
    block(mid,0,z,width-.04,.091,depth-.063,'#878e8d');
    block(mid,.091,z,width-.04,height-.11,.022,'#868b8c');
    for(let i=0;i<=n;i++)block(left+.018+i*cell,0,z,.036,height,depth,silver);
    for(let j=0;j<=5;j++)block(mid,.087+j*pitch,z,width-.04,.025,depth-.016,silver);
    if(row===2)for(const [i,col] of [[.41,colors[1]],[1.24,paint[6]]]){
      block(left+i,height,z,.024,.091,.225,col);
      block(left+i+.057,height+.046,z,.1,.034,.008,col);
    }
    for(const s of sides){
      const end=mid+s*(width/2+.006);
      // Two rows of paired sheets and small clipped range labels on the cap.
      for(const d of sides){
        const Z=z+d*.146;
        const list=units.map(([u,v])=>[.49*u+(d>0?.505:.005),.26+v*.74]);
        for(const y of [1.048,1.391])panel('inventory',end,y,Z,.238,.331,s*pi/2,pearl,list);
        sticker(end,1.736,Z,.222,.052,s*pi/2,row+(d>0?1:0));
      }
      for(let j=0;j<5;j++){
        const y=.0995+j*pitch;
        for(let i=0;i<n;i++){
          const x=left+.042+i*cell;
          for(const t of [-.287,0,.287])sticker(x+.438+t,y-.022,z+s*(depth/2-.005),
            .105,.019,s<0?pi:0,i);
          const readers=row===0&&s===1&&i===0;
          if(readers&&j<2)continue;
          // The prominent shelf has an open space and books laid flat.
          const short=row===2&&s===1&&i===0&&j===3;
          if(short){
            block(x+.389,y,z+.16,.012,.252,.219,colors[0]);
            for(let b=0;b<3;b++){
              const X=x+.687+.017*Math.cos(b*4),Y=y+b*.031;
              block(X,Y,z+.166,.206,.031,.253,colors[b*4+1]);
              block(X,Y+.004,z+.172,.198,.023,.251,pearl);
            }
          }
          // Tilt the final group into its own reserved gap. Vary the
          // group size and upright book widths without crossing dividers.
          const tilt=short||readers?0:r()<.71?.041+.072*r():0;
          const span=short?.378:cell-.057-tilt;
          let u=0;
          const split=.36+r()*.24;
          // Sets of matching readers touch. Keep their separate spines
          // and top edges, drawing just the two exposed sides of a set.
          const series=readers||(row+i+j+(s>0?1:0))%2===0;
          while(u<span-.013){
            if(u<span-.093&&r()<.04)u+=.023;
            const w=span-u<.052?span-u-.002:.015+r()*.026;
            if(w<.012)break;
            const count=series?Math.min(5,Math.floor((span-u)/w)):1;
            const h=readers?(j===4?.301:.224):.212+.102*r(),d=.179+.076*r();
            const front=z+s*(.269+r()*.028),lean=u>split?tilt*h/.314:0;
            for(let b=0;b<count;b++){
              const k=readers?(j===4?[8,9,12,13]:[1,4,7,10])[Math.floor(u*4)]:Math.floor(r()*16);
              book(x+u,y,front,s,w,h,d,lean,k,b===0,b===count-1);
              u+=w;
            }
            u+=.002;
          }
        }
      }
    }
  }
}

function readingArea(W,block,shadow){
  const {box,V,beam,buf,lin}=W;
  const lacquer='#874e34',frame='#b5b6b3';
  function chair(x,z,yaw,arms){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const p=(u,y,v)=>V(x+c*u+s*v,y,z-s*u+c*v);
    const line=(a,b,w,col,m='metal')=>beam(m,p(...a),p(...b),w,w,col,a[1]<.37);
    shadow(x,z,.461,.46,.26);
    for(const t of sides){
      for(const d of sides){
        line([t*.209,.023,d*.214],[t*.188,.422,d*.177],.021,frame);
        const foot=p(t*.209,0,d*.214);
        block(foot.x,0,foot.z,.028,.036,.028,ink);
      }
      line([t*.194,.401,.193],[t*.194,.619,.257],.026,frame);
      line([t*.187,.369,.177],[t*.187,.369,-.177],.016,frame);
      if(arms){
        line([t*.238,.422,-.113],[t*.188,.417,-.113],.022,frame);
        line([t*.245,.601,.214],[t*.187,.594,.239],.025,frame);
        line([t*.241,.421,-.113],[t*.245,.609,-.113],.017,frame);
        line([t*.245,.611,-.133],[t*.245,.635,.064],.043,lacquer,'plain');
        line([t*.245,.635,.064],[t*.245,.604,.219],.043,lacquer,'plain');
      }
    }
    box('plain',x,.392,z,.452,.06,.433,black,yaw);
    // Pressed back arches across the seat. Round the upper corners while
    // keeping both faces opaque for views from either side of the table.
    const surface=(t,y,v)=>p(.225*t,y,v-.058*t*t).toArray();
    const seat=buf('plain'),col=lin(black);
    for(let i=0;i<8;i++){
      const a=i/4-1,b=a+.25;
      const rim=(t,e)=>surface(t,.898-.043*t**8,.314+e);
      for(const d of sides){
        const e=.017*d,n=V(s+.42*a*c,-.21,c-.42*a*s).normalize().multiplyScalar(d);
        seat.quad(surface(a,.437,.209+e),surface(b,.437,.209+e),rim(b,e),rim(a,e),
          n.toArray(),units,col,undefined,[.57,.57,1,1]);
      }
      seat.quad(rim(a,-.017),rim(b,-.017),rim(b,.017),rim(a,.017),[0,1,0],units,col);
    }
    for(const t of sides){
      seat.quad(surface(t,.437,.192),surface(t,.437,.226),surface(t,.855,.331),surface(t,.855,.297),
        [c*t,0,-s*t],units,col);
    }
  }
  function spread(x,z,s){
    const sheet=(x,z,w,d,u,l,h)=>{
      const uv=units.map(([a,b])=>[u+l*(s>0?a:1-a),.006+.238*(s>0?b:1-b)]);
      W.plane('inventory',x,h,z,w,d,pearl,uv);
    };
    const Z=z+s*.303;
    block(x,.764,Z,.425,.017,.253,pearl);
    sheet(x,Z,.421,.249,.003,.452,.782);
    block(x,.781,Z,.005,.002,.25,ink);
    sheet(x+.349*s,Z,.209,.297,.501,.495,.766);
    box('plain',x+.39*s,.766,Z,.009,.009,.138,paint[s>0?0:3],-.37);
  }
  for(const [i,z] of [2.045,5.42,7.96].entries()){
    const x=-2.836;
    shadow(x,z,2.24,1.19,.19);
    block(x,.696,z,2.21,.052,1.081,oak);
    block(x,.743,z,2.224,.021,1.093,oat);
    if(!i)for(const side of sides)spread(x-.548,z,side);
    if(i===1)spread(x+.505,z,1);
    for(const s of sides){
      block(x+s*.956,.031,z,.063,.666,.96,oak);
      block(x+s*.956,.012,z,.104,.054,.981,steel);
      block(x,.508,z+s*.355,1.893,.19,.036,oak);
      for(const d of sides){
        // Tuck the first pair under the tabletop to keep the line from
        // the hallway to the first cross aisle clear.
        const reach=i===0?.73:.856+.098*Math.sin(i+d);
        chair(x+d*.546,z+s*reach,s<0?pi-.118*d:.171*d,d>0);
      }
      chair(x+s*1.446,z,s*pi/2-.141*i,true);
    }
  }
  // Rear counter, a loose sequence of collages, a ceiling AC and grille.
  shadow(-2.82,.391,3.81,.62);
  block(-2.82,.042,.375,3.736,.848,.56,oak);
  block(-2.82,.87,.377,3.82,.061,.69,oat);
  block(-2.82,.909,.377,3.82,.029,.697,pearl);
  for(let i=0;i<5;i++){
    const x=-4.22+.697*i;
    block(x,.12,.669,.676,.67,.035,'#d29b50');
    block(x,.688,.715,.149,.024,.061,steel);
    const z=.033,a=.293*Math.sin(2.42*i),h=1.536+.106*Math.cos(i*1.52);
    box('plain',x,h-.371,z,.502,.742,.018,pearl,0,0,a);
    const p=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),h+v*Math.cos(a)+u*Math.sin(a),z+.016];
    const uv=units.map(([u,v])=>[(u+i%3)/3,v]);
    W.buf('collage').quad(p(-.239,-.357),p(.239,-.357),p(.239,.357),p(-.239,.357),[0,0,1],uv,lin(pearl));
  }
  block(-2.178,2.703,.381,1.729,.39,.711,'#d0cbbf');
  block(-2.178,2.757,.745,1.652,.14,.036,ink);
  for(const s of sides){
    block(-2.178+s*.453,3.058,.42,.018,.287,.018,steel);
    block(-2.178+s*.39,2.751,.775,.015,.151,.033,steel);
  }
  for(let j=0;j<3;j++)block(-2.178,2.759+.05*j,.772,1.662,.013,.035,'#7c7c7a');
  block(-1.48,2.273,.041,.346,.313,.081,pearl);
  for(let k=0;k<9;k++)block(-1.48,2.302+k*.029,.088,.288,.015,.014,steel);
}

export function makeStacks(W){
  // Plates by the door, at inferred heights.
  switches(W,-5.4,4.72,Math.PI/2,4);
  sockets(W,-5.4,4.72,Math.PI/2,2);
  exitSign(W,-5.4,2.62,3.56,Math.PI/2);
  let seed=208;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {block,shadow}=roomShell(W,10.8,10.56,3.34,{doorway:{z:3.56,width:1.76,height:2.46}});
  artwork(W,r);
  shelves(W,block,shadow,r);
  readingArea(W,block,shadow);
}
