// Mid-rise and high-rise elevations from the same ordered rings as the
// detailed renderer. See docs/compact-towers.md for the source photographs.
import {xiaofengSites} from './xiaofeng-site.js';
import {fixtureLight} from './compact-lanterns.js';
import {wallSeed} from './architecture.js';
import {casement,sill,condenserFace} from './facade-detail.js';

const key=t=>t.p.map(([x,z])=>[Math.round(x*100),Math.round(z*100)]).join(' ');
const groups=[
  ['yue',1,7,2.96,'#fffcf4'],['shan',1,7,2.96,'#fafbf7'],
  ['haiqing',1,6,2.95,'#fcfaf4'],['xiaofeng',2,31,3.04,'#f8f7f3']
];
export function towerIndex(D){
  const plans=new Map();
  for(const [kind,st,floors,pitch,paint] of groups){
    if(!D?.[kind])continue;
    for(const s of kind==='xiaofeng'?xiaofengSites:D[kind].sites||[])
      plans.set(key(s),{kind,s,st,floors,pitch,paint});
  }
  return t=>{
    if(t.st!==1&&t.st!==2)return;
    const a=plans.get(key(t));
    if(a&&a.st===t.st&&a.floors===t.floors)return a;
  };
}

// Each wall still takes one quad. U measures bays, V measures floors from
// the level survey datum, including negative coordinates below the plinth.
// The colour alpha packs a wall ID and one of sixteen elevation layouts.
export function towerWall(row,t,i,count,seed,bottom,threshold){
  const levels=row?.kind==='hupan'?undefined:t.floors;
  const floors=levels||Math.max(1,Math.round((t.top-t.lo)/3.2));
  const {kind,s,pitch=(t.top-t.lo)/floors}=row||{};
  const wall=(type,n=count,edge=i,u=0,U=n)=>{
    const id=(wallSeed(seed,edge)&65520)+type;
    // Land the common doors on the slope. Above, the half-landing windows
    // step up the stairwell independently of the apartment floor lines.
    const base=(type===2||type===8)?threshold:t.lo;
    const V=(t.top-t.lo)/pitch,v=(bottom-base)*V/(t.top-base);
    return {id,count:n,uv:[[u,v],[U,v],[U,V],[u,V]]};
  };
  if(!row)return wall(0);
  if(kind==='hupan')return wall(4,i%2?count:Math.max(2,Math.round(s.width/4)));
  if(kind==='yue'||kind==='shan'){
    const j=i%23,entry=(i<23?1:-1)===s.entry;
    // A single curved window wraps the three chords of either corner.
    // The central eight chords span two loggias and sometimes a stair.
    const arc=(type,start,n)=>wall(type,1,i-j+start,(j-start)/n,(j-start+1)/n);
    if(j<3)return arc(4,0,3);
    if(j>=15&&j<18)return arc(4,15,3);
    if(j>=5&&j<13){
      const loggia=s.glazed===false?3:1;
      if(!entry)return arc(loggia,j<9?5:9,4);
      if(j<8||j>=10)return arc(loggia,j<8?5:10,3);
      return arc(2,8,2);
    }
    if(j===3||j===14)return wall(4);
    return wall(j===18||j===22?5:6,1);
  }
  if(kind==='haiqing'){
    // Recessed entry between two casement pairs. Opposite it, a pair of
    // iron-railed balconies. Keep the utility wells narrower than the bays.
    if(i===5||i===9)return wall(7,2,i,...(i===5?[0,2]:[2,0]));
    if(i===7)return wall(8,1);
    if(i===17)return wall(9,2);
    if(i===15||i===19)return wall(7,count);
    return wall([0,4,10,14].includes(i)?10:7,1,i,1,2);
  }
  // Two open galleries between the Xiaofeng tower's vertical piers.
  if(i===0||i===20)return wall(i===0?15:11,4);
  if([8,14,26,32].includes(i))return wall(12,count);
  return wall([9,13,27,31].includes(i)?14:13,1);
}

