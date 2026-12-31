// Recessed dining rooms along 鸿福路. Eight lit back walls share a small
// atlas. The shopfront carries UVs for the whole room, across door leaves.
import {DoubleSide,MeshStandardMaterial,RepeatWrapping} from './lib/three.module.min.js';

function interior(g,r,style){
  const timber=['#995636','#6f4631','#504639','#805031'][style];
  const fire=['#ffdc95','#fff3d9','#f9f1d2','#fed196'][style];
  const rect=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h)};
  const lamp=(x,y,s)=>{
    const halo=g.createRadialGradient(x,y,s*.15,x,y,s);
    halo.addColorStop(0,'#ffce7190');halo.addColorStop(1,'#ffab4100');
    rect(x-s,y-s,s*2,s*2,halo);
  };
  rect(0,0,768,320,'#241e1a');
  // Pools of light between ceiling beams fall on narrow timber slats.
  rect(0,53,768,211,timber);
  for(let j=0;j<768;j+=8)rect(j,53,2,211,'#241e1a65');
  for(let i=0;i<6;i++){
    const x=64+i*128;
    lamp(x,86,94);rect(x-25,42,50,3,fire);
    for(let j=0;j<8;j++)rect(x-48+j*13,13,9,2,'#403632');
  }
  for(let i=0;i<3;i++){
    const x=14+i*250;
    rect(x,79,233,130,'#342c22');
    if((style+i)%3===1){
      // A backlit menu case with a row of plated dishes.
      for(let k=0;k<3;k++){
        const a=x+8+k*73;
        rect(a,87,69,116,k===1?'#9e4230':'#eee2c7');
        g.fillStyle=k===1?'#fff2cf':'#413633';g.textAlign='center';
        g.font='bold 14px sans-serif';g.fillText(['热食','鲜制','茶饮'][k],a+34,111);
        g.fillStyle='#fff7dd';g.beginPath();g.ellipse(a+34,149,28,21,0,0,Math.PI*2);g.fill();
        for(let m=0;m<25;m++){
          const t=m*2.4,d=Math.sqrt(m/25);
          g.fillStyle=['#d3833e','#753629','#8f9a51','#deaa64'][r()*4|0];
          g.beginPath();g.arc(a+34+Math.sin(t)*19*d,149+Math.cos(t)*13*d,3+r()*5,0,Math.PI*2);g.fill();
        }
        for(let j=0;j<3;j++)rect(a+9,181+j*5,39+r()*14,2,'#62564399');
      }
    }else{
      for(let j=0;j<3;j++){
        const y=117+j*42;
        rect(x+6,y-30,221,30,'#38251f');
        rect(x+6,y-34,221,2,fire);
        for(let k=0;k<17;k++){
          if(r()<.2)continue;
          const u=x+8+k*13,h=10+r()*12;
          rect(u+3,y-h-5,4,h+6,'#b6a27a');
          rect(u,y-h,10,h,['#47644b','#c2955d','#cb652d','#d4cab3'][r()*4|0]);
          rect(u,y-h*.76,10,h*.44,'#f7e8d4a0');rect(u+1,y-h,1,h,'#ffffff47');
        }
        rect(x+4,y,224,5,timber);
      }
    }
  }
  rect(0,210,768,59,'#583a28');rect(0,207,768,4,'#eac188');
  rect(0,216,768,3,'#fcb95c');rect(0,265,768,55,'#352f2a');
  for(let i=0;i<4;i++){
    const x=67+i*193+r()*25, y=58+r()*26;
    rect(x-1,0,2,y,'#222326');
    g.fillStyle=style%2?'#986b43':'#292827';g.beginPath();
    g.moveTo(x-7,y-14);g.lineTo(x+7,y-14);g.lineTo(x+24,y+10);g.lineTo(x-24,y+10);g.fill();
    rect(x-22,y+9,44,4,'#ffefb2');lamp(x,y+12,44);
    // A table, dark plinth and two chair backs below the pendant.
    rect(x-5,239,10,62,'#271e1b');rect(x-40,294,80,5,'#251f1d');
    rect(x-72,233,144,7,'#b08761');rect(x-72,240,144,3,'#3b2c22');
    for(const s of [-1,1]){
      rect(x+s*44-20,250,40,6,'#251d19');
      for(const e of [-1,1])rect(x+s*44+e*16-2,255,4,49,'#211a16');
      rect(x+s*60-3,217,6,39,'#211a16');rect(x+s*24-4,220,8,13,'#fff4d7');
    }
  }
  const shadow=g.createLinearGradient(0,0,0,320);
  shadow.addColorStop(0,'#0e10169c');shadow.addColorStop(.5,'#0e101605');shadow.addColorStop(1,'#0c0c14a0');
  rect(0,0,768,320,shadow);
}

