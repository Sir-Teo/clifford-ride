// The north elevation from 市广路. The paired fans are on the opposite
// side of the terminal. Here the large canopy hangs from three A-frames.
// Source: 南方+, March 2022, https://www.sohu.com/a/533957177_100116740
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {stationDiamonds} from './transport-sides.js';

// The curtain and both galleries share the same reflected skyline. Use a
// distant plane in each façade's local frame. The observer can pass right
// under the glass without the reflected windows stretching into streaks.
// This is a suggestion of the distant hills and blocks, not surveyed data.
export function stationGlass(night){
  const m=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,
    roughness:.215,metalness:.19,emissive:0xffffff,emissiveIntensity:0});
  night?.push([m,.36]);
  m.shareKey='station-glass';
  m.customProgramCacheKey=()=>'station-glass';
  m.onBeforeCompile=s=>{
    const vars='varying vec3 stationPos; varying vec3 stationNormal; varying vec2 sectionUV;\n';
    s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      stationPos=position; stationNormal=normal; sectionUV=uv;
    `);
    s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 look=normalize(stationPos-cameraPosition);
      vec2 tangent=vec2(stationNormal.z,-stationNormal.x);
      float u=dot(stationPos.xz,tangent);
      float f=abs(dot(look,stationNormal));
      vec2 ray=vec2(dot(look.xz,tangent),look.y)/max(.31,f);
      // Small differences in the mounting angle at each sheet.
      vec2 pane=vec2(u,stationPos.y)/vec2(1.86,1.94);
      float clarity=1.-smoothstep(.12,.7,length(fwidth(pane)));
      vec2 warp=sin(floor(pane)*vec2(42.,59.)+floor(pane.yx))*.46;
      vec2 image=vec2(u,stationPos.y)+ray*93.+warp*clarity;
      float hill=30.+4.*sin(.023*image.x)+1.8*sin(.059*image.x);
      float rise=smoothstep(hill-3.,hill+17.,image.y);
      float block=abs(fract(image.x/64.)-.5);
      float roof=51.+13.*sin(7.*floor(image.x/64.));
      float built=(1.-smoothstep(.255,.285,block))*(1.-smoothstep(roof-1.,roof,image.y));
      vec2 windowUV=image/vec2(3.2,3.24);
      vec2 edges=abs(fract(windowUV)-.5);
      float detail=1.-smoothstep(.14,.59,length(fwidth(windowUV)));
      float rim=detail*smoothstep(.29,.46,max(edges.x,edges.y));
      float cloud=.5+.24*sin(image.x*.039+image.y*.061)+.26*sin(image.x*.022-image.y*.053);
      vec3 haze=mix(vec3(.272,.538,.76),vec3(.09,.257,.575),smoothstep(40.,179.,image.y));
      haze+=vec3(.104,.094,.077)*smoothstep(.52,.89,cloud);
      vec3 vista=mix(vec3(.019,.066,.074),haze,rise);
      vista=mix(vista,mix(vec3(.047,.097,.137),vec3(.165,.225,.253),rim),built*.79);
      // Gallery UVs encode the distance along the crossing and minus
      // its length. Follow the reflection to the wall at the near end.
      if(sectionUV.y<0.){
        float swing=ray.x*sign(tangent.x+tangent.y)+warp.x*.015;
        float tail=step(0.,swing);
        float reach=mix(sectionUV.x,-sectionUV.y-sectionUV.x,tail);
        float depth=reach/max(.026,abs(swing));
        float level=stationPos.y+depth*ray.y;
        float screen=fract(depth/2.19+.058*warp.y);
        float span=length(fwidth(vec2(depth,level)));
        float sharp=1.-smoothstep(.18,1.76,span);
        float trim=1.-smoothstep(.09,.169,abs(screen-.5));
        float edge=1.-smoothstep(.031,.082,abs(fract(level/1.95)-.5));
        vec3 fins=mix(vec3(.176,.286,.412),vec3(.055,.131,.197),smoothstep(6.,24.,depth));
        fins*=1.-sharp*(.52*trim+.27*edge);
        float ceiling=sectionUV.y< -29.?mix(60.6,44.64,tail):mix(54.,60.6,tail);
        float visible=(1.-smoothstep(ceiling-1.,ceiling+.4,level))*
          (1.-smoothstep(29.,41.,depth))*smoothstep(.03,.075,abs(swing));
        float glint=1.-smoothstep(.16,.38,abs(level-37.55));
        fins+=vec3(.22,.282,.317)*glint*sharp;
        // The south crossing ends at the coloured screen on the west
        // face of 7-1. Reflect only the portion between its steel rails.
        if(sectionUV.y< -29.){
          float height=smoothstep(37.4,37.8,level)*(1.-smoothstep(43.25,43.68,level));
          float t=clamp(depth/15.,0.,1.);
          vec3 spectrum=.14+.12*cos(10.6*t+vec3(0.,-2.1,2.1));
          // West catches the coloured screen. East, towards the
          // boarding bays, sees the darker red fins on the 7-1 shops.
          float retail=step(0.,stationNormal.x);
          vec3 mullions=mix(vec3(.025,.042,.059),vec3(.116,.029,.024),
            (1.-smoothstep(.04,.112,abs(fract(depth/1.17)-.5)))*sharp);
          fins=mix(fins,mix(spectrum,mullions,retail),
            height*tail*(1.-smoothstep(13.,16.,depth))*mix(.63,.98,retail));
          // Tall neighbouring blocks shade both mirror bands at
          // their ends. The lower part reads darker near the deck.
          float edgeDistance=min(sectionUV.x,-sectionUV.y-sectionUV.x);
          float sky=.29+.71*smoothstep(1.,10.,edgeDistance);
          vista*=vec3(.61,.69,.73)*sky;
          fins*=.5+.38*sky;
          // The walking deck shades the base of the glass balustrade.
          float base=1.-smoothstep(38.39,38.63,stationPos.y);
          vista*=1.-.38*base;
          fins*=1.-.24*base;
        }
        vista=mix(vista,fins,visible);
      }
      vec3 dye=diffuseColor.rgb;
      float shine=(.48+.24*(1.-f))*smoothstep(.04,.375,dye.b);
      if(sectionUV.y<0.)shine=.85;
      // On the south parapet opposite 7-1 the reflected roof and
      // shop windows sit directly behind the raised white letters.
      if(sectionUV.y>1.5){
        vec2 panelImage=vec2(u,stationPos.y)+ray*34.+warp*.56;
        vec2 frame=abs(fract(panelImage/vec2(2.1,2.45))-.5);
        float seam=smoothstep(.41,.486,max(frame.x,frame.y));
        vec3 opposite=mix(vec3(.074,.127,.155),vec3(.17,.24,.27),seam);
        float roofline=smoothstep(43.45,44.04,panelImage.y);
        vista=mix(opposite,vista,roofline);
        shine=.69;
      }
      // At eye level the tinted doors reflect the closer pavement and
      // trees across the service lane, especially at a grazing angle.
      if(stationPos.y<31.6 && sectionUV.y>=0. && dye.b<.13 && length(tangent)>.95){
        vec2 nearImage=vec2(u,stationPos.y)+ray*18.;
        float road=25.6-1.2*sin(nearImage.x*.046);
        float horizon=smoothstep(road-.35,road+.5,nearImage.y);
        float branch=abs(fract((nearImage.x+.33)/8.)-.5)*8.;
        float stem=1.-smoothstep(.08,.18,branch);
        float canopy=1.-smoothstep(2.23,3.49,length(vec2(branch,nearImage.y-road-5.)));
        vec3 street=mix(vec3(.15,.153,.14),vista,horizon);
        street=mix(street,vec3(.015,.048,.036),max(stem*.83,canopy*.79)*horizon);
        float awning=smoothstep(29.5,31.25,stationPos.y);
        vista=mix(street,vec3(.035,.055,.065),awning);
        shine=.36+.38*(1.-f);
      }
      diffuseColor.rgb=mix(dye,vista,shine*length(tangent));
      float lit=smoothstep(.58,.83,fract(sin(dot(floor(pane),vec2(11.86,8.37)))*37.));
      float shade=1.-smoothstep(.24,.49,abs(fract(pane.y)-.5));
      float lobby=1.-smoothstep(33.,37.,stationPos.y);
      float light=mix(lit*shade*(1.-rise*.87),.087+.19*shade+.241*lit*shade,lobby);
      totalEmissiveRadiance*=vec3(.073,.13,.17)*dye+vec3(.64,.48,.25)*light*clarity;
    `);
  };
  return m;
}

