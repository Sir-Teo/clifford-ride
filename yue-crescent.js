import {courtFace} from './shan-court-windows.js';
// 月明轩. The shared landings interrupt the two glazed upper floors on
// the entrance face. On the other face the same curve runs continuously
// across both apartments. Each face uses its own outward local basis.
import {DoubleSide,MeshStandardMaterial} from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';

const ivory='#efeee6',ash='#ccc9c1',chalk='#faf8ee',alloy='#dadcd5';
const slate='#606968',soffit='#c9c5ba',floor='#beb6a7';
const pane=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
const tinted=[[.057,.147,.137],[.052,.132,.128],[.073,.158,.15],[.062,.147,.15]];
const cotton=['#eeeeea','#e6c5a8','#536277','#538096','#b84b58','#686084','#a2c5d0'];
const fh=2.96;

export function guardMaterial(local){
  // A single material for the lightly smoked panels. The posts, rails
  // and slab edges remain opaque so that the skyline stays sharp.
  local.mats.yueGuard??=new MeshStandardMaterial({transparent:true,opacity:.39,
    depthWrite:false,side:DoubleSide,roughness:.2,metalness:.15,vertexColors:true});
}

export function yueCrescents(local,s){
  guardMaterial(local);
  elevation(local,s,1);
  elevation(local,s,-1);
}

