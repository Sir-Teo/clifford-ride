import {dquEntrances} from './dqu-site.js';
import {nurseryRow} from './dqu-nursery.js';
// Street elevations for 祈福新邨D区. See docs/dqu-model.md for evidence,
// placement assumptions and the range of terrace treatments.
import {wallSeed} from './architecture.js';
import {funingCourt,funingGrille,funingLaundry} from './dqu-funing.js';
import {parkCourt} from './dqu-park.js';
import {parkAlterations,parkWing} from './dqu-park-front.js';
import {archCourt} from './dqu-courts.js';
import {archWing,archEntrance} from './dqu-arches.js';
import {dquSide} from './dqu-side.js';
import {dquPlants} from './dqu-plants.js';

const white=[.86,.842,.79],soffit=[.62,.6,.56],
      steel=[.44,.45,.42],bronze=[.073,.06,.046],ash=[.12,.15,.145],
      up=[0,1,0],down=[0,-1,0];
const uv=(w=1,h=1,x=0,y=0)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];

// Four strips of rain staining, heaviest under coping joints. Leave room
// for filtering between strips at oblique angles.
export function drawDquTrim(g,r){
  for(let j=0;j<4;j++){
    const y=j*128;
    g.fillStyle='#fdfcf9';g.fillRect(0,y,1024,128);
    for(let i=0;i<800;i++){
      const x=r()*1024,w=.45+r()**3*22,h=14+(r()**3)*94;
      const gr=g.createLinearGradient(x,y,x,y+h);
      gr.addColorStop(0,'rgba(57,48,31,'+(.015+.063*r())+')');
      gr.addColorStop(1,'rgba(70,60,40,0)');
      g.fillStyle=gr;g.fillRect(x,y,w,h);
    }
    for(let i=0;i<9;i++){
      const X=i*117+r()*37;
      for(let k=0;k<19;k++){
        const w=r()*7,h=r()*86,gr=g.createLinearGradient(X,y,X,y+h);
        gr.addColorStop(0,'rgba(46,42,26,.14)');gr.addColorStop(1,'rgba(74,71,36,0)');
        g.fillStyle=gr;g.fillRect(X+(r()-.5)*21,y,w,h);
      }
    }
    g.fillStyle='#49412d4a';g.fillRect(0,y+4,1024,3);
    g.fillStyle='#53422424';g.fillRect(0,y+120,1024,4);
  }
}

// A work plane follows each footprint edge. Positive depth is outdoors.
// Values for s, y and d are metres along, above datum and out from the wall.
function face(e,{buf,compact}){
  const {x,z,dx,dz}=e;
  const n=[-dz,0,dx],right=[dx,0,dz],left=[-dx,0,-dz];
  const point=(s,y,d=0)=>[x+dx*s-dz*d,y,z+dz*s+dx*d];
  const emit=(m,a,b,c,d,normal,col,texture,seed)=>buf(m,x,z).quad(a,b,c,d,normal,texture,col,seed);
  function pane(a,b,y,Y,d,c,m='plain',u=uv((b-a)/3,(Y-y)/3),seed){
    emit(m,point(a,y,d),point(b,y,d),point(b,Y,d),point(a,Y,d),n,c,u,seed);
  }
  function flat(a,b,y,d,D,c,top=true,m='plain'){
    emit(m,point(a,y,d),point(b,y,d),point(b,y,D),point(a,y,D),top?up:down,c,uv((b-a)/3,(D-d)/3));
  }
  function side(s,y,Y,d,D,c,positive,m='plain'){
    emit(m,point(s,y,d),point(s,y,D),point(s,Y,D),point(s,Y,d),positive?right:left,c,uv((D-d)/3,(Y-y)/3));
  }
  function beam(a,b,y,Y,d,D,c,m='plain',tex){
    pane(a,b,y,Y,D,c,m,tex);
    // The compact metal material is double-sided. Keep a front and a
    // perpendicular face for the silhouette of slender rails at any yaw.
    if(compact&&m==='metal'&&D-d<=.08&&(b-a<=.08||Y-y<=.08)){
      if(b-a<=.08)side(a,y,Y,d,D,c,false,m);
      else flat(a,b,Y,d,D,c,true,m);
      return;
    }
    if(m==='dquTrim')m='plain';
    flat(a,b,Y,d,D,c,true,m);
    flat(a,b,y,d,D,m==='plain'?soffit:c,false,m);
    side(a,y,Y,d,D,c,false,m);side(b,y,Y,d,D,c,true,m);
    if(Math.abs(d)>.001)emit(m,point(a,y,d),point(a,Y,d),point(b,Y,d),point(b,y,d),[dz,0,-dx],c,uv((Y-y)/3,(b-a)/3));
  }
  return {n,point,emit,pane,flat,side,beam};
}