// Measure u from the east corner. At street level we look south, so
// Chinese is to the left of the roundel and English to its right.
const dark='#182733',frame='#243848',steel='#506373',silver='#bccbd0',chalk='#f7f7ee',
  glass='stationGlass',one=[[0,0],[1,0],[1,1],[0,1]],sill=37.55;

function face(env,t){
  const [x,z]=t.p[4],[X,Z]=t.p[5],L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L;
  const yaw=Math.atan2(-s,c);
  const pos=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v];
  const box=(u,y,v,w,h,d,col,m='metal',rz=0)=>env.box(m,...pos(u,y,v),w,h,d,col,yaw,0,rz);
  const panel=(a,b,y,Y,v,col,m='metal')=>env.buf(m,x,z).quad(
    pos(a,y,v),pos(b,y,v),pos(b,Y,v),pos(a,Y,v),[-s,0,c],one,env.lin(col));
  const sign=(u,y,v,w,h,o)=>env.sign('',...pos(u,y,v),yaw,w,h,o);
  const tilt=(a,b,y,Y,v,V,col,m='metal')=>{
    const len=Math.hypot(Y-y,V-v),slope=(Y-y)/len;
    env.buf(m,x,z).quad(pos(a,y,v),pos(b,y,v),pos(b,Y,V),pos(a,Y,V),
      [-s*slope,(v-V)/len,c*slope],one,env.lin(col));
  };
  return {env,t,pos,c,s,box,panel,sign,tilt,L,centre:L/2,top:t.top};
}

