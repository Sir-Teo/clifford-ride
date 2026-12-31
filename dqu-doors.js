import {dquEntrances} from './dqu-site.js';
import {nurseryRow,dryingGarden} from './dqu-nursery.js';
import {funingCourt,funingGarden,funingSill} from './dqu-funing.js';
import {archCourt} from './dqu-courts.js';
import * as T from './lib/three.module.min.js';

// The two photographs and plan assumptions are in docs/dqu-doors.md.
// Atlas positions in pixels. Inset the UV bounds to avoid bleeding at edges.
function cell(x,y,w,h){
  const l=(x+3)/1024,r=(x+w-3)/1024,b=1-(y+h-3)/1024,t=1-(y+3)/1024;
  return [[l,b],[r,b],[r,t],[l,t]];
}
const pillar=cell(0,0,96,512),entry=cell(512,0,512,512),
  pane=cell(0,512,512,256),path=cell(0,768,512,256),
  plaque=cell(512,512,256,256),lamp=cell(768,512,256,256);
const white=[1,1,1],folds=[[1,0],[0,1],[-1,0],[0,-1]];

// One shared material for the close tiled surfaces. A low-resolution
// emission mask picks out lamps, their light on the wall and the lobby.
export function dquMaterial(cv,tx){
  const [albedo,g]=cv(1024,1024),[height,h]=cv(512,512),[night,e]=cv(512,512);
  h.scale(.5,.5);e.scale(.5,.5);
  const fill=(c,x,y,w,d,k)=>{c.fillStyle=k;c.fillRect(x,y,w,d)};
  fill(e,0,0,1024,1024,'#000');
  fill(h,0,0,1024,1024,'#353535');
  let seed=727;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bloom=(ctx,x,y,r,c)=>{
    const a=ctx.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,c);a.addColorStop(1,'rgba(0,0,0,0)');
    fill(ctx,x-r,y-r,2*r,2*r,a);
  };
  // Fine ivory mosaic, dark grout and uneven rain streaks below the cap.
  fill(g,0,0,512,512,'#aea99c');
  for(let x=0;x<512;x+=10)for(let y=0;y<512;y+=10){
    const m=rand()*4+85;
    fill(g,x+1,y+1,9,9,'hsl(44,18%,'+m+'%)');
    fill(h,x+1,y+1,8,8,'#aaaaaa');
  }
  for(let j=0;j<95;j++){
    const x=rand()*504,H=rand()**3*235+12,a=g.createLinearGradient(0,0,0,H);
    a.addColorStop(0,'rgba(51,49,26,.28)');a.addColorStop(1,'rgba(75,59,43,0)');
    fill(g,x,0,rand()*8,H,a);
  }
  for(let j=0;j<3700;j++)fill(g,rand()*508,rand()**3*510,1+rand()*3,2,'rgba(54,50,40,.17)');
  bloom(e,48,114,84,'#9a5729');

  // Paired metal leaves with transom, vertical bars, a kick plate and
  // dark green glass. The warm interior is masked behind the metalwork.
  fill(g,512,0,512,512,'#20292a');
  for(const x of [530,777]){
    for(const [y,H] of [[16,78],[110,300]]){
      const glass=g.createLinearGradient(0,y,0,y+H);
      glass.addColorStop(0,'#647d78');glass.addColorStop(.58,'#394f4d');glass.addColorStop(1,'#1c2a2a');
      fill(g,x,y,228,H,glass);fill(e,x,y,228,H,y===16?'#ca8346':'#3d2e1c');
      for(let u=x+30;u<x+215;u+=34){
        fill(g,u,y,6,H,'#242b2a');fill(h,u,y,6,H,'#888');fill(e,u,y,6,H,'#000');
      }
      fill(g,x,y+H*.68,228,6,'#2e3734');fill(e,x,y+H*.68,228,6,'#000');
    }
    fill(g,x,425,228,69,'#70756d');fill(h,x,425,228,69,'#888');
    fill(g,x+6,431,216,57,'#424a47');
  }
  // Sandblasted garden glazing and reflections of the trees across the lane.
  const glass=g.createLinearGradient(0,512,0,768);
  glass.addColorStop(0,'#95afac');glass.addColorStop(.65,'#809b94');glass.addColorStop(1,'#667d76');
  fill(g,0,512,512,256,glass);
  g.save();g.beginPath();g.rect(0,512,512,256);g.clip();
  for(let i=0;i<33;i++)bloom(g,rand()*512,rand()*256+512,rand()*88+25,'rgba(24,55,33,.13)');
  for(let i=0;i<6300;i++)fill(g,rand()*512,512+rand()*256,2,2,'rgba(233,237,215,.12)');
  for(const x of [0,256,509])fill(g,x,512,3,256,'#3d4a48');
  g.restore();

  // A district plaque avoids inventing individual addresses.
  fill(g,512,512,256,256,'#13528e');
  g.lineWidth=5;g.strokeStyle='#c7e2ed';g.strokeRect(523,523,234,234);
  g.font='bold 42px "Noto Sans CJK SC",sans-serif';g.textAlign='center';
  g.fillStyle='#fff';g.fillText('祈福新邨',640,581,219);
  g.font='bold 122px "Noto Sans CJK SC",sans-serif';g.fillText('D区',640,712,204);
  fill(e,512,512,256,256,'#0b1521');
  fill(g,768,512,256,256,'#302f29');
  fill(g,790,531,212,214,'#e3d6af');
  fill(e,790,531,212,214,'#ffb057');bloom(e,896,631,104,'#fff6c2');
  for(const x of [822,960]){
    fill(g,x,531,7,214,'#5a5040');fill(e,x,531,7,214,'#000');
  }

  fill(g,0,768,512,256,'#827d76');
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const x=i*102.4,y=768+j*85.33;
    fill(g,x+1,y+1,100,83,'hsl(37,14%,'+(66+rand()*7)+'%)');
    fill(h,x+1,y+1,100,83,'#888');
  }
  bloom(e,256,983,202,'#512c14');
  fill(g,512,768,512,256,'#e0daca');
  const bumpMap=tx(height);bumpMap.colorSpace=T.NoColorSpace;
  // Three samples only red for relief. Upload directly from the drawing canvas.
  bumpMap.format=T.RedFormat;
  return new T.MeshStandardMaterial({map:tx(albedo),bumpMap,bumpScale:.012,
    emissive:0xffffff,emissiveMap:tx(night),emissiveIntensity:0,vertexColors:true,
    roughness:.56,side:T.DoubleSide});
}