function elevation({block,quad,windowBay,rng},s,sign){
  const {seed,depth,bow:w,entry,foundation,levels=7}=s;
  // Spring Garden has a sixth full-width storey below the setback.
  // Several top-floor loggias stay open beneath the roof pergola.
  const roof=levels*fh,open=levels===6&&!s.glazed,balconies=open?6:5;
  const split=entry===sign||s.northDoor,H=sign>0?s.reachFront:s.reachBack,b=depth/2;
  const court=courtFace(s,sign);
  const arc=x=>H-1.39*(x/w)**2;
  const p=(x,y,d)=>[sign*x,y,sign*(b+d)];
  const box=(x,y,d,W,h,D,c,m='plain')=>block(...p(x,y,d),W,h,D,c,m);
  const light=(x,y,d,W,h,n,c)=>windowBay(sign*x,y,sign*(b+d),W,h,n,c,sign);
  const sheet=(x,X,d,D,y,Y,c,m='white',uv,id)=>
    quad(m,[p(x,y,d),p(X,y,D),p(X,Y,D),p(x,Y,d)],c,uv,id);
  const ledge=(x,X,d,D,t,T,y,c,underside=false,m='white')=>{
    const corners=[p(x,y,d),p(X,y,D),p(X,y,T),p(x,y,t)];
    quad(m,underside?corners.reverse():corners,c);
  };

  // The bedrooms extend beyond the nominal depth of the main block.
  // Set the doors back by about two metres at the middle of the bow.
  const jamb=split?1.59:0,limit=split?1.70:.095,recess=H-2.26;
  const end=arc(w),width=w-limit,common=arc(jamb)-.054;
  for(const side of [-1,1]){
    const x=side*(w+limit)/2;
    box(x,foundation,recess/2,width,roof-foundation,recess,ivory);
    box(side*(w-.076),foundation,(recess+end)/2,.152,roof-foundation,end-recess,ivory);
    // Continue the edge pier past the glass to carry the roof shade.
    box(side*(w-.076),0,end-.04,.149,roof+.055,.102,chalk,'white');
    if(split||side>0){
      const J=side*jamb;
      box(J,foundation,common/2,split?.22:.19,roof-foundation,common,ivory);
      box(J,0,common,split?.226:.191,roof,.056,chalk,'white');
    }
    for(let j=0;j<balconies;j++){
      const y=j*fh;
      light(x,y+.089,recess,width-(split?.77:1.28),2.265,split?3:4,
        wallSeed(seed,j,sign*side)%7?'#e0ded6':'#879089');
      const r=rng(seed*37+j*723+side*73+sign*391);
      // A slim ceiling track and two hangers carry the laundry. The
      // outer wing is shallower, so keep the rack towards the inside.
      if(j&&r()<.46&&!(court&&side<0&&j===4))rack(x-side*.21,y,recess+.83,Math.min(2.56,width-.92),r);
      if(r()<(j?.33:.66))planter(x+side*width*.231,y,recess+.49,r);
    }
  }
  if(split)for(let j=1;j<levels;j++){
    // Recessed common stair and an unglazed slot above the half-landing.
    light(0,j*fh+.36,0,1.81,1.93,2,slate);
    sheet(-1.2,1.2,.032,.032,j*fh+2.51,j*fh+2.6,alloy);
  }

  // Each adjacent pair of samples shares a slab edge and a mullion.
  // The outer service lights are narrower than the main panes.
  const stops=[];
  function section(l,r,n){
    for(let j=0;j<n;j++)stops.push(l+(r-l)*j/n);
  }
  if(split){
    const lights=court?3:4;
    section(-w,-jamb,lights);section(-jamb,jamb,3);section(jamb,w,lights);
  }else section(-w,w,12);
  stops.push(w);

  for(let i=0;i<stops.length-1;i++){
    const x=stops[i],X=stops[i+1],c=(x+X)/2;
    const d=arc(x),D=arc(X),slot=split&&Math.abs(c)<jamb;
    const inner=slot?0:recess,outer=i===0||i===stops.length-2;
    // Keep the entrance completely open below the first floor and
    // close the downhill ends of both garden terraces to grade.
    if(!slot){
      sheet(x,X,d,D,foundation,.02,'#b8b2a4','plain');
      ledge(x,X,d,D,inner,inner,.02,floor);
    }
    for(let j=1;j<=5;j++){
      const y=fh*j;
      ledge(x,X,d,D,inner,inner,y-.204,soffit,true);
      ledge(x,X,d,D,inner,inner,y,floor);
      sheet(x,X,d,D,y-.204,y+.012,ivory);
      sheet(x,X,d+.006,D+.006,y-.204,y-.164,'#b4b0a6');
      if(j<balconies)guard(x,X,d-.067,D-.067,y);
    }
    if(open){
      ledge(x,X,d,D,inner,inner,roof-.21,soffit,true);
      sheet(x,X,d,D,roof-.21,roof,ivory);
    }else if(slot){
      ledge(x,X,d,D,0,0,fh*6-.21,soffit,true);
      if(levels===7)ledge(x,X,d,D,0,0,fh*6,floor);
      for(let j=5;j<levels;j++){
        const y=j*fh;
        sheet(x,X,d-.053,D-.053,y-.21,y+.945,ivory,'plain');
        ledge(x,X,d-.034,D-.034,d-.21,D-.21,y+.945,ash);
        sheet(x,X,d-.034,D-.034,y+.894,y+.96,chalk);
      }
    }else{
      const family=sign*5+Math.sign(c);
      for(let j=5;j<levels;j++){
        const y=j*fh,id=wallSeed(seed,j,family);
        const tone=tinted[(id+(i%2))%4];
        sheet(x,X,d-.039,D-.039,y,y+fh,tone,'dquPane',pane,id);
        sheet(x,X,d-.008,D-.008,y+.21,y+.257,alloy,'metal');
        sheet(x,X,d-.008,D-.008,y+fh-.155,y+fh-.09,alloy,'metal');
        if(outer){
          for(const h of [.74,1.34,1.94,2.54])
            sheet(x,X,d-.004,D-.004,y+h,y+h+.047,alloy,'metal');
          // Projecting edge of a top-hung ventilation light.
          if(wallSeed(seed,i+sign,j)%3===1){
            const h=y+1.346;
            quad('foyer',[p(x,h,d+.124),p(X,h,D+.124),
              p(X,h+.58,D),p(x,h+.58,d)],'#7c9d9c');
            sheet(x,X,d+.125,D+.125,h,h+.044,alloy,'metal');
          }
        }
      }
      sheet(x,X,d-.019,D-.019,6*fh-.084,6*fh+.212,'#75a59d','metal');
      sheet(x,X,d,D,6*fh-.098,6*fh-.048,alloy,'metal');
      if(i&&(!split||Math.abs(x)>jamb+.01)){
        const slope=2.78*x/(w*w);
        sheet(x-.034,x+.034,d+.023+slope*.034,d+.023-slope*.034,
          5*fh,roof,alloy,'metal');
      }
    }
    sheet(x,X,d+.012,D+.012,roof-.109,roof+.046,ash);
  }
  if(levels===7)crown();

  function guard(x,X,d,D,y){
    const h=y+1.03,gap=.026,slope=(D-d)/(X-x);
    sheet(x+gap,X-gap,d+gap*slope,D-gap*slope,y+.111,h-.061,
      '#a5bdc0','yueGuard');
    sheet(x,X,d,D,y+.061,y+.116,alloy,'metal');
    sheet(x,X,d,D,h-.062,h,alloy,'metal');
    ledge(x,X,d+.029,D+.029,d-.029,D-.029,h,chalk,false,'metal');
    if(x>-w+.03)
      sheet(x-.027,x+.027,d+.009-slope*.027,d+.009+slope*.027,y,h,alloy,'metal');
  }

  function crown(){
    // A dark, thin leading band and pale radial slats seen against
    // the sky. Pull the inner ends towards the centre of curvature.
    const count=18,y=21.694;
    for(let j=0;j<count;j++){
      const x=w*(2*j/count-1),X=w*(2*(j+1)/count-1);
      const d=arc(x)+.72,D=arc(X)+.72;
      sheet(x,X,d,D,y-.224,y,slate,'metal');
      ledge(x,X,d,D,d-.14,D-.14,y,ivory);
      ledge(x,X,d,D,d-.14,D-.14,y-.224,ash,true);
      sheet(X,x,D-.14,d-.14,y-.224,y,ivory);
    }
    for(let j=0;j<=count;j++){
      const x=(w-.089)*(2*j/count-1),u=x*.901,h=y-.136;
      const d=arc(x)+.645,t=arc(u)-.175;
      const slat=(v,H)=>[p(x+v,H,d),p(u+v,H,t)];
      for(const side of [-1,1]){
        const k=side*.071;
        const [a,b]=slat(k,h),[A,B]=slat(k,y-.018);
        quad('white',side>0?[a,b,B,A]:[b,a,A,B],ivory);
      }
      const [a,b]=slat(-.071,h),[A,B]=slat(.071,h);
      quad('white',[a,b,B,A],soffit);
      if(j%3===0){
        sheet(u-.055,u+.055,t+.058,t+.058,roof-.04,h+.008,alloy,'metal');
        sheet(u,u,t,t+.117,roof-.04,h+.008,alloy,'metal');
      }
    }
    for(let j=0;j<count;j++){
      const x=(w-.089)*.901*(2*j/count-1),X=(w-.089)*.901*(2*(j+1)/count-1);
      const d=arc(x)-.152,D=arc(X)-.152;
      sheet(x,X,d,D,y-.229,y-.017,ivory);
      ledge(x,X,d,D,d-.086,D-.086,y-.017,ivory);
    }
  }

  function rack(x,y,d,w,r){
    const h=y+2.38;
    sheet(x-w/2,x+w/2,d,d,h-.021,h+.026,alloy,'metal');
    for(const k of [-1,1]){
      const u=x+k*(w/2-.036);
      sheet(u-.013,u+.013,d,d,h,y+2.77,alloy,'metal');
    }
    const count=3+Math.floor(r()*2);
    for(let i=0;i<count;i++){
      const u=x+w*((i+.5)/count-.5),t=Math.floor(r()*4)*.25;
      const hem=h-.58-r()*.42,colour=cotton[Math.floor(r()*cotton.length)];
      const P=(i,Y)=>p(u+i*.233,Y,d+.053*(h-Y)+(i?0:.062));
      for(const j of [-1,0]){
        const a=t+.125*(j+1);
        quad('cloth',[P(j,hem),P(j+1,hem),P(j+1,h+.045),P(j,h+.045)],
          colour,[[a,.001],[a+.125,.001],[a+.125,.999],[a,.999]]);
      }
    }
  }

  function planter(x,y,d,r){
    box(x,y+.01,d,.644,.472,.339,r()<.55?'#935945':'#676d69');
    sheet(x-.322,x+.322,d+.172,d+.172,y+.422,y+.473,'#b99372');
    for(let j=0;j<8;j++){
      const col=(j?4:0)+Math.floor(r()*4),u=col%4/4,v=1-(col>>2)*.5;
      const X=x+(r()-.5)*.453,D=d+(r()-.5)*.19,Y=y+.87+r()*.52;
      const a=j*2.4,dx=.175*Math.sin(a),dz=.175*Math.cos(a);
      const leaf=(k,H)=>p(X+k*dx,H,D+k*dz+(H-y-.47)*.097);
      quad('dquFoliage',[leaf(-1,y+.46),leaf(1,y+.46),leaf(1,Y),leaf(-1,Y)],
        [1,1,1],[[u+.002,v-.497],[u+.248,v-.497],[u+.248,v-.003],[u+.002,v-.003]]);
    }
  }
}