const stain=(r,w)=>uv(w/7,.227,r(),(r()*4|0)*.25+.013);
function opening(f,{l,h,head,sill,r,seed,wide=false,stair=false}){
  const {side,pane,flat,point,emit,n}=f;
  const inset=wide?-.215:-.143;
  // The masonry actually stops at the reveals. Recessed glass catches
  // shadows from the soffit, the jambs and projecting frame.
  side(l,sill,head,inset,0,soffit,true);
  side(h,sill,head,inset,0,soffit,false);
  flat(l,h,head,inset,0,soffit,false);
  flat(l,h,sill,inset,.035,steel);
  const frame=r()<.57?bronze:ash;
  pane(l,h,sill,head,inset,frame,'metal');
  const glass=stair?[.024,.044,.046]:[[.028,.051,.053],[.025,.038,.038],[.041,.048,.04]][seed%3];
  const tex=uv(.247,.247,.0015,.0015);
  pane(l+.044,h-.044,sill+.044,head-.044,inset+.012,glass,stair?'foyer':'dquPane',tex,seed);
  const span=h-l,split=stair?1:wide?3:span>1.95?3:2;
  for(let j=1;j<split;j++){
    const s=l+j*span/split;
    pane(s-.021,s+.021,sill,head,inset+.045,frame,'metal');
    side(s+.021,sill,head,inset+.013,inset+.045,steel,true,'metal');
  }
  if(stair||wide||seed%3===0){
    const H=head-(stair?.59:.355);
    pane(l,h,H-.025,H+.025,inset+.05,frame,'metal');
    if(stair&&seed%3!==1){
      // Top-hinged hopper light with a visible open edge and dark reveal.
      const sash=(y,d,Y,D,colour,m)=>emit(m,point(l,y,d),point(h,y,d),point(h,Y,D),point(l,Y,D),
        [n[0]*.894,.447,n[2]*.894],colour,uv());
      sash(H,.187,head,inset+.056,[.29,.36,.33],'foyer');
      sash(H-.02,.19,H+.02,.17,frame,'metal');
    }
  }
}

function laundry(f,a,b,y,d,r){
  const {beam,point,emit,n}=f;
  const h=y+2.32,w=b-a;
  beam(a,b,h,h+.021,d,d+.026,steel,'metal');
  for(const s of [a+.06,b-.06])beam(s-.011,s+.011,h,h+.58,d,d+.021,steel,'metal');
  const count=Math.min(4,Math.floor(w/.49));
  for(let i=0;i<count;i++){
    const s=a+w*(i+.5)/count,t=(r()*4|0),l=h-.67-r()*.22;
    const colour=[[.57,.17,.115],[.06,.22,.34],[.75,.68,.57],[.15,.14,.19],[.6,.57,.61],[.21,.29,.22]][r()*6|0];
    const v=(j,H)=>point(s+(j-1)*.236,H,d+(j===1?.038:0)+(h-H)*.066);
    for(let j=0;j<2;j++)emit('cloth',v(j,l),v(j+1,l),v(j+1,h),v(j,h),n,
      j?colour:colour.map(k=>k*.81),uv(.124,.997,.25*t+j*.125,.001));
  }
}