// Photographs show four white, unlit poster recesses on each side
// and a pair of projecting sash windows below and beside each fin.
function poster({box,panel},a,b,y,Y){
  const m=(a+b)/2,w=b-a;
  panel(a,b,y,Y,.046,'#dfe4e9','white');
  for(const u of [a,b])box(u,y-.15,.188,.16,Y-y+.3,.39,dark);
  for(const h of [y-.15,Y])box(m,h,.204,w,.15,.36,frame);
  box(m,y-.038,.194,w-.17,.061,.35,silver);
  panel(a+.09,b-.09,Y-.095,Y,.073,'#9babb8');
  // A short loose cable hangs from the header in the empty frames.
  box(m,Y-2.98,.108,.034,2.86,.031,'#909ea6','metal',.032);
  box(m-.075,Y-4.17,.108,.034,1.21,.032,'#909ea6','metal',-.049);
}

function wing(wall,start,end){
  const {panel,box,top,tilt}=wall;
  const step=(end-start)/25,pitch=(top-sill)/12;
  const u=i=>start+step*i,h=j=>sill+pitch*j;
  panel(start,end,sill,top,0,dark);
  const tones=['#85a8c0','#7fa5c2','#81a5c0','#80a6bc','#779db6'];
  for(let i=0;i<25;i++){
    const a=u(i)+.023,b=u(i+1)-.023,k=(i+2)%5;
    for(let j=0;j<12;j++){
      if(i>=3&&i<21&&k<3&&j>=3&&j<9)continue;
      const col=tones[(3*i+j*j+i*j)%tones.length];
      const open=k>=3&&(j===1||j===4||j===7&&(i+1)%3);
      const y=h(j)+.029,Y=h(j+1)-.029;
      if(open){
        panel(a,b,y,Y,.094,frame);
        panel(a,b,y+.071,Y-1.081,.115,col,glass);
        tilt(a,b,Y-1.02,Y,.524,.124,'#9bbace',glass);
        box((a+b)/2,Y-1.06,.52,b-a,.059,.056,steel);
      }else panel(a,b,y,Y,.105,j===0?'#638295':col,glass);
    }
  }
  for(let i=0;i<4;i++)poster(wall,u(3+5*i),u(6+5*i),h(3),h(9));
  for(let j=0;j<5;j++){
    const a=u(2+5*j);
    box(a,sill-.066,.285,.247,top-sill+.564,.65,dark);
    box(a,sill,.616,.063,top-sill+.46,.035,steel);
  }
  box((start+end)/2,sill-.181,.233,end-start,.18,.59,frame);
}