// A glazed arcade, a clothing rail and two other kinds of counter give
// neighbouring windows different vanishing lines and silhouettes.
function display(g,r,style){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const oval=(x,y,w,h,c)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
  };
  const shape=(c,...p)=>{
    g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fill();
  };
  rect(0,0,768,320,'#372f27');
  const light='#fff2c3',ink='#292222';
  if(style===4){
    rect(0,96,768,117,'#beb89f');
    rect(0,175,768,145,'#938471');
    for(let i=0;i<8;i++){
      const x=i*100;
      rect(x,117,90,78,i%2?'#705443':'#412f25');rect(x,106,90,9,light);
      for(let j=0;j<4;j++)rect(x+3+23*j,120,2,72,'#c5bca1');
      rect(x,155,90,3,'#231e1d');
    }
    // Pairs of overhead strips and floor joints in perspective.
    for(const side of [-1,1]){
      g.save();g.translate(384,165);g.scale(side,1);
      for(const x of [65,177]){
        shape(light,x,-67,2.75*x,-172,2.85*x,-172,x+7,-67);
        shape('#c8b798',x,50,x*3,155,x*3+4,155,x+1,50);
      }
      for(const [x,y,w] of [[131,77,25],[246,146,58]]){
        rect(x,-y,w,2*y,'#9e8b75');rect(x,-y,7,2*y,'#f6e1b7');
        rect(x+w-7,-y,7,2*y,'#46392e');rect(x,y-13,w,13,'#46392e');
      }
      g.restore();
    }
    rect(247,49,274,54,ink);rect(249,99,270,2,'#d1b088');
    g.fillStyle=light;g.textAlign='center';g.font='bold 23px sans-serif';g.fillText('↑   服务台    1F',384,78);
  }else if(style===5){
    rect(0,29,768,243,'#e9d9bd');rect(0,259,768,61,'#918372');
    for(const x of [93,627]){
      for(let j=0;j<25;j++)rect(x-80+6*j,29,2,231,'#947859');
    }
    for(const x of [52,426]){
      rect(x,77,276,5,ink);rect(x,79,5,187,ink);rect(x+271,79,5,187,ink);
      for(let k=0;k<12;k++){
        const u=x+215-17*k,y=207+r()*22;
        const c=['#653930','#d29c4a','#7c867b','#423c40','#faf2df'][Math.floor(k/3+r()*.9)];
        rect(u+20,79,2,21,ink);
        shape(c,u,101,u+17,93,u+24,99,u+40,93,u+59,106,u+73,153,u+51,161,u+47,y,u+3,y,u+3,161,u-16,149);
        rect(u+39,103,3,y-105,'#27191738');
      }
    }
    rect(255,247,264,53,'#bd915d');rect(244,240,283,8,'#fff2d6');
    for(let i=0;i<8;i++)rect(280,232-i*7,87+r()*6,7,i%2?'#567679':'#719496');
    for(let i=0;i<9;i++)rect(405,232-i*7,85+r()*6,6,i%2?'#dfaf66':'#f7d38f');
  }else if(style===6){
    rect(0,55,768,169,'#497469');
    for(let x=0;x<768;x+=97){
      rect(x,55,3,169,'#325445');
      rect(x+13,68,74,96,x%2?'#e9e2be':'#cf9547');
      oval(x+50,101,29,25,'#fff7db');oval(x+50,101,21,17,'#7c4d22');
      for(let j=0;j<4;j++)rect(x+25,133+j*6,32+r()*20,3,'#724d37');
    }
    rect(0,218,768,58,'#183433');rect(0,211,768,7,light);
    for(let i=0;i<11;i++){
      const x=40+i*64;
      rect(x,176,34,35,'#815548');rect(x,172,34,5,ink);rect(x+8,183,18,17,'#dbc49d');
      rect(x+9,176,4,30,'#ffffff32');
    }
    for(const x of [153,384,615]){
      rect(x-1,0,2,54,ink);oval(x,55,32,25,light);
      for(let k=-2;k<=2;k++)rect(x-29,54+k*7,58,2,'#996d434d');
    }
  }else{
    // Perforated screen, hanging lanterns and upholstered banquettes.
    rect(0,40,768,210,'#e2b176');
    for(let x=8;x<768;x+=34){
      rect(x,39,6,201,'#784432');
      for(let y=55;y<222;y+=63){
        rect(x,y,34,4,ink);rect(x+9,y+16,18,27,'#854a32');rect(x+13,y+20,10,19,'#fbd090');
      }
    }
    for(const x of [88,293,493,686]){
      rect(x-2,0,4,76,ink);oval(x,96,35,41,'#bc4324');oval(x,96,25,38,'#ff8550');
      for(let i=-3;i<=3;i++)rect(x-31,95+i*9,62,2,'#7d1a1766');
      rect(x-13,56,26,5,ink);rect(x-12,132,24,6,ink);rect(x-3,138,6,22,'#d5973b');
      rect(x-88,177,180,99,'#662b21');rect(x-88,245,180,29,'#8d3726');
      rect(x-31,245,62,66,ink);rect(x-91,233,182,14,'#bf8457');
      for(const u of [-61,42]){rect(x+u,221,12,12,'#ffedc3');oval(x+u+19,228,12,5,'#fbe4bf')}
    }
  }
}

