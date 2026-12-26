import {shoppingCentre,wallSeed} from './architecture.js';

// The west wall, southwest bevel and south wall have individual elevations.
export const streetElevation=edge=>edge>=2&&edge<=4;

// See docs/wonderland-front.md. Both callers first match the mapped ring
// with isWonderland(). Only the two central shop bays become an entrance.
export const wonderlandOpening=(edge,bay,count)=>
  edge===8 && count===18 && (bay===6 || bay===7);

const masonry=['#9b5141','#d1ad82','#e5b04b','#673c33','#b65f3f','#e5cda0','#443536'];
const rainbow=['#e51e32','#fb6b24','#ffda22','#75bc38','#07a6d7','#7542aa'];

export function wonderlandFront({p,top,lo,floors},{box,sign,buf,ground,patch}){
  const fh=(top-lo-shoppingCentre.parapet)/floors;
  for(let i=0;i<p.length;i++){
    if(streetElevation(i))continue;
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length],length=Math.hypot(u-x,v-z);
    const dx=(u-x)/length,dz=(v-z)/length,angle=Math.atan2(-dz,dx),normal=[-dz,0,dx];
    const point=(s,y,d)=>[x+s*dx-dz*d,y,z+s*dz+dx*d];
    const block=(s,y,d,w,h,depth,c,roll=0)=>box(roll||c==='#f9b719'?'goldScreen':'plain',...point(s,y,d),w,h,depth,c,angle,0,roll);
    const base=s=>ground(x+s*dx,z+s*dz);
    const pane=(s,y,d,w,h,seed,cols)=>{
      const a=s-w/2,b=s+w/2,[X,,Z]=point(s,y,d);
      // One dark reveal around each opening, sharing the trim buffer.
      buf('white',X,Z).quad(
        point(a-.2,y-.2,d-.07),point(b+.2,y-.2,d-.07),
        point(b+.2,y+h+.2,d-.07),point(a-.2,y+h+.2,d-.07),
        normal,[[0,0],[1,0],[1,1],[0,1]],[.061,.037,.032]);
      buf('glass',X,Z).quad(
        point(a,y,d),point(b,y,d),point(b,y+h,d),point(a,y+h,d),normal,
        [[0,0],[cols/4,0],[cols/4,.25],[0,.25]],[.74,.87,.92],seed);
    };
    // Align with the stepped shop sheets in world.js. Leave the hanging
    // signs and existing tenant nameplates below the projecting heads.
    const count=Math.ceil(length/10.5),w=length/count;
    for(let e=0;e<count;e++){
      const s=(e+.5)*w,[X,,Z]=point(s,0,0);
      if(i===8 && count===18 && e>=5 && e<=8)continue;
      if(i===4 && Math.abs(X-353)<w/2+5 || i===6 && Math.abs(Z+832)<w/2+5)continue;
      const grade=Math.min(lo,Math.max(base(e*w),base(s),base((e+1)*w))+.12);
      const y=grade+fh+.46,h=top-y-.15;
      const corner=i===7 || i===6 && e>=21;
      const kind=corner?6:(e*5+i*3+Math.floor(e/3))%masonry.length;
      const depth=.45+kind%3*.19,pair=kind===0||kind===4||kind===5;
      block(s,y,depth/2,w-.06,h,depth,masonry[kind]);
      block(s,y-.02,depth/2+.13,w-.04,.23,depth+.35,'#503d33');
      block(s,y+h-.32,depth/2+.1,w-.04,.36,depth+.25,kind===6?'#33272a':'#e9d5b0');
      const sill=y+.25*h,wh=Math.min(h*.56,5.4),slots=pair?2:1;
      for(let j=0;j<slots;j++){
        const c=s+(j-(slots-1)/2)*w*.45,bw=w*(pair?.336:.71);
        pane(c,sill,depth+.17,bw,wh,wallSeed(925,i,2*e+j),pair?1:2);
      }
      // Relative positions in the district's north-side photograph.
      // Use text only for both tenant signs.
      if(i===8 && e===4){
        block(s,y+1.1,depth+.35,5.55,h-2.2,.54,'#bf211b');
        sign(['汉堡王','BURGER KING'],...point(s,y+h/2,depth+.67),angle,5.1,4.4,
          {fg:'#ffeac5',glow:1.3});
      }
      if(i===8 && (e===3 || e===10)){
        const strip=e===3,span=w*.83,parts=strip?19:1,cloth=buf('white',X,Z);
        const uv=[[0,0],[1,0],[1,1],[0,1]],front=depth+1.45;
        for(let j=0;j<parts;j++){
          const a=s-span/2+span*j/parts,b=a+span/parts;
          const colour=strip && j%2?[.98,.92,.78]:[.59,.012,.015];
          const l=point(a,y+.91,front),r=point(b,y+.91,front);
          cloth.quad(l,r,point(b,y+2.7,depth),point(a,y+2.7,depth),
            [normal[0]*.777,.629,normal[2]*.777],uv,colour);
          cloth.quad(point(a,y+.18,front),point(b,y+.18,front),r,l,normal,uv,colour);
        }
        if(!strip)sign('KFC',...point(s,y+.53,front+.04),angle,3,.78,{fg:'#fff',glow:1.4,fill:.96});
      }
      if(corner){
        for(let k=-4;k<=4;k++)block(s+k*w/10,y+.24,depth+.24,.09,h-.59,.26,'#c79767');
      }
    }
    if(i!==8 || count!==18)continue;
    // The yellow screen spans four bays. The two ends still have shops
    // under it. Above the glazing, two ranks of diagonals stand proud of
    // a dark backing. Trim the lattice at the inside of the gold frame.
    const c=7*w,mw=4*w,baseY=base(c),bottom=baseY+fh+1.5,H=top-bottom-.42;
    const gold='#f9b719',brass='#d58b11',metal='#413a39';
    block(c,bottom,.44,mw,H,1.05,'#83511b');
    const a=mw/2-.68,b=H/2-.65,slope=.53;
    for(const dir of [-1,1]){
      block(c+dir*(mw/2-.43),bottom,.91,.87,H,1.4,gold);
      block(c,bottom+H/2+dir*(H/2-.42)-.42,1.21,mw,.84,1.08,gold);
      for(let offset=-30;offset<=30;offset+=2){
        const left=Math.max(-a,offset-b/slope),right=Math.min(a,offset+b/slope);
        if(right-left<.2)continue;
        const mid=(left+right)/2;
        block(c+mid,bottom+H/2+dir*(mid-offset)*slope-.155,1.26+dir*.11,
          (right-left)*Math.hypot(1,slope),.31,.22,dir>0?'#ffdb43':brass,dir*Math.atan(slope));
      }
      for(let j=0;j<4;j++){
        const y=dir<0?bottom+1.1+j*1.4:bottom+H-3.15-j*.72;
        block(c+dir*(mw/2-3.6+j*1.05),y,1.84,1.03,3.02,.64,dir<0?'#d61b28':rainbow[j+2]);
      }
    }
    const midY=bottom+H*.51;
    block(c,midY-2.27,1.74,15.1,4.54,.57,'#bd6a0e');
    sign(['祈福缤纷世界','CLIFFORD WONDERLAND'],...point(c+2.1,midY,2.07),angle,10.5,4.4,
      {fg:'#fffbed',glow:1.65,day:.8,fill:.91});
    sign('',...point(c-5.75,midY,2.1),angle,4.96,4.96,{glow:1.25,day:.86,draw(g,width,height){
      g.beginPath();g.arc(width/2,height/2,width*.493,0,Math.PI*2);g.clip();
      rainbow.forEach((colour,j)=>{
        g.fillStyle=colour;
        g.fillRect(0,height*j/6,width,height/6+.6);
      });
    }});

    // A shallow canopy, tall glazed transoms and four pairs of doors.
    block(c,bottom-.82,1.36,2*w+.7,.82,2.95,metal);
    block(c,bottom-.6,2.85,2*w+.78,.61,.12,gold);
    for(let j=0;j<4;j++){
      const s=c+(j-1.5)*w/2,y=base(s)+.03;
      // Crop the floor spandrel out of the glass atlas. Each full tile
      // has four lights, half a tile gives two leaves per door pair.
      const [X,,Z]=point(s,0,.13),glass=buf('glass',X,Z),l=s-w/4,r=s+w/4;
      for(let k=0;k<2;k++){
        const low=k?y+3.2:y,high=k?bottom-.75:y+3.16;
        glass.quad(point(l,low,.13),point(r,low,.13),point(r,high,.13),point(l,high,.13),normal,
          [[0,.818],[.125,.818],[.125,.995],[0,.995]],[.73,.86,.9],wallSeed(925,i,40+j*2+k));
      }
      block(s,y+3.1,.16,w/2,.14,.22,metal);
      block(s,y,.16,.088,3.1,.22,metal);
      for(const dir of [-1,1])block(s+dir*.16,y+.85,.3,.05,.95,.09,'#ebc075');
    }
    for(let j=-2;j<=2;j++){
      const s=c+j*w/2,y=base(s)-.14;
      block(s,y,.25,j%2?.24:.66,bottom-y,.58,j%2?metal:gold);
    }
    const [cx,,cz]=point(c,0,0);
    patch(cx-w-.55,cz-14.85,cx+w+.55,cz+.2,28,(g,width,depth)=>{
      g.fillStyle='#d9c8ae';g.fillRect(0,0,width,depth);
      g.lineWidth=.03;g.strokeStyle='#ab9987';
      for(let j=0;j<depth/.6;j++)for(let k=-1;k<width/1.2;k++)
        g.strokeRect(k*1.2+(j%2)*.6,j*.6,1.2,.6);
      g.fillStyle='#846456';
      for(const s of [.34,width-.64])g.fillRect(s,0,.3,depth);
      for(const t of [.43,depth-2.3])g.fillRect(0,t,width,.24);
    },.076);
  }
}

// Keep the four sets of doors and the full paved approach clear. Stop at
// the north carriageway, leaving its row of street lamps in place.
export function blocksWonderlandDoors({x,z,k}){
  return k!==3&&Math.abs(x-490.7)<(k===4?13.2:11.7)&&z> -898&&z< -878;
}