// The leaf at street level is backed by a dark second row of pillars
// on the east side and mirrored panels beside the west entrance.
function base(wall,start,end,east){
  const {box,panel,env,pos}=wall,n=6,bay=(end-start)/n;
  const y=east?30.65:31.54;
  panel(start,end,20,sill,0,'#141e27');
  for(let i=0;i<n;i++){
    const a=start+i*bay,b=a+bay;
    for(let j=0;j<5;j++)panel(a+(j+.012)*bay/5,a+(j+.988)*bay/5,20,y,.039,
      j%2?'#203544':'#1b3343',glass);
    const [x,,z]=pos((a+b)/2,0,0),eye=env.ground(x,z)+1.24;
    box((a+b)/2,eye,.089,bay,.044,.057,silver);
    box((a+b)/2,eye+1.46,.108,bay,.128,.157,frame);
    box((a+b)/2,y-.77,.09,bay,.06,.099,steel);
    for(const d of [-1,1])box(a+.6*bay+d*.115,eye-.44,.158,.04,.65,.06,silver);
    // Pair of narrow framed door leaves. The upper return is set
    // forward of the glass. A waist-high strip runs across both leaves.
    const mid=a+.6*bay;
    for(const x of [mid-1.23,mid,mid+1.23])
      panel(x-.028,x+.028,eye-1.25,eye+1.48,.12,'#5a707c');
    panel(mid-1.23,mid+1.23,eye-1.209,eye-1.087,.128,'#869296');
    panel(mid-1.26,mid+1.26,eye+1.39,eye+1.45,.189,'#9fabb2');
    for(const d of [-1,1]){
      const x=mid+d*.636;
      panel(x-.34,x+.34,eye-.068,eye+.105,.136,'#547282');
      panel(x-.287,x+.287,eye-.023,eye+.05,.142,'#dbe3e3');
      for(const h of [eye-.44,eye+.191])
        panel(mid+d*.115-.046,mid+d*.115+.046,h,h+.036,.165,'#d4d8db');
    }
    if(east){
      panel(a,b,y+1.36,sill-.135,.057,'#1d2b36');
      panel(a,b,y+1.42,y+2.09,.09,'#476074',glass);
      box((a+b)/2,y+2.11,.115,bay,.084,.157,silver);
      for(const u of [a+1.4,b-1.4])box(u,36.6,.092,1.169,.042,.122,'#e9e5ca','white');
    }else for(let j=0;j<4;j++)panel(a+(j+.019)*bay/4,a+(j+.981)*bay/4,y+1.37,sill-.12,
      .064,j%2?'#375667':'#344e64',glass);
    box(a+.46,20,.113,.921,sill-20,.376,'#2a3842');
    box(a+.46,y-2.41,.322,.151,.78,.05,'#e6ebe5','white');
  }
  const L=end-start,m=(start+end)/2;
  box(m,y+.22,.163,L,1.31,.43,'#e5ebef','white');
  box(m,y+.144,.152,L,.082,.58,frame);
  box(m,y,.985,L,.086,2.24,'#cddbe1',glass);
  box(m,y-.096,2.116,L,.146,.107,steel);
  const seg=L/32;
  for(let j=0;j<32;j++){
    const a=start+seg*(j+.5);
    box(a,y-.128,1.169,.079,.123,2.16,frame);
    box(a,y+.88,.396,Math.hypot(seg,1.217),.028,.02,'#96a8b6','metal',Math.atan2(j%2?1.217:-1.217,seg));
  }
}