// Upper rooms have a deep unlit ceiling seen obliquely from street
// level. Project the view ray onto its underside. The strips on that
// plane recede as one surface behind all the mullions in each opening.
function upperRooms(night){
  const m=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,
    roughness:.255,metalness:.19,emissive:0xffffff,emissiveIntensity:.078});
  night.push([m,.88,.078]);
  m.onBeforeCompile=s=>{
    const vars='varying vec3 panePos; varying vec3 paneNormal; varying vec2 extent;\n';
    s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      panePos=position; paneNormal=normal; extent=uv;
    `);
    s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 sight=normalize(panePos-cameraPosition);
      vec2 tangent=vec2(paneNormal.z,-paneNormal.x);
      float cosine=abs(dot(sight,paneNormal));
      vec2 slope=vec2(dot(sight.xz,tangent),sight.y)/max(.11,cosine);
      float u=dot(tangent,panePos.xz);
      float gap=max(0.,(1.-extent.y)*5.5);
      float depth=gap/max(.012,slope.y);
      vec2 ceiling=vec2(u+slope.x*depth,depth)/vec2(2.91,2.4);
      float detail=1.-smoothstep(.037,.41,length(fwidth(ceiling)));
      vec2 repeatPos=abs(fract(ceiling)-.5);
      float strip=(1.-smoothstep(.22,.25,repeatPos.x))*(1.-smoothstep(.018,.04,repeatPos.y));
      float interior=1.-smoothstep(7.,8.,depth);
      strip*=detail*interior;
      vec2 image=vec2(u,panePos.y)+slope*79.;
      float cloud=.5+.21*sin(image.x*.039+image.y*.054)+.29*sin(image.x*.021-image.y*.073);
      float sky=smoothstep(34.,62.,image.y);
      vec3 haze=mix(vec3(.058,.137,.139),vec3(.18,.339,.428),sky);
      haze+=vec3(.07,.075,.06)*smoothstep(.48,.91,cloud)*sky;
      float falloff=.54+.46*smoothstep(.0,.09,min(min(extent.x,1.-extent.x),gap*.19));
      float ceilingGrid=detail*interior*smoothstep(.48,.492,max(repeatPos.x,repeatPos.y));
      float shine=.25+.61*pow(1.-cosine,2.);
      vec3 room=diffuseColor.rgb*(.55+.25*extent.y)*(1.-.5*ceilingGrid);
      diffuseColor.rgb=mix(room,haze,shine)*falloff+vec3(.26,.232,.18)*strip;
      totalEmissiveRadiance*=vec3(1.,.80,.47)*(strip+.032+.024*interior)*falloff;
    `);
  };
  m.customProgramCacheKey=()=>'store-upper';
  return m;
}