const roomHash=`
  vec3 p=fract(vec3(room.xyx)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yxz+33.33);
  vec3 chance=fract((p.xxy+p.yxx)*p.zyx);
`;
const occupancy=`
  vec3 bulb=chance.y<.17?vec3(.63,.79,1.):mix(vec3(1.,.38,.12),vec3(1.,.91,.75),chance.y);
  totalEmissiveRadiance*=bulb*step(.67,chance.x)*(.115+.66*chance.z*chance.z);
`;

// Reuse the filtered pane mask. An individual blind in a flat can stop
// partway down a row of lights, without brightening the frame or rail.
// The unwrapped floor and bay keep it fixed across a turn in the wall.
const blinds=`
  float exposure=clamp(lampMask.r*1.4,0.,1.);
  float drop=step(.65,fract(chance.x*5.3+chance.z*3.7))*
    smoothstep(0.,.025,pane.y-.31-.38*chance.y);
  vec3 cloth=mix(vec3(.155,.212,.203),vec3(.378,.343,.275),chance.z);
  diffuseColor.rgb*=1.+exposure*(chance.y*.8-.41);
  diffuseColor.rgb=mix(diffuseColor.rgb,cloth,exposure*drop*.81);
  totalEmissiveRadiance*=1.-drop*.45;
`;

// UV gradients come from the continuous wall coordinates. Derivatives of
// a per-room atlas lookup would select the last mip at every window edge.
const stack=`
  float id=floor(vColor.a*65535.+.5);
  float layoutID=mod(id,16.);
  vec2 cell=floor(vMapUv),pane=fract(vMapUv);
  vec2 room=cell+vec2(mod(floor(id/16.),64.),floor(id/1024.))*vec2(1.739,1.853);
  bool lobby=layoutID==15.&&cell.y==0.&&(cell.x==1.||cell.x==2.);
  if(lobby){
    room.x-=cell.x-1.;
    pane.x=(vMapUv.x-1.)*.5;
  }
  float variant=mod(cell.x+floor(id/16.),4.);
  ${roomHash}
  float glass=step(.63,chance.z);
  float pale=chance.y<.21?4.:5.,iron=chance.y<.14?9.:8.;
  float slot=variant==0.?iron:variant==1.?2.:variant==2.?glass:3.;
  if(layoutID>0.){
    if(layoutID<=6.){
      if(layoutID==1.||layoutID==3.)slot=cell.y>=5.&&layoutID==1.?glass+6.:pale;
      if(layoutID==2.)slot=cell.y==0.?12.:10.;
      if(layoutID==4.)slot=glass;
      if(layoutID==5.)slot=11.;
      if(layoutID==6.)slot=3.;
      if(cell.y>=7.)slot=15.;
    }else if(layoutID<=10.){
      if(layoutID==7.)slot=cell.x==0.?2.:3.;
      if(layoutID==8.)slot=cell.y==0.?12.:10.;
      if(layoutID==9.)slot=iron;
      if(layoutID==10.)slot=chance.z<.25?3.:11.;
      if(cell.y>=6.)slot=15.;
    }else{
      if(layoutID==11.||layoutID==15.)slot=lobby?12.:(cell.x==1.||cell.x==2.?iron:glass);
      if(layoutID==12.)slot=cell.x==0.?glass:cell.x==1.?2.:iron;
      if(layoutID==13.)slot=3.;
      if(layoutID==14.)slot=13.;
      if(cell.y>=31.)slot=15.;
      if(cell.y<5.)diffuseColor.rgb*=vec3(.84,.665,.52);
    }
  }
  if(cell.y<0.){
    slot=14.;
    if(layoutID>=1.&&layoutID<=3.)diffuseColor.rgb*=vec3(1.44,1.6,1.77);
  }
  vec2 corner=vec2(mod(slot,4.),3.-floor(slot*.25));
  if(chance.x<.49&&slot!=11.&&slot!=12.)pane.x=1.-pane.x;
  vec2 uvA=(corner+.016+.968*pane)*.25;
  vec2 gx=dFdx(vMapUv)*.242,gy=dFdy(vMapUv)*.242;
  diffuseColor.rgb*=textureGrad(map,uvA,gx,gy).rgb;
`;