function entrance({env,pos,box,panel,sign,centre:u}){
  const w=20,a=u-w/2,b=u+w/2;
  panel(a,b,20,sill,-.64,dark);
  for(let i=0;i<10;i++){
    const left=a+i*2;
    panel(left+.04,left+1.96,20,31.59,-.529,i%4?'#244359':'#1a303c',glass);
    panel(left+.04,left+1.96,31.6,34.02,.28,'#82a6b7',glass);
    box(left+1,34.059,-.01,1.92,.292,.81,frame);
    box(left+1,36.71,.094,.92,.078,.14,'#e4d8bf','white');
  }
  for(const v of [-1,1]){
    box(u+v*9.48,20,-.121,1.067,sill-20,1.562,frame);
    box(u+v*4.671,20,-.124,.922,11.5,1.331,'#273540');
    for(const k of [9.48,4.671])box(u+v*k,28.43,.696,.184,.958,.15,'#f3ece0','white');
  }
  const landing=(u,v)=>{
    const [x,,z]=pos(u,0,v);
    return [x,env.ground(x,z)+.09,z];
  };
  for(let i=-4;i<4;i++){
    const x=u+i*2,[X,,Z]=pos(x,0,0),y=env.ground(X,Z)+.088;
    env.buf('white',X,Z).quad(landing(x,-.53),landing(x+2,-.53),landing(x+2,.44),
      landing(x,.44),[0,1,0],one,env.lin('#c3c1b6'));
    box(x+1,y+2.83,-.453,2.006,.134,.142,silver);
    box(x+1,y+1.236,-.45,2.006,.042,.063,'#bec8d1');
    if(i%2===0){
      box(x+2,y+.823,-.408,.146,.682,.217,steel);
      for(const k of [-1,1])box(x+2+k*.118,y+.757,-.316,.042,.742,.063,silver);
    }
  }

  box(u,31.27,-.069,w,.323,1.341,frame);
  box(u,31.57,.084,w-.469,2.48,.21,dark);
  box(u,32.47,.532,14.7,.076,.083,chalk,'stationEnamel');
  sign(u,33.22,.587,14.46,1.54,{draw:letters('祈福交通中心',{},78),glow:1.3,day:.31});
  sign(u,31.99,.587,14.3,.92,{draw:letters('CLIFFORD TRAFFIC CENTER'),glow:1.3,day:.31});
  // The glass canopy and the dark hangers above cross the centre bay.
  box(u,37.213,1.994,w+.52,.125,4.77,'#8299a4',glass);
  for(let j=0;j<=10;j++)box(a-.16+j*2.032,37.025,2.013,.137,.224,4.86,frame);
  for(let j=0;j<5;j++)box(u,36.94,.36+j*1.006,w+.501,.21,.102,steel);
  for(const j of [-1,0,1])box(u+6.24*j,41.67,-.482,.216,.216,.294,steel);
  for(let j=0;j<3;j++)for(const d of [-1,1]){
    const x=u+(j-1)*6.24+d*1.56;
    const p=[x+d*1.56,37.311,4.155],q=[x-d*1.56,41.794,-.55];
    const [X,y,Z]=pos(...p),[A,Y,B]=pos(...q);
    const l=Math.hypot(X-A,y-Y,Z-B);
    env.box('metal',(A+X)/2,(y+Y)/2-.048,(Z+B)/2,.096,.096,l,dark,
      Math.atan2(X-A,Z-B),Math.asin((Y-y)/l),0);
  }
}

function letters(text,colors={},spacing=.85){
  return (g,w,h)=>{
    const chars=[...text];
    g.save();
    g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';
    g.font='900 100px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    const spans=chars.map(c=>g.measureText(c).width+spacing);
    g.scale(w/spans.reduce((x,y)=>x+y),h/116);
    let x=0;
    for(const [i,ch] of chars.entries()){
      const mid=x+spans[i]/2;
      g.fillStyle='#3d4c5a';g.strokeStyle='#233141';g.lineWidth=2.7;
      g.strokeText(ch,mid+1.3,64);g.fillText(ch,mid+1.3,64);
      g.fillStyle=colors[i]||'#fffef9';
      g.fillText(ch,mid,61);
      x+=spans[i];
    }
    g.restore();
  };
}