// The top terraces step back from the balcony face. A steel outrigger
// projects over them. Both edges of the polycarbonate sheet are supported.
function shade(f,a,b,y,d,r,funing){
  const {beam,point,emit,n}=f;
  const h=y+2.84;
  const red=r()<.12;
  const tint=funing?[.657,.681,.652]:red?[.47,.099,.039]:r()<.6?[.58,.63,.56]:[.22,.29,.29];
  const sheet=(s,H)=>point(s,h-H*.105,H);
  emit('white',sheet(a,0),sheet(b,0),sheet(b,d),sheet(a,d),[n[0]*.105,.994,n[2]*.105],tint,uv());
  beam(a,b,h-d*.105-.068,h-d*.105+.018,d-.052,d+.018,steel,'metal');
  for(const s of [a+.068,b-.068])beam(s-.026,s+.026,y+1,h-d*.105,d-.103,d-.05,steel,'metal');
  const ribs=Math.ceil((b-a)/.65);
  for(let i=0;i<=ribs;i++){
    const s=a+.02+(b-a-.04)*i/ribs;
    emit('metal',point(s,h-.05),point(s,h+.015),point(s,h-d*.105+.015,d),point(s,h-d*.105-.05,d),
      [n[2],0,-n[0]],steel,uv());
  }
}

function balcony(f,e,options){
  const {a,b,y,d,r,seed,top,doShade,buf}=options;
  const {pane,beam,side,point}=f;
  const guard=top&&!options.funing?.57:.91,w=b-a;
  beam(a,b,y-.11,y+.035,0,d,white);
  // Cast spandrel, drip lip, dark return beneath the coping and handrail.
  pane(a,b,y+.019,y+guard,d,white,'dquTrim',stain(r,w));
  pane(a,b,y+.019,y+guard,d-.115,soffit);
  for(const end of [a,b]){
    const s=end===a?1:-1;
    side(end,y+.014,y+guard,0,d,white,s<0);
    side(end+s*.113,y+.014,y+guard,0,d-.114,soffit,s>0);
    const u=end+s*.047;
    beam(u-.094,u+.094,y+guard-.055,y+guard+.035,0,d-.165,white);
  }
  beam(a-.028,b+.028,y+guard-.056,y+guard+.046,d-.186,d+.054,white,'dquTrim',stain(r,w));
  const rail=y+1.125;
  beam(a,b,rail-.038,rail,d-.106,d-.063,steel,'metal');
  for(const s of [a+.046,b-.046]){
    beam(s-.017,s+.017,rail-.038,rail,0,d-.064,steel,'metal');
    beam(s-.018,s+.018,y+guard+.045,rail-.038,d-.11,d-.068,steel,'metal');
  }
  const screened=!options.funing&&!top&&seed%11===0;
  if(screened){
    // Infilled loggias still retain the original spandrel and slab.
    const high=y+2.985;
    pane(a+.047,b-.047,y+guard+.04,high,d-.115,[.49,.57,.52],'foyer',uv(3,1));
    for(let i=0;i<=3;i++){
      const s=a+.04+(b-a-.08)*i/3;
      beam(s-.018,s+.018,y+guard+.04,high,d-.145,d-.072,steel,'metal');
    }
    for(const s of [a+.044,b-.044])side(s,y+guard+.035,high,0,d-.11,steel,s>b-.06,'foyer');
    beam(a,b,high-.08,high,0,d-.04,white);
  }else if(top||seed%5===1){
    const H=y+guard+.038;
    pane(a,b,H,rail,d-.09,steel,'rail',uv(Math.round(w*1.5),1));
    for(const s of [a,b])side(s,H,rail,0,d-.09,steel,s===b,'rail');
  }else if(seed%3===0){
    pane(a+.06,b-.06,y+guard+.046,rail-.03,d-.077,[.7,.72,.68],'foyer',uv(2,1));
  }
  if(top&&options.nursery){
    // Square cantilever, shadow reveal and a recessed lamp on the
    // underside, as seen from Twenty-first Street and the rear lane.
    beam(a-.024,b+.024,y+2.899,y+3.026,0,d+.056,white,'dquTrim',stain(r,w));
    beam(a-.04,b+.04,y+3.024,y+3.094,0,d+.078,white);
    const s=(a+b)/2;
    beam(s-.124,s+.124,y+2.874,y+2.901,.473,.721,ash,'metal');
    beam(s-.102,s+.102,y+2.858,y+2.875,.495,.699,white);
  }else if(top&&doShade)shade(f,a,b,y,d+.2,r,options.funing);
  if(!options.funing&&!screened&&!top&&r()<.31)laundry(f,a+.12,b-.12,y,d-.29,r);
  if(options.red)funingLaundry(f,a+.12,b-.12,y);
  if(!screened&&!options.red&&(options.planter||seed%4===1)){
    const span=Math.min(w-.35,.75+r()*.85);
    dquPlants({s:a+.17+span/2+(w-.34-span)*r(),y:y+guard+.046,d:d-.066,w:span,
      point,buf,x:e.x,z:e.z,dx:e.dx,dz:e.dz,rng:options.rng,seed});
  }
}