export function retailMaterials({mats,cv,tx,night,rng}){
  const r=rng(925);
  mats.storeUpper??=upperRooms(night);
  if(!mats.streetWindow){
    const [c,g]=cv(1536,1280);
    for(let i=0;i<8;i++){
      g.save();g.translate(i%2*768,(3-(i>>1))*320);
      g.beginPath();g.rect(0,0,768,320);g.clip();(i<4?interior:display)(g,r,i);g.restore();
    }
    const m=mats.streetWindow=new MeshStandardMaterial({map:tx(c),side:DoubleSide,
      vertexColors:true,metalness:.14,roughness:.19,emissive:0xffffff,emissiveIntensity:.12});
    night.push([m,.94,.12]);
    m.onBeforeCompile=s=>{
      const vars='varying vec3 panePos; varying vec3 paneNormal;\n';
      s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        panePos=position;
        paneNormal=normal;
      `);
      s.fragmentShader=vars+s.fragmentShader.replace('#include <map_fragment>',`
        vec3 view=normalize(panePos-cameraPosition);
        vec2 tangent=vec2(paneNormal.z,-paneNormal.x);
        float cosine=clamp(abs(dot(view,paneNormal)),.06,1.);
        vec2 slope=vec2(dot(view.xz,tangent),view.y)/cosine;
        float unit=floor(vMapUv.x);
        vec2 pos=vec2(fract(vMapUv.x),vMapUv.y);
        vec2 offset=slope*vec2(.18,.32);
        vec2 sides=(step(vec2(0.),offset)-pos)/(offset+vec2(.00001));
        float reach=clamp(min(sides.x,sides.y),0.,1.);
        vec2 pic=pos+offset*reach;
        pic=clamp(pic,vec2(.018,.036),vec2(.982,.964));
        vec2 tile=vec2(mod(unit,2.),floor(unit*.5));
        vec2 scale=vec2(.5,.25);
        vec3 room=textureGrad(map,(pic+tile)*scale,dFdx(vMapUv)*scale,dFdy(vMapUv)*scale).rgb;
        room*=.33+.67*reach;
        float falloff=.65+.35*smoothstep(.0,.08,min(pos.y,1.-pos.y));
        vec2 mirror=vec2(dot(tangent,panePos.xz),panePos.y)+slope*19.;
        float skyline=33.+1.62*sin(.83*mirror.x)+.53*sin(2.1*mirror.x);
        float sky=smoothstep(skyline-.6,skyline+1.3,mirror.y);
        float flank=pow(1.-cosine,3.);
        vec3 reflected=mix(vec3(.046,.103,.099),vec3(.242,.431,.519),sky);
        diffuseColor.rgb*=mix(.49*room,reflected,.47+.49*flank)*falloff;
      `).replace('#include <emissivemap_fragment>',`
        totalEmissiveRadiance*=room*falloff*(1.-flank);
      `);
    };
    m.customProgramCacheKey=()=>'street-window';
  }
  if(!mats.redCourse){
    const [c,g]=cv(512,512);
    g.fillStyle='#b9b4af';g.fillRect(0,0,512,512);
    for(let j=0;j<32;j++)for(let i=-1;i<12;i++){
      const u=(i+(j%2)*.5)*512/12,v=j*16;
      const b=215+Math.floor(r()*39);
      g.fillStyle='rgb('+b+','+(b-5)+','+(b-8)+')';g.fillRect(u,v,41.5,14.8);
      g.fillStyle='#ffedd755';g.fillRect(u,v,41.5,1);
      g.fillStyle='#00000040';g.fillRect(u,v+13.65,41.5,1.2);
    }
    const map=tx(c);map.wrapT=map.wrapS=RepeatWrapping;
    mats.redCourse=new MeshStandardMaterial({map,roughness:.87,vertexColors:true,side:DoubleSide});
  }
}