// The photographed ads are time-sensitive. Retain the navy banner,
// bright lettering and parcel motif without 2022 leasing claims.
function eventBanner(g,w,h){
  g.save();g.scale(w/480,h/800);
  const shade=g.createLinearGradient(0,0,410,790);
  shade.addColorStop(0,'#304460');shade.addColorStop(.58,'#122448');shade.addColorStop(1,'#201440');
  g.fillStyle=shade;g.fillRect(0,0,480,800);
  g.strokeStyle='#d6d8e4';g.lineWidth=4;g.strokeRect(10,10,460,780);
  g.textAlign='center';g.textBaseline='middle';
  g.font='bold 24px sans-serif';g.fillStyle='#d8dde8';
  g.fillText('CLIFFORD WONDERLAND',240,73);
  g.font='bold 57px "Noto Sans SC",sans-serif';g.fillStyle='#ffe25b';
  g.fillText('祈福缤纷世界 II',240,157,424);
  const hues=['#f18442','#de426b','#8446c6','#13a69a','#3281dd','#93cf30','#ffcb33'];
  for(let i=0;i<50;i++){
    const d=i*2.4,r=91+(i*49)%111;
    g.fillStyle=hues[i%7];g.beginPath();g.arc(240+Math.cos(d)*r,446+Math.sin(d)*r,3+i%11,0,2*Math.PI);g.fill();
  }
  g.translate(238,488);g.rotate(-.19);
  for(let i=0;i<7;i++){
    g.fillStyle=hues[(i+2)%7];g.fillRect(38*i-133,-109,39,226);
    g.fillStyle='#13142c42';g.fillRect(38*i-133,-109,39,31);
  }
  g.fillStyle='#ffbc35';g.fillRect(-151,-130,302,39);g.fillRect(-18,-135,36,252);
  g.fillStyle='#fff4a2';g.fillRect(-18,-135,12,252);
  for(const dir of [-1,1]){
    g.beginPath();g.moveTo(0,-124);g.quadraticCurveTo(75*dir,-247,98*dir,-180);
    g.quadraticCurveTo(117*dir,-132,0,-124);g.lineWidth=21;g.strokeStyle='#eb326c';g.stroke();
  }
  g.restore();
}

// Opaque coloured faces with concealed illumination at dusk. The sides
// stay dark to preserve the cut-outs between the separate blades.
function enamel(night){
  const m=new MeshStandardMaterial({vertexColors:true,roughness:.447,metalness:.04,
    side:DoubleSide,emissive:0xffffff,emissiveIntensity:0});
  m.shareKey='station-enamel';
  m.customProgramCacheKey=()=>'station-enamel';
  m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n totalEmissiveRadiance*=diffuseColor.rgb;');
  };
  night?.push([m,1.07,.071]);
  return m;
}