function elevation(e,site,env,edge){
  const {bi,base,lo,rng,fits,buf}=env,{width:w,count,length:L,dx,dz}=e;
  const f=face(e,env),{pane,beam,point}=f,front=e.kind==='front';
  const r=rng(4906+bi*613+edge),weather=stain(r,L);
  const c=site.tint;
  const floors=site.floors,mid=(count-1)/2,cap=base+floors*3.1;
  pane(0,L,lo,base,0,soffit);
  for(let j=0;j<count;j++){
    const a=w*j,b=w*(j+1);
    const door=front&&j===site.door.bay,outer=Math.abs(j-mid)===(site.nursery?mid:2);
    // Leave the pair of utility windows and their AC shelves outside
    // the returns of the projecting arch bays.
    const narrow=site.court&&front&&outer;
    const s=(a+b)*.5+(narrow?.463*Math.sign(j-mid):0);
    const funing=site.funing&&front,d=e.projectDepth[j];
    const stack=front&&!door&&(funing?outer:!outer)&&d>=1.25;
    // The window width repeats up each bay. Keep a single strip of
    // plaster on each side and one spandrel between successive openings.
    const wide=stack||!front&&j===mid;
    const socket=narrow?.506:door?(site.park?.565:site.nursery?.233:.38):wide?Math.min(1.45,w*.406):funing?w*.45:w*.30;
    const tall=door&&site.continuous&&!site.park;
    const l=s-socket,h=s+socket;
    let lower=base;
    if(e.exposed[j]){
      pane(a,l,base,cap,0,c);pane(h,b,base,cap,0,c);
    }else pane(a,b,base,cap,0,c);
    for(let k=door?1:0;e.exposed[j]&&k<floors;k++){
      const y=base+3.1*k,Y=y+3.1,seed=wallSeed(bi,edge,j*4+k),top=k===floors-1;
      const sill=y+(door?(site.park?.957:tall?.045:.58):wide?.17:funing?.68:.81);
      const head=y+(door?(site.park?2.121:tall?3.055:2.46):wide?2.61:funing?2.11:2.49);
      pane(l,h,lower,sill,0,c);
      lower=head;
      if(top)pane(l,h,head,cap,0,c);
      opening(f,{l,h,head,sill,r,seed,wide,stair:door});
      if(door){
        for(const sign of [-1,1]){
          const pos=s+sign*(socket+.26);
          pane(pos-.023,pos+.023,y,Y,.01,soffit,'white');
          if(site.nursery){
            const left=sign<0?a+.141:s+socket+.021,right=sign<0?s-socket-.021:b-.141;
            beam(left,right,y,Y,0,.216,white);
            if(top){
              beam(left-.04,right+.04,Y-.209,Y-.117,0,.267,white);
              beam(left-.087,right+.087,Y-.088,Y+.031,0,.313,c);
            }
          }else if(funing){
            beam(pos-.057,pos+.057,y,Y,0,.128,c);
            if(top)beam(pos-.072,pos+.072,Y-.137,Y-.06,0,.206,white);
          }
        }
      }else if(funing&&stack&&!k&&((bi===1325&&j===4)||(bi===1333&&j===0))){
        beam(a+.081,b-.081,lo,y,0,1.148,soffit);
        funingGrille(f,a+.096,b-.096,y);
      }else if(funing&&stack&&!k&&bi===1334&&j===4){
        // Glass garden canopy and clothes under it facing Eighteenth.
        f.flat(a,b,y+2.746,0,1.856,[.395,.453,.43],true,'foyer');
        for(const t of [a,a+w*.5,b])beam(t-.024,t+.024,y+2.668,y+2.753,0,1.875,steel,'metal');
        beam(a,b,y+2.668,y+2.753,1.835,1.889,steel,'metal');
        laundry(f,a+.116,b-.116,y-.031,1.53,r);
      }else if(stack&&k&&site.court){
        const sign=Math.sign(j-mid);
        if(k===1){
          archWing(f,e,site,bi,sign);
          if(site.park)parkAlterations(f,e,site,env,sign);
        }
        if(top&&(site.park?parkWing(bi,sign).drying:seed%3===1)){
          const u=site.park?e.length/2+sign*2.986:s;
          laundry(f,u-.94,u+.94,y,site.park?1.067:.619,r);
        }
      }else if(stack&&k){
        const depth=top&&!funing?.87:1.235;
        balcony(f,e,{a:a+.049,b:b-.049,y,d:depth,r,seed,top,doShade:site.cover[j<mid?0:1],buf,rng,funing,nursery:site.nursery,
          red:funing&&bi===1325&&j===4&&k===1,
          planter:funing&&(bi===1335||bi===1330||bi===1325&&(j===0||top))});
        if(site.nursery&&!top&&(bi===1185&&j===0||bi===1176&&j===4||bi===1189||
          bi===1248&&j===4||bi===1165&&j===2||bi===1172||bi===1173&&j===2))
          laundry(f,a+.17,b-.17,y,1.033,r);
      }else if(!stack&&d>.25){
        beam(s-socket-.057,s+socket+.057,sill-.073,sill,0,.155,white,'dquTrim',stain(r,socket*2));
        const fitting=(type,u,Y,width,height,colour)=>{
          const [x,h,z]=point(u,Y,.019);
          fits.push([type,x,h,z,Math.atan2(-dz,dx),width,height,colour]);
        };
        if(funing){
          // Short transom and wide glazing next to the stair slot. The
          // condensers sit on its upper return, not below the window.
          pane(s-.247,s+.247,head+.285,head+.595,.014,bronze,'metal');
          pane(s-.21,s+.21,head+.323,head+.557,.022,ash,'foyer');
          const left=s+Math.sign(mid-j)*.786;
          if(k||bi===1335)fitting(3,left,head+.451,1,1,[.746,.755,.712]);
          if(bi===1325&&j===1&&k===1||bi===1335&&j===3&&k===1)
            fitting(3,2*s-left,head+.451,1,1,[.861,.839,.771]);
          continue;
        }
        if(!wide&&seed%9<2&&d>.43)fitting(seed%2?1:2,s,(sill+head)/2,socket*2,head-sill,steel);
        if(!wide&&seed%5<2&&d>.45)fitting(3,s+(narrow?0:j%2?-.32:.32),y+.418,1,1,[.81,.8,.73]);
      }
    }
    if(stack&&!site.court&&!site.cover[j<mid?0:1]){
      beam(a+.03,b-.03,cap-.13,cap+.045,0,1.013,white,'dquTrim',stain(r,w));
    }
    if(stack||door)continue;
    if(d>.23)for(let k=1;k<floors;k++)pane(a,b,base+k*3.1-.022,base+k*3.1,.012,soffit,'white');
  }
  if(site.court&&front)archEntrance(f,site);
  // Recessed stair slit and the two returns at the head of the wall.
  const limit=Math.min(...e.projectDepth);
  beam(0,L,cap,cap+.63,-.18,.001,c,'dquTrim',weather);
  beam(0,L,cap+.63,cap+.73,-.208,Math.min(limit,.094),white,'dquTrim',stain(r,L));
}