export function dquDoors(tops,{ground,box,buf,walls,mats,night,cv,tx}){
  const entries=tops.filter(t=>t.dqu?.door).flatMap(t=>dquEntrances(t.dqu));
  if(!entries.length)return;
  if(!mats.dquEntry){
    mats.dquEntry=dquMaterial(cv,tx);
    night.push([mats.dquEntry,1.48,0]);
  }
  for(const dqu of entries){
    const e=dqu.door,iron=archCourt(dqu),nursery=nurseryRow(dqu),funing=funingCourt(dqu)||nursery,id=dqu.members[0];
    const {x,z,dx,dz,nx,nz,y,steps,run,width,bay,grade,depth,low,gardenDepth}=e;
    const angle=Math.atan2(-dz,dx),normal=[nx,0,nz],detail=buf('dquEntry',x,z);
    const at=(s,d)=>[x+s*dx+d*nx,z+s*dz+d*nz];
    const pt=(s,h,d)=>[x+s*dx+d*nx,y+h,z+s*dz+d*nz];
    const block=(s,h,d,w,H,D,c,m='plain')=>box(m,...pt(s,h,d),w,H,D,c,angle);
    const face=(s,h,d,w,H,tex,tint=white)=>detail.quad(
      pt(s-w/2,h,d),pt(s+w/2,h,d),pt(s+w/2,h+H,d),pt(s-w/2,h+H,d),normal,tex,tint);
    const ivory='#eceae1',stone='#c8c2b3',black='#252728';
    const variation=Math.abs(Math.round(x*23+z*41));
    const weather=variation%5*.023,tint=[1-weather,1-weather,.99-weather];
    const span=Math.min(2.88,width-.06),half=span/2;
    const front=gardenDepth?gardenDepth-.54:run-.22;
    const post=half-.34,jamb=post-.2;
    const outside=ground(...at(0,front))-y;
    const base=Math.min(low-y,outside)-.15;
    const top=2.96+dqu.base-y;
    // Recessed entrance beyond the portico. The head is below the
    // first projecting floor. The hall receives light behind the grille.
    if(!nursery)block(0,base,.048,jamb*2+.06,top-base,.09,'#a39c8e');
    face(0,0,.105,jamb*2,2.32,entry);
    if(nursery||iron){
      // The square pillars at the southern entrances have a continuous
      // tiled skirt. Reuse their flat grille stile for the arched courts.
      const q=buf('metal',x,z);
      q.quad(pt(-.027,0,.12),pt(.027,0,.12),pt(.027,2.32,.12),pt(-.027,2.32,.12),
        normal,[[0,0],[1,0],[1,1],[0,1]],[.019,.017,.012]);
    }else block(0,0,.126,.056,2.32,.04,black,'metal');
    for(const side of [-1,1]){
      block(side*.106,.8,.157,.029,.57,.114,'#bea171','metal');
      const s=side*post;
      block(s,base,front/2,.406,2.61-base,front,ivory);
      face(s,base,front+.009,.404,2.61-base,pillar,tint);
      if(!nursery)block(s,base,front/2,.444,.44-base,front+.042,stone);
      block(s,2.21,front/2,.468,.068,front+.062,ivory);
      block(s,2.47,front/2,.534,.115,front+.106,stone);
      if(!nursery)face(s,1.43,front+.027,.297,.225,plaque);
      // Tapered bronze carriage lantern, sloped lid and frosted panes.
      block(s,1.783,front+.035,.108,.171,.072,black,'metal');
      const l=front+.212;
      detail.quad(pt(s-.066,1.765,l-.023),pt(s+.066,1.765,l-.023),
        pt(s+.105,1.995,l),pt(s-.105,1.995,l),normal,lamp,white);
      for(const sign of [-1,1]){
        const a=s+sign*.066,b=s+sign*.105;
        const glass=[pt(a,1.765,front+.056),pt(a,1.765,l-.023),
          pt(b,1.995,l),pt(b,1.995,front+.056)];
        detail.quad(...(sign>0?glass.reverse():glass),[sign*dx,0,sign*dz],lamp,white);
      }
      block(s,1.99,front+.123,.235,.042,.211,black,'metal');
      // Square folds share all four corner positions. The smaller inverted
      // shade meets the glass and leaves a gap above the enamel plate.
      const metal=buf('metal',x,z);
      for(const sign of [1,-1]){
        const r=sign>0?.105:.068,h=sign>0?2.032:1.765;
        const peak=pt(s,h+sign*r,front+.123);
        for(const [c,v] of folds){
          const k=metal.nv;
          const edge=a=>pt(s+r*(v+a*c),h,front+.123+r*(c-a*v));
          for(const p of [edge(-sign),edge(sign),peak])
            metal.v(...p,.7071*(v*dx+c*nx),sign*.7071,.7071*(v*dz+c*nz),0,0,.014,.017,.017);
          metal.tri(k,k+1,k+2);
        }
      }
      walls.push([...at(side*jamb,.02),...at(side*jamb,front)]);
    }
    // Three projecting courses with recessed shadow lines.
    block(0,2.34,front/2-.08,jamb*2,.225,front-.16,'#cfcbbf');
    block(0,2.55,front/2,span-.11,.29,front+.06,ivory);
    block(0,2.819,front/2,span,.14,front+.132,stone);
    face(0,2.824,front+.074,span,.131,cell(132,0,376,26),tint);
    for(let j=0;j<steps;j++){
      const d=run-.26*j,h=grade+(y-grade)*(j+1)/steps-y;
      block(0,base,d/2,jamb*2,h-base,d,j===steps-1?ivory:stone);
    }
    const walk=Math.max(front+.27,depth);
    const count=Math.ceil((walk-run+.05)/.68);
    const foot=(s,i)=>{
      const d=run-.05+(walk-run+.05)*i/count;
      return pt(s,ground(...at(s,d))+.055-y,d);
    };
    for(let j=0;j<count;j++){
      const p=[foot(jamb,j),foot(-jamb,j),foot(-jamb,j+1),foot(jamb,j+1)];
      detail.quad(...p,[0,1,0],path,white);
    }
    if(!gardenDepth)continue;
    if(funing){
      // Carry pilaster mouldings to the stair strip above a lower gate.
      const high=dqu.base-y;
      if(high>.02){
        block(0,2.96,.126,span,high+.15,.24,ivory);
        for(const s of [-.64,.64])block(s,2.963,.24,.114,high+.138,.115,stone);
      }
      funingGarden(id,high,block);
    }
    const length=dqu.edges[e.edge].length,offset=width*(bay+.5);
    for(const side of [-1,1]){
      const end=(side===1?length-offset:offset)-.12,start=post+.18;
      if(end-start<.38)continue;
      const line=front-.1;
      const last=side*end;
      walls.push([...at(side*start,line),...at(last,line)],[...at(last,line),...at(last,.01)]);
      const returnY=ground(...at(last,line/2))-y;
      block(last,returnY-.27,line/2,.18,1.99,line,ivory);
      // The nursery rows have continuous glass between the gate and
      // end post. Keep the central pier only on the widest gardens.
      const pieces=nursery?Math.ceil((end-start)/6.4):Math.max(1,Math.round((end-start)/2.5));
      const w=(end-start)/pieces;
      for(let j=0;j<pieces;j++){
        const u=side*(start+(j+.5)*w);
        const first=ground(...at(u-w/2,line))-y,lastY=ground(...at(u+w/2,line))-y;
        const h=(first+lastY)/2,lower=Math.min(first,lastY)-.2;
        if(nursery&&id===1178&&side===1&&!j)dryingGarden(pt,m=>buf(m,x,z),normal,u,w,h,line);
        // Darkened sill, two panes per panel and a thin hedge on the lane.
        block(u,lower,line,w,h+.74-lower,.17,ivory);
        block(u,h+.726,line,w,.12,.247,stone);
        face(u,h+.73,line+.133,w,.111,cell(120,0,380,28),tint);
        const grey=.93-.035*((variation+j)%5);
        if(funing&&id===1325&&side===1&&j===0)funingSill(buf('metal',x,z),pt,dx,dz,start,h+.846,line);
        if(funing&&(id===1325||id===1335&&side>0||id===1344&&side<0)){
          // Transparent garden screens leave views through to the inner
          // grille. Only the slender edge joints catch direct light.
          block(u,h+1.676,line,w,.019,.019,'#707469','metal');
          block(u,h+.825,line,.012,.85,.015,'#868981','metal');
        }else if(iron){
          const count=Math.max(1,Math.round(w/1.09));
          for(let q=0;q<count;q++){
            const a=u-w/2+q*w/count,b=a+w/count;
            buf('walkupIron',x,z).quad(pt(a,h+.82,line),pt(b,h+.82,line),
              pt(b,h+1.77,line),pt(a,h+1.77,line),normal,
              [[0,0],[1,0],[1,1],[0,1]],[.034,.025,.024]);
          }
          block(u,h+1.726,line,w,.043,.047,black,'metal');
        }else{
          block(u,h+.82,line,w,.89,.044,'#617b77','foyer');
          face(u,h+.836,line+.035,w,.86,pane,[grey,grey,grey]);
        }
        block(u+side*(w/2-.076),lower,line,.184,h+1.83-lower,.24,ivory);
        const hedge=.52+.037*((variation+j)%4);
        // West of the south gate on 十八街 the hedge breaks for two meters.
        const gap=id===1399&&side>0&&j===0 ? .69 : 0;
        block(u+gap/2,lower,front+.235,w-.009-gap,h+hedge-lower,.425,[.46,.52,.37],'hedge');
        if(gap)meterPair(start,h,front,block,pt,buf('metal',x,z),normal);
      }
    }
  }
}

// The narrow service strip stays behind the edge of the hedge.
function meterPair(start,h,front,block,pt,metal,normal){
  const iron='#58574c',pipe=(s,v,w,H,c=iron,d=.042)=>
    block(start+s,h+v,front+.126,w,H,d,c,'metal');
  for(const s of [.067,.568])pipe(s,-.04,.04,.53);
  for(const v of [.195,.44]){
    pipe(.319,v,.51,.039);
    pipe(.307,v-.037,.173,.096,'#396765',.117);
    pipe(.307,v+.059,.152,.04,'#343e3b',.125);
    pipe(.486,v+.032,.022,.057);
    pipe(.486,v+.089,.077,.019,'#806341');
  }
  pipe(.067,.49,.029,.38);
  // A loop of pale hose draped from the riser.
  const point=(v,r)=>pt(start+.067+r*Math.sin(v),h+.235+r*Math.cos(v),front+.218);
  let a=point(0,.205),b=point(0,.174);
  for(let i=1;i<=14;i++){
    const v=i*Math.PI/7,c=point(v,.205),d=point(v,.174);
    metal.quad(a,b,d,c,normal,[[0,0],[0,1],[1,1],[1,0]],[.81,.81,.77]);
    a=c;b=d;
  }
}