function crest(wall){
  const {env,pos,box,centre:u,top,sign,c,s}=wall;
  const r=5.03,y=top-1.757;
  // Narrow steel framework visible through the coloured blades.
  for(let j=-3;j<=3;j++){
    const h=Math.sqrt(r*r-1.35*1.35*j*j);
    box(u+1.35*j,y-h,.78,.084,h*2,.112,frame);
    box(u,y+1.35*j,.862,h*2,.072,.091,frame);
    for(const k of [-2.19,1.04])box(u+1.35*j,y+k,.086,.107,.122,1.484,dark);
  }
  const tones=['#ef5431','#814c9c','#0659cc','#08c6bc','#61d431','#ffce1f','#ff7f33','#dc4170'];
  // Each blade follows a shallow arc that flattens at the rim.
  // Subdivide across the blade as well as around the circumference.
  const point=(x,h,d)=>pos(u+r*x,y+r*(h+.071*(1-x*x-h*h)),d);
  const normal=[-s,0,c],front=env.buf('stationEnamel',...wall.t.p[4]);
  const rim=env.buf('metal',...wall.t.p[4]);
  const side=h=>Math.sqrt(1-h*h);
  const cut=h=>.5-Math.sqrt(.8836-h*h);
  for(let k=0;k<8;k++){
    const a=-.998+k*.25,b=-.804+k*.25+(k===7?.052:0);
    const color=env.lin(tones[k]),border=color.map(n=>n*.52);
    const left=h=>-side(h),right=h=>side(h);
    const arcs=(k===0||k===7)?[[left,right]]:[[left,h=>cut(h)-.012],[h=>cut(h)+.012,right]];
    const angle=i=>Math.sin(Math.asin(a)+(Math.asin(b)-Math.asin(a))*i/8);
    for(const [lo,hi] of arcs){
      const x=(h,j)=>lo(h)+(hi(h)-lo(h))*j/4;
      const at=(h,j,d=1.26)=>point(x(h,j),h,d);
      for(let i=0;i<8;i++){
        const h=angle(i),H=angle(i+1);
        for(let j=0;j<4;j++)front.quad(at(h,j),at(h,j+1),at(H,j+1),at(H,j),normal,one,color);
        for(const j of [0,4]){
          const p=x(h,j),q=x(H,j),m=(j?1:-1)/Math.hypot(H-h,q-p);
          rim.quad(at(h,j,1.024),at(h,j),at(H,j),at(H,j,1.024),
            [c*m*(H-h),(p-q)*m,s*m*(H-h)],one,border);
        }
      }
      for(const h of [a,b])for(let j=0;j<4;j++)
        rim.quad(at(h,j,1.024),at(h,j+1,1.024),at(h,j+1),at(h,j),[0,h===a?-1:1,0],one,border);
    }
  }
  const Y=top-1.66;
  for(const dir of [-1,1]){
    const d=u+dir*21.4,w=22.97;
    for(let j=0;j<4;j++)box(d,Y-2.04+j*1.35,.804,w,.081,.108,frame);
    for(let j=-6;j<=6;j++)box(d+1.88*j,Y-2.091,.672,.088,4.212,.13,dark);
    for(let j=-2;j<=2;j++)box(d+4.27*j,Y-.63,.316,.126,.114,.66,dark);
  }
  sign(u-21.4,Y,1.034,23.46,4.83,{draw:letters('祈福缤纷世界'),glow:1.09,day:.29});
  sign(u+19.66,Y+1,1.034,19.31,3.47,{draw:letters('CLIFFORD',{5:'#e52c6e',7:'#f0803e'}),glow:1.12,day:.24});
  sign(u+19.66,Y-1.224,1.034,19.28,2.58,{draw:letters('WONDERLAND',
    {1:'#6cd33d',3:'#1282cc',9:'#0bc4ae'}),glow:1.12,day:.24});
  for(const j of [-1,1]){
    box(u+31.37+j*.675,Y-1.99,1.022,.582,4.197,.165,chalk,'stationEnamel');
    for(const k of [-1,1])box(u+31.37+j*.675,Y-.133+k*2.071,1.045,1.28,.276,.16,chalk,'stationEnamel');
  }
}

function atrium({centre:u,panel,top,box}){
  panel(u-10,u+10,sill,top,-.696,dark);
  const h=(top-sill)/12;
  for(let i=0;i<10;i++)for(let j=0;j<12;j++){
    const left=u-10+i*2,low=sill+j*h;
    panel(left+.028,left+1.972,low+.032,low+h-.031,-.579,
      j%4===1?'#73a4bb':'#437691',glass);
  }
  for(const k of [-1,1])box(u+9.919*k,sill,-.283,.191,top-sill,.915,dark);
  box(u,sill+.128,.012,20,.176,1.556,frame);
}

export function makeTransportNorth(env,t){
  const wall=face(env,t),{L,centre,box,panel,top}=wall;
  env.mats.stationGlass??=stationGlass(env.night);
  env.mats.stationEnamel??=enamel(env.night);
  const end=11.8;
  for(const [a,b,east] of [[0,centre-10,true],[centre+10,L,false]])base(wall,a,b,east);
  for(const [a,b] of [[end,centre-10],[centre+10,L-end]])wing(wall,a,b);
  for(const [a,b] of [[0,end],[L-end,L]]){
    stationDiamonds(env,t.p[4],t.p[5],a,b,sill,top-.23,.09);
    panel(a,b,top-.23,top,0,frame);
    const middle=(a+b)/2;
    box(middle,39.11,.199,8.15,13.55,.198,dark);
    wall.sign(middle,45.88,.318,8.04,13.43,{bg:'#213454',draw:eventBanner,day:.035,glow:.43});
    box((a+b)/2,sill-.119,.178,b-a,.148,.435,silver);
  }
  box(centre,top-.189,-.337,L,.189,1.021,frame);
  box(centre,top-.068,.141,L,.068,.217,silver);
  box(centre,top-.918,-.728,L,.793,.182,'#96a5ae');
  entrance(wall);
  atrium(wall);
  crest(wall);
}