function rooftop(site,env){
  const {p,cx,cz,edges,frontEdge,base,door}=site,{buf,bi,rng}=env;
  const roof=buf('pave',cx,cz),h=base+site.floors*3.1;
  // These outlines are convex, including the single clipped street corner.
  const k=roof.nv;
  for(const [x,z] of p)roof.v(x,h,z,0,1,0,x*.33,z*.33,.66,.637,.588);
  for(let i=2;i<p.length;i++)roof.tri(k,k+i-1,k+i);
  if(site.floors===3)return;
  const e=edges[frontEdge],f=face(e,env),{beam,pane}=f;
  const r=rng(bi*29),d=-4-r()*1.32,s=e.length/2+(r()-.5)*.68;
  // A flat stair head and shadow line above its door. Keep both plan
  // dimensions inside the narrowest outline even on the clipped corner.
  beam(s-1.24,s+1.24,h,h+2.36,d-2.97,d,site.tint);
  beam(s-1.37,s+1.37,h+2.36,h+2.5,d-3.1,d+.13,white,'dquTrim',stain(r,2.74));
  pane(s-.82,s+.07,h,h+2.03,d+.012,ash,'metal');
  pane(s+.27,s+.93,h+1.42,h+2.03,d+.012,[.31,.39,.35],'foyer');
  for(let j=0;j<6;j++)pane(s-.7,s-.05,h+1.55+j*.048,h+1.57+j*.048,d+.035,steel,'metal');
  const capColour=[[.37,.44,.39],[.74,.72,.66],[.52,.56,.55],[.36,.31,.255]][bi%4];
  f.flat(s-1.35,s+1.35,h+2.509,d-3.08,d+.11,capColour);
  // A drain grate in each rear corner of the terrace.
  for(const sign of [-1,1]){
    const x=e.length/2+sign*(e.length/2-.67);
    f.flat(x-.12,x+.12,h+.016,-10.03,-9.79,ash,true,'metal');
    for(let i=-2;i<=2;i++)f.flat(x-.12,x+.12,h+.021,-9.915+i*.04,-9.899+i*.04,steel,true,'metal');
  }
  // Some of the shared terraces have a low planted trough and a short
  // screen along the edge, with room to walk around the stair head.
  if(r()<.48){
    const x=e.length-1.13;
    beam(x-.62,x+.62,h,h+.365,-2.89,-2.48,soffit);
    beam(x-.67,x+.67,h+.365,h+.422,-2.92,-2.45,white);
    dquPlants({s:x,y:h+.422,d:-2.685,w:1.18,point:f.point,buf,dx:e.dx,dz:e.dz,
      x:cx,z:cz,rng,seed:bi*259});
  }
  if(r()<.52){
    const a=.33,b=e.length-.33;
    f.pane(a,b,h+.73,h+1.06,-.14,steel,'rail',uv(Math.ceil((b-a)/.98),1));
    beam(a,b,h+1.06,h+1.1,-.158,-.125,steel,'metal');
  }
  if(door.width<2.63||r()<.27)return;
  const a=s-2.27,b=s+2.27;
  for(const y of [a,b])for(const q of [-.9,-3.19])beam(y-.033,y+.033,h,h+2.32,q-.037,q+.037,steel,'metal');
  for(const q of [-.9,-3.19])beam(a-.13,b+.13,h+2.32,h+2.4,q-.045,q+.045,ash,'metal');
  if(r()<.55){
    const fabric=bi%5===0?[.48,.17,.085]:bi%3?[.45,.53,.51]:[.67,.71,.66];
    f.flat(a-.04,b+.04,h+2.396,-3.36,-.71,fabric,true,'white');
  }
  for(let i=0;i<=8;i++){
    const x=a+(b-a)*i/8;
    beam(x-.032,x+.032,h+2.4,h+2.465,-3.38,-.68,steel,'metal');
  }
}