export function compactRooms(m,high){
  m.shareKey=high?'compact-tower-rooms':'compact-home-rooms';
  m.customProgramCacheKey=()=>m.shareKey;
  m.onBeforeCompile=s=>{
    if(high)s.fragmentShader=s.fragmentShader
      .replace('#include <map_fragment>',stack)
      .replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb;')
      .replace('#include <emissivemap_fragment>',`
        vec3 lampMask=textureGrad(emissiveMap,uvA,gx,gy).rgb;
        totalEmissiveRadiance*=lampMask;
        ${occupancy}
        float sky=1.-abs(dot(normal,normalize(vViewPosition)));
        diffuseColor.rgb+=lampMask*vec3(.057,.107,.133)*(.3+sky+chance.y*.54);
        if(slot<10.){ ${blinds} }
      `);
    else s.fragmentShader=s.fragmentShader
      .replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb;')
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float id=floor(vColor.a*65535.+.5);
        vec2 room=floor(vMapUv*vec2(4.,16./3.))+vec2(mod(id,256.),floor(id/256.))*vec2(.739,.853);
        ${roomHash}
        ${fixtureLight} else {
          ${occupancy}
          vec2 pane=fract(vMapUv*vec2(4.,16./3.));
          vec3 lampMask=emissiveColor.rgb;
          ${blinds}
        }
      `);
  };
}

// Sixteen 128 px panels. The second, half-sized sheet masks individual
// panes and balcony objects. Occupancy is selected in the fragment shader.
export function towerPaint(g,lamp){
  const paint=(ctx,x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const box=(...a)=>paint(g,...a),mask=(...a)=>paint(lamp,...a);
  const wash=(x,y,w,h,a,b,ctx=g)=>{
    const f=ctx.createLinearGradient(x,y,x,y+h);
    f.addColorStop(0,a);f.addColorStop(1,b);
    paint(ctx,x,y,w,h,f);
  };
  for(let i=0;i<16;i++){
    g.save();lamp.save();
    for(const ctx of [g,lamp])ctx.translate(i%4*128,Math.floor(i/4)*128);
    const dark=i===8||i===9,pale=i===4||i===5,balcony=dark||pale;
    const screen=i===6||i===7,stair=i===10,service=i===11;
    const door=i===12;
    box(0,0,128,128,i===14?'#ae9781':'#fffefa');
    // Very faint vertical streaks in the render and stone courses at grade.
    for(let j=0;j<48;j++)box((j*37+i*21)%124,0,1+j%5,128,j%3?'#84663407':'#45453e08');
    wash(0,0,128,16,'#362f271f','#483e2700');
    if(i===14){
      for(let y=0;y<128;y+=14){
        box(0,y,128,1,'#38281555');
        for(let x=y%28;x<128;x+=29)box(x,y,1,14,'#302e2c4d');
      }
    }else if(i===15){
      for(let y=3;y<128;y+=32){
        box(0,y,128,3,'#d2d3ce');wash(0,y+3,128,10,'#2825227d','#504b4300');
      }
    }else if(i!==13){
      const w=service?22:i===3||stair?53:door?66:screen?126:balcony?94:i===2?89:118;
      const h=screen?118:door?98:balcony?95:service?50:stair?57:i===3?60:79;
      const x=service?22:(128-w)/2,y=screen?4:door?30:balcony?21:service?36:stair?42:i===3?29:22;
      if(balcony||stair||door){
        box(3,3,122,120,stair?'#a5aa9d':'#7b8178');
        wash(5,7,118,113,'#353d39','#c5c2b4');
        box(5,8,118,8,'#474a3e');
        box(5,16,9,98,'#b3afa5');
        box(115,16,6,98,'#a7aaa4');
      }
      // Blue-green transoms with unevenly closed shades. A broad highlight
      // slopes over the glass but stops at the aluminium frame.
      box(x-3,y-3,w+6,h+6,balcony?'#b6b7ad':'#d8dbd3');
      wash(x,y,w,h,balcony?'#455858':'#93b1b2',balcony?'#202e2d':'#3c575c');
      const n=service||i===3||stair?2:door?4:i===2?3:4;
      for(let j=0;j<n;j++){
        const l=x+w*j/n,r=w/n;
        const dim=(i*3+j)%5===0;
        if(dim)box(l,y,r,h,'#23363547');
        wash(l+1.7,y+2,r-3.4,h-5,dim?'#a8a8a8':'#fff',dim?'#646464':'#bebebe',lamp);
        if((i+j)%4===1){
          for(let t=l+2;t<l+r-1;t+=5){
            box(t,y,4,h,'#d7d4c777');box(t,y,2,h,'#f0efe65c');
          }
        }
        if(j===0||j===2){
          g.beginPath();g.moveTo(l+2,y+h*.42);g.lineTo(l+r*.5,y);
          g.lineTo(l+r*.72,y);g.lineTo(l+2,y+h*.67);
          g.fillStyle='#d5e4e53a';g.fill();
        }
        if(j)box(l-1,y,2,h,door?'#a28a65':'#d1d9d6');
      }
      if(i===1||i===7)for(let t=y+4;t<y+h*.41;t+=4)box(x,t,w,2.5,'#dce1d5ab');
      if(!door)casement(g,x,y,w,h,n,i);
      wash(x,y,w,14,'#16292e90','#07131600');
      box(x,y+h*.24,w,1.8,door?'#c7a978':'#d5dfdb');mask(x,y+h*.24-1,w,4,'#111');
      if(door){
        box(6,18,116,6,'#eee9d8');wash(12,24,104,20,'#141a1666','#0000');
        for(let k of [60,68])box(k,80,2,20,'#dabe88');
      }else if(balcony){
        if(i===4||i===9){
          box(30,23,69,1.5,'#343a3a');
          for(const [a,c] of [[44,'#41667f'],[65,'#f0dec1'],[81,'#936158']]){
            box(a,25,12,24,c);box(a-3,27,18,9,c);mask(a,25,12,24,'#080808');
          }
        }else{
          box(22,94,20,18,'#b3664a');mask(19,79,26,33,'#181818');
          for(let j=0;j<15;j++)box(17+j*2,86-7*Math.sin(j*1.45),5,9,j%2?'#657f42':'#476237');
        }
        box(4,74,120,42,pale?'#bcd6d4aa':'#1a2b3359');
        mask(4,74,120,42,'#1118');
        const rail=pale?'#e7efed':'#363b3b';
        for(let k=6;k<124;k+=pale?29:8){
          box(k,73,2,43,rail);mask(k,73,2,43,'#111');
        }
        box(4,72,120,3,rail);box(4,71,120,1,'#dee9e6');mask(4,72,120,4,'#000');
        box(3,115,122,9,'#f5f5ed');box(3,123,122,3,'#c9c9ba');
      }else if(!screen){
        box(x-5,y+h+2,w+10,4,'#ebece6');
        wash(x-5,y+h+6,w+10,9,'#34392e64','#34392e00');
        sill(g,x-5,y+h+4,w+10,125,i);
        if(i===2){
          for(let k=22;k<108;k+=7)box(k,75,1.7,28,'#485652');
          box(18,74,92,2,'#3f4945');
          box(14,15,100,4,'#f8faf8');
        }
      }
      if(service){
        box(75,65,22,27,'#363b3c5d');
        condenserFace(g,73,61,22,26);
        box(72,87,25,3,'#babdb6');wash(72,90,25,13,'#35373365','#36373300');
      }
    }
    if(!balcony&&!screen&&!door)box(0,125,128,1.4,'#645a543e');
    g.restore();lamp.restore();
  }
}