export function dquBuilding(plan,env){
  const {bi,lo,base,rng}=env,r=rng(bi*235+8);
  const court=archCourt(plan),nursery=nurseryRow(plan),funing=funingCourt(plan)||nursery,floors=court||funing?3:4,cap=base+3.1*floors;
  const site={...plan,court,funing,nursery,floors,park:court&&parkCourt(plan),tint:[[.805,.797,.761],[.78,.762,.714],[.82,.817,.788]][r()*3|0],
    continuous:funing||plan.street==='绿怡南路'||r()<.45,cover:funing?[true,true]:[r()<.66,r()<.67]};
  for(const [i,e] of site.edges.entries()){
    if(e.kind==='side')dquSide(e,env,floors,funing&&!nursery,site.park,nursery?site:null);
    else if(site.fronts&&e.kind==='front'){
      for(const entry of dquEntrances(site)){
        const id=site.members[entry.door.dx>0?entry.wing:1-entry.wing];
        elevation(entry.edges[i],entry,{...env,bi:id},i);
      }
    }else if(e.kind==='party'){
      const f=face(e,env);
      f.pane(0,e.length,lo,cap,0,site.tint);
      f.beam(0,e.length,cap,cap+.73,-.18,0,site.tint);
    }else elevation(e,site,env,i);
  }
  rooftop(site,env);
}
