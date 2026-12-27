// 毓正小学. Ground silhouettes follow the two courtyard plan, in metres.
// The entrance, west gallery and gym are the three photographed fronts.
import {RepeatWrapping} from './lib/three.module.min.js';

const chalk='#f2f1e9',rim='#d9d8ce',light='#e7e5da',lintel='#bbb9ac';
const iron='#222d30',gloss='#364144',smoke='#43413d',stone='#9c9a8c';
const shade='#77453c',grout='#5a4038',inside='#968e80',white='#ffffff';
const up=[0,1,0],down=[0,-1,0],pitch=3.68,first=4.4;
const uv=(w=1,h=1,u=0,v=0)=>[[u,v],[u+w,v],[u+w,v+h],[u,v+h]];

// Keep the small-scale mortar, blinds and distant bars mipmapped. The
// columns, recessed glass and main rails remain separate geometry.
function schoolMaterials({cv,mats,rng,tx,tex,night}){
  if(!mats?.white||!cv||!(tx||tex)||mats.yzBrick)return;
  const r=rng(20190901);
  const material=(key,c,roughness,repeat=false)=>{
    const m=mats[key]=mats.white.clone();
    m.map=tex?tex(c,true,repeat):tx(c);
    m.map.anisotropy=4;
    if(repeat)m.map.wrapS=m.map.wrapT=RepeatWrapping;
    m.roughness=roughness;
    return m;
  };
  {
    const [c,g]=cv(1024,512);
    g.fillStyle='#a88a7c';g.fillRect(0,0,1024,512);
    for(let y=0;y<512;y+=16)for(let x=(y%32?-16:0);x<1024;x+=32){
      const k=r()*32-14,t=r()*8;
      g.fillStyle=`rgb(${124+k},${78+k+t},${69+.93*k+t})`;
      g.fillRect(x+.54,y+.45,30.94,14.96);
      g.fillStyle='#54352b72';g.fillRect(x+.75,y+.45,30.5,.92);
      g.fillStyle='#f7cfaf41';g.fillRect(x+.74,y+14.38,30.5,.9);
      for(let i=0;i<15;i++){
        g.fillStyle=i%2?'#ffe9d315':'#250f1517';
        g.fillRect(x+r()*29,y+.7+r()*13,1+r()*3,.7+r());
      }
    }
    const brick=material('yzBrick',c,.95,true);
    brick.envMapIntensity=.77;
    brick.color.set('#dfddda');
  }
  {
    // Six-light classroom windows and four-light gym windows.
    const [c,g]=cv(1536,1024),[mask,h]=cv(1536,1024);
    h.fillStyle='#000';h.fillRect(0,0,1536,1024);
    for(let i=0;i<16;i++){
      const x=i%4*384,y=Math.floor(i/4)*256,cols=i>=12?4:6;
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,384,256);g.clip();
      const grad=g.createLinearGradient(0,0,60,256);
      grad.addColorStop(0,i%3?'#6d9091':'#729098');
      grad.addColorStop(.33,i%3?'#405e62':'#506a6c');
      grad.addColorStop(1,i%2?'#283538':'#243433');
      g.fillStyle=grad;g.fillRect(0,0,384,256);
      for(let j=0;j<cols;j++){
        const x=j*384/cols,w=384/cols;
        g.fillStyle='rgba(7,13,17,'+(r()<.156?.75:r()*.22)+')';
        g.fillRect(x,0,w,256);
        g.fillStyle='rgba(213,244,246,'+(.03+r()*.12)+')';
        g.fillRect(x+2,5,w-4,42);
        if(i>=9&&i<12&&r()<.35){
          g.fillStyle='#172329';g.fillRect(x,58,w,132);
          g.fillStyle='#576e7388';g.fillRect(x+5,61,w-9,114);
          g.fillStyle='#111c1d';g.fillRect(x+6,176,w-11,6);
        }
      }
      if(i<9){
        // Warm and muted curtains with unequal openings.
        const col=['#b7b5a6','#99957d','#859d8c','#b89875','#a19a91'][i%5];
        for(const sign of [-1,1]){
          const span=16+Math.floor(r()*126);
          g.fillStyle=col;g.fillRect(sign===1?384-span:0,65,span,186);
          for(let j=0;j<span;j+=3){
            g.fillStyle='rgba(34,36,30,'+(.2+r()*.33+.15*Math.sin(j*.32))+')';
            g.fillRect(sign===1?384-span+j:j,65,3,186);
          }
        }
      }
      if(i<12){
        g.fillStyle='#1d282a';
        g.fillRect(0,57,384,5);g.fillRect(0,189,384,5);
        g.fillStyle='#142022';
        g.fillRect(0,195,384,4);
        for(let j=0;j<384;j+=9)g.fillRect(j,196,1.35,60);
      }else{
        g.fillStyle='#131e20';
        for(const y of [64,128,192])g.fillRect(0,y,384,4);
      }
      g.fillStyle='#182728';
      for(let j=0;j<=cols;j++)g.fillRect(j*384/cols-2.2,0,4.4,256);
      g.strokeStyle='#94afb238';g.lineWidth=3;g.strokeRect(3,3,378,250);
      g.restore();
      // Source rectangles are in physical pixels. Compact atlases apply
      // the quarter scale only to destination coordinates.
      if([1,4,6,10,14].includes(i)){
        const w=c.width/4,H=c.height/4;
        h.drawImage(c,(i%4)*w,Math.floor(i/4)*H,w,H,x,y,384,256);
      }
    }
    const m=material('yzGlass',c,.48);m.metalness=.09;m.envMapIntensity=.34;
    m.color.set('#b7c6c7');
    if(night){
      m.emissiveMap=tex?tex(mask,true,false):tx(mask);
      m.emissive.set('#ffdeb0');m.emissiveIntensity=0;
      night.push([m,1.34]);
    }
  }
  {
    // Gold raised lettering. One alpha-tested atlas for both inscriptions.
    const [c,g]=cv(1536,384);
    g.textAlign='center';g.textBaseline='middle';
    g.font='900 129px "Kaiti SC","KaiTi","Noto Serif CJK SC","Songti SC",serif';
    const lines=['广州市番禺区毓正小学','智慧毓德善行养正'];
    for(const [line,s] of lines.entries())for(let j=0;j<s.length;j++){
      const x=76.8+j*153.6,y=91+line*192;
      for(const [dx,dy,col] of [[3,6,'#48230d'],[2,4,'#663813'],[1,2,'#aa671e'],[0,0,'#e7a819']]){
        g.fillStyle=col;g.fillText(s[j],x+dx,y+dy);
      }
    }
    const m=material('yzGold',c,.68);
    m.alphaTest=.25;m.alphaToCoverage=true;m.metalness=.48;m.envMapIntensity=.39;
    m.emissiveMap=m.map;m.emissive.set('#f7b420');m.emissiveIntensity=.18;
    night?.push([m,.65,.18]);
  }
}

function facade(env,a,b,base){
  const {buf,lin}=env,[x,z]=a,[X,Z]=b;
  const length=Math.hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length;
  const point=(u,h,v)=>[x+u*dx-v*dz,base+h,z+u*dz+v*dx];
  const normal=(u,v,h=0)=>[u*dx-v*dz,h,u*dz+v*dx];
  const front=normal(0,1);
  const mats=env.mats,colours=new Map();
  const colour=col=>{
    if(typeof col!=='string')return col;
    if(!colours.has(col))colours.set(col,lin(col));
    return colours.get(col);
  };
  const quad=(m,p,n,tex,col,light)=>{
    if(m==='yzGold'&&!mats?.yzGold)return;
    if(m==='yzBrick'&&!mats?.yzBrick){m='plain';col='#9f6b5d'}
    if(m==='yzGlass'&&!mats?.yzGlass){m='white';col='#364e50'}
    buf(m,x,z).quad(...p,n,tex,colour(col),undefined,light);
  };
  function face(l,r,y,Y,v,col,m='plain',map,light){
    if(r===l||y===Y)return;
    quad(m,[point(l,y,v),point(r,y,v),point(r,Y,v),point(l,Y,v)],l<r?front:normal(0,-1),
      map??uv((r-l)/3,(Y-y)/3),col,light);
  }
  function brick(l,r,y,Y,v=0){
    face(l,r,y,Y,v,white,'yzBrick',uv((r-l)/7.04,(Y-y)/2.88,l/7.04,y/2.88),
      [y<.1?.78:1,y<.1?.78:1,1,1]);
  }
  function shelf(l,r,y,v,V,col,m='plain'){
    if(l===r||v===V)return;
    quad(m,[point(l,y,v),point(r,y,v),point(r,y,V),point(l,y,V)],v<V?up:down,
      uv((r-l)/3,Math.abs(V-v)/3),col);
  }
  function end(u,y,Y,v,V,col,m='plain'){
    if(v===V||y===Y)return;
    quad(m,[point(u,y,v),point(u,y,V),point(u,Y,V),point(u,Y,v)],normal(v<V?-1:1,0),
      uv(Math.abs(V-v)/3,(Y-y)/3),col);
  }
  function block(l,r,y,Y,v,V,col,m='plain',back=false){
    face(l,r,y,Y,V,col,m);
    if(back)face(r,l,y,Y,v,col,m);
    shelf(l,r,y,V,v,col,m);shelf(l,r,Y,v,V,col,m);
    end(l,y,Y,v,V,col,m);end(r,y,Y,V,v,col,m);
  }
  function glass(l,r,y,Y,v,kind,light){
    const tile=((kind%16)+16)%16;
    face(l,r,y,Y,v,white,'yzGlass',uv(.246,.246,.002+(tile%4)*.25,.752-.25*Math.floor(tile/4)),light);
  }
  // Cut into an actual brick wall. The sill and jambs return to a
  // recessed aluminium profile so sunlight follows the window reveals.
  function windowBay(l,r,y,Y,v,kind,large=false){
    const d=large?.21:.143;
    shelf(l,r,y,v-d,v,lintel);shelf(l,r,Y,v,v-d,smoke);
    end(l,y,Y,v,v-d,inside);end(r,y,Y,v-d,v,inside);
    glass(l,r,y,Y,v-d,kind,[.93,.93,.74,.78]);
    const rim=large?.093:.054;
    face(l,r,y,y+rim,v-d+.012,iron,'metal');
    face(l,r,Y-rim,Y,v-d+.012,iron,'metal');
    const cols=kind>=12?4:6;
    for(let j=0;j<=cols;j++){
      const u=l+(r-l)*j/cols;
      const a=Math.max(l,u-rim*.45),b=Math.min(r,u+rim*.45);
      if(large)block(a,b,y+rim,Y-rim,v-d+.014,v-d+.093,'#526164','plain');
      else face(a,b,y+rim,Y-rim,v-d+.013,iron,'metal');
    }
    if(large){
      // The court-side gym wall catches a pale reflection across the
      // lower band of the four centre panes, above the opening lights.
      const h=Y-y;
      for(const t of [.25,.5,.75]){
        const z=y+h*t;
        block(l+.022,r-.022,z-.037,z+.037,v-d+.018,v-d+.078,'#536164');
      }
      if(y>5&&y<6)for(let j=0;j<4;j++){
        const a=l+(r-l)*j/4,b=l+(r-l)*(j+1)/4;
        // Four top-hinged opening lights below the transom in the
        // Education Bureau's interior view. The bottom edges project
        // towards the field and catch the sky when seen from the track.
        const x=a+.039,X=b-.039,lo=y+.25*h+.036,hi=y+.5*h-.034;
        const near=v+.258,far=v-d+.069;
        const p=(x,u)=>point(x,lo+(hi-lo)*u,near+(far-near)*u);
        const n=normal(0,.942,.336);
        quad('white',[p(x,0),p(X,0),p(X,1),p(x,1)],n,uv(),j%3?'#779496':'#86989a');
        for(const u of [x,X-.038]){
          quad('metal',[p(u,0),p(u+.038,0),p(u+.038,1),p(u,1)],n,uv(),gloss);
        }
        block(x,X,lo-.044,lo+.016,near-.049,near+.014,iron,'metal',true);
        for(const u of [x,X]){
          quad('metal',[point(u,lo,far-.024),point(u,lo,near),point(u,hi,far),point(u,hi,far-.024)],
            normal(u===x?-1:1,0),uv(),smoke);
        }
      }
    }
  }
  function roof(l,r,y,Y,v=0){
    face(r,l,y,Y,v-.219,lintel);
    shelf(l,r,Y,v-.231,v+.036,lightGrey,'metal');
    face(l,r,Y-.089,Y,v+.036,rim);
  }
  return {base,length,point,front,normal,quad,face,brick,shelf,end,block,glass,windowBay,roof};
}
const lightGrey='#b6b4ac';

function slot(f,l,r,y,Y,cols=2,d=.035){
  const {face,block}=f;
  face(l,r,y,Y,d,iron,'metal');
  const delta=(r-l)/cols;
  for(let j=0;j<cols;j++){
    const a=l+delta*j+.04,b=l+delta*(j+1)-.04;
    face(a,b,y+.052,Y-.054,d+.015,(j%3===1?'#294043':'#425456'),'white');
    if(cols===2)face(a,b,Y-.39,Y-.353,d+.033,iron,'metal');
  }
  block(l-.073,r+.073,Y,Y+.11,d-.04,d+.15,cols>2?chalk:shade);
}

function stairStack(f,l,r,levels,top,stairLeft=false){
  const {brick,face,roof}=f;
  brick(l,r,-1.42,top);
  const w=(r-l)*.49,c=(l+r)/2;
  for(let j=0;j<levels;j++){
    const y=j===0?0:first+(j-1)*pitch;
    if(stairLeft)slot(f,c-.61,c+.61,y+1.04,y+2.87);
    else slot(f,c-w*.73,c+w*.73,y+1.87,y+2.65,9);
    if(j)face(l,r,y+.03,y+.089,.017,grout);
  }
  roof(l,r,first+(levels-1)*pitch,top);
}

// Cap each separate courtyard ring. Stepped wings have independent
// parapets, but abut at the same landing and roof elevation.
function cap(f,depth,y){
  f.shelf(0,f.length,y+.009,-depth,0,'#b2b0aa');
}

function front(f){
  const {point,normal,quad,face,brick,shelf,end,block,windowBay,roof,glass}=f;
  const a=4.9,b=27.12,c=30.43,w=(b-a)/5,deck=first+5*pitch,top=deck+1.87;
  stairStack(f,0,a,6,top,true);
  // The right-hand wall steps forward at the vertical motto.
  brick(b,c,-1.4,top,.206);
  for(const [x,v,V] of [[b,.206,0],[c,0,.206]])end(x,-1.4,top,v,V,shade);
  roof(b,c,deck,top,.206);
  brick(c,39,-1.4,top);
  roof(c,39,deck,top);
  for(let j=0;j<5;j++){
    const y=first+j*pitch;
    face(c,39,y+.05,y+.114,.018,grout);
    face(b,c,y+.05,y+.114,.224,shade);
    slot(f,c+.181,c+5.873,y+1.36,y+2.17,10);
  }
  // Five rows of windows behind a frame of pale pilasters and
  // bronze ventilation louvres in the spandrels.
  const drapes=[[3,7,5,2,4],[2,1,9,6,5],[8,11,10,9,11],[10,9,11,10,9],[9,11,9,10,10]];
  for(let j=0;j<5;j++){
    const y=first+j*pitch,Y=y+pitch;
    for(let i=0;i<5;i++){
      const l=a+w*i,r=l+w;
      windowBay(l,r,y,y+2.481,.014,drapes[j][i]);
      // Offset dark slots in the lower panes of the five-bay façade.
      const open=[[1,3,-1,1,-1],[4,4,1,-1,3],[-1,2,-1,3,4],[2,-1,3,2,-1],[-1,1,-1,4,3]][j][i];
      if(open>=0){
        const L=l+w*open/6+.043,R=L+w/6-.086;
        face(L,R,y+.64,y+1.557,-.101,'#192829','white');
        for(const s of [L,R-.036]){
          quad('metal',[point(s,y+.644,.152),point(s+.036,y+.644,.152),
            point(s+.036,y+1.875,-.088),point(s,y+1.875,-.088)],normal(0,.982,.191),uv(),iron);
        }
        block(L,R,y+.636,y+.686,.097,.158,iron,'metal',true);
      }
      block(l+.13,r-.13,y+.578,y+.634,-.116,.033,iron,'metal',true);
      for(let k=1;k<=3;k++){
        const x=l+k*w/4;
        face(x-.019,x+.019,y+.046,y+.587,.014,iron,'metal');
      }
      face(l,r,y+2.481,Y,0,'#634c44');
      if(j===4)continue;
      for(let k=0;k<7;k++){
        const h=y+2.56+k*.151;
        face(l,r,h,h+.087,.105,'#84665b','metal');
        shelf(l,r,h+.086,.022,.105,'#997e72','metal');
      }
      for(let k=1;k<4;k++){
        const s=l+(r-l)*k/4;
        face(s-.029,s+.029,y+2.5,Y,.117,'#9d897d','metal');
      }
      block(l+.11,r-.11,y+2.435,y+2.573,-.014,.207,chalk);
      if(j<4)block(l+.11,r-.11,Y-.102,Y+.061,-.011,.197,lightGrey);
    }
  }
  // The top row has a deeper fascia carrying the title.
  brick(a,b,deck-.963,top+.317,.235);
  end(a,deck-.963,top+.317,0,.235,shade);
  end(b,deck-.963,top+.317,.235,.201,shade);
  roof(a,b,deck,top+.317,.235);
  for(let j=0;j<=5;j++){
    const u=a+j*w;
    block(u-.153,u+.153,first-.012,deck-.732,-.045,.294,chalk);
    block(u-.18,u+.18,deck-.968,deck-.719,.262,.354,light);
  }
  block(a,b-.019,deck-1.14,deck-.982,-.08,.226,chalk);
  face(a+2.4,b-2.4,deck-.61,deck+1.59,.278,white,'yzGold',uv(1,.5,0,.5));
  for(let j=0;j<8;j++){
    const y=top-2.588-j*1.766-(j>=4?.641:0);
    face(b+.872,c-.872,y,y+1.737,.264,white,'yzGold',uv(.1,.5,j*.1,0));
  }

  // Raised portico. To the right of the orange columns the drive
  // passes all the way to the courtyard behind the teaching wing.
  const step=18.46;
  face(a,b,first-.181,first+.01,.008,light);
  end(a,-.35,first,-.006,-11,rim);
  end(b,-.35,first,-11,0,light);
  shelf(a,b,first-.174,.02,-11,light);
  block(a-.97,b+1.41,first-.63,first+.013,-.03,2.55,chalk);
  block(a-.966,a+.21,-.13,first-.616,0,2.54,chalk);
  block(b-1.23,b+1.403,-.1,first-.614,.137,2.537,light);
  // Chamfered granite steps with pale edge nosings.
  for(let i=0;i<3;i++){
    const y=(i+1)*.153,v=2.97-i*.34;
    block(a+.21,step,i?y-.153:-.27,y,v-.34,v,stone);
    face(a+.21,step,y-.048,y,v+.009,light);
    for(let n=1;n<32;n++){
      const u=a+.21+n*(step-a-.21)/32;
      face(u-.036,u+.036,y-.147,y-.054,v+.01,inside);
    }
  }
  block(a+.222,step,-.32,.459,-10.91,1.942,stone,'plain',true);
  shelf(a+.24,step-.03,.463,-10.91,1.95,'#c0bdb2','pave');
  // Orange cylindrical piers with steel caps and stone plinths.
  for(const u of [9.37,17.53])for(const v of [1.22,-4.46,-9.33]){
    for(const [lo,hi,r,col,m] of [[.453,.86,.821,'#b87e55','plain'],[.86,3.15,.612,'#cf7733','plain'],
        [3.15,first-.15,.628,'#a09d92','metal']]){
      for(let i=0;i<16;i++){
        const t=Math.PI*i/8,T=t+Math.PI/8;
        const p=(a,h)=>point(u+r*Math.cos(a),h,v+r*Math.sin(a));
        quad(m,[p(t,lo),p(T,lo),p(T,hi),p(t,hi)],normal(Math.cos((t+T)/2),Math.sin((t+T)/2)),
          uv(.13,(hi-lo)/3),col,[.74,.74,1,1]);
        if(hi===.86)quad(m,[p(t,hi),p(T,hi),point(u+.612*Math.cos(T),hi,v+.612*Math.sin(T)),
          point(u+.612*Math.cos(t),hi,v+.612*Math.sin(t))],up,uv(),lintel);
      }
    }
  }
  // Flight to the open corridor at the rear of the lobby.
  const rise=(first-.471)/23;
  for(let j=0;j<23;j++){
    const v=-2.25-j*.32,y=.461+j*rise;
    face(10.84,16.34,y,y+rise,v,'#675f56');
    shelf(10.84,16.34,y+rise,v-.32,v,'#898579');
    face(10.84,16.34,y+rise-.031,y+rise,v+.011,stone);
    end(10.84,.46,y+rise,v-.32,v,'#846f63');
    end(16.34,.46,y+rise,v,v-.32,'#846f63');
  }
  face(16.34,10.84,.26,first-.03,-9.61,inside);
  block(10.77,16.41,first-.316,first,-11,-9.63,inside,'plain',true);
  for(const s of [10.86,13.58,16.32]){
    for(const d of [.22,1.05]){
      const p=(u,v,y)=>point(s+u,y+d,v);
      for(const sign of [-1,1]){
        const u=sign*.027,y=sign*.031;
        quad('metal',[p(u,-2.21,.487),p(u,-9.61,first+.075),p(u,-9.61,first+.137),p(u,-2.21,.549)],
          normal(sign,0),uv(),gloss);
        quad('metal',[p(.027,-2.21,.518+y),p(.027,-9.61,first+.106+y),
          p(-.027,-9.61,first+.106+y),p(-.027,-2.21,.518+y)],
          normal(0,.473*sign,.881*sign),uv(),sign===1?stone:gloss);
      }
    }
    for(let j=0;j<12;j++){
      const y=.467+j*(first-.377)/11,v=-2.24-j*7.37/11;
      block(s-.024,s+.024,y-.115,y+1.058,v-.027,v+.027,gloss,'metal',true);
    }
  }
  // A bulletin board faces the lobby, with a stainless rail below.
  end(5.046,1.46,3.367,.293,-4.353,'#824032');
  end(5.061,1.534,3.293,.218,-4.277,'#c9c3ae');
  for(let j=0;j<5;j++){
    const v=-.276-j*.796;
    end(5.084,1.771,2.821,v+.273,v-.402,light);
    for(let k=0;k<6;k++){
      const h=2.591-k*.125;
      end(5.111,h,h+.026,v+.177,v-.306,lintel);
    }
    end(5.079,3.021,3.147,v+.153,v-.31,'#974433');
    block(5.221,5.267,.453,1.284,v-.027,v+.027,gloss,'metal',true);
  }
  block(5.197,5.291,1.249,1.333,-3.932,.021,stone,'metal',true);
  // Recessed glass doors on one side and a service counter opposite.
  face(4.893,10.84,.455,first-.151,-7.541,inside);
  face(5.21,9.95,.46,3.775,-7.48,gloss);
  end(10.823,.465,first-.15,-7.541,-11,inside);
  face(10.828,4.887,-.454,first-.112,-10.985,rim);
  face(27.11,25.621,-.26,first-.146,-10.981,light);
  for(let j=0;j<3;j++){
    const z=-.45-3.45*j;
    end(26.97,.901,3.49,z-2.831,z,iron,'metal');
    for(let k=0;k<4;k++){
      end(26.954,1.001,3.411,z-.657-.69*k,z-.069-.69*k,'#45504e','white');
    }
    block(26.699,27.133,-.167,first-.154,z-3.188,z-2.911,light,'plain',true);
  }
  glass(5.37,9.79,.64,3.48,-7.441,12);
  face(26.07,27.09,.83,1.89,2.579,gloss,'metal');
  block(26.07,26.961,2.162,2.736,2.533,2.587,'#714735');
  for(let j=0;j<3;j++){
    const h=2.281+j*.112;
    face(26.23,26.817,h,h+.028,2.593,'#b1976e','metal');
  }
  for(let j=0;j<6;j++)face(26.11,27.05,.92+.147*j,.977+.147*j,2.606,lintel,'metal');
  for(const v of [-2.15,-6.42]){
    shelf(7.35,8.97,first-.188,v,v-.22,white,'white');
    shelf(21.14,22.76,first-.188,v,v-.22,white,'white');
  }
}

// The aerials show a short white return directly over the entrance
// stair, with the clear span to its north leading into the inner court.
function stairReturn(f,deck){
  const {face,block,end,shelf,glass}=f,a=22.12,b=28.21,d=7.94;
  block(a,b,first-.418,deck+.811,-.215,d,light);
  for(const u of [a+.437,b-.437]){
    block(u-.321,u+.321,-.44,first-.32,d-1.011,d-.37,rim,'plain',true);
  }
  face(a+.48,b-.48,first+.354,deck-.284,d+.032,gloss,'metal');
  for(let j=0;j<5;j++){
    const y=first+j*pitch;
    glass(a+.563,b-.563,y+.776,y+3.077,d+.063,11-j%2);
    block(a+.232,b-.232,y+.036,y+.692,d-.03,d+.226,chalk);
    block(a+.265,b-.265,y+3.098,y+3.706,d-.032,d+.186,light);
    for(const s of [-1,1]){
      const u=s<0?a:b;
      const side=(offset,y,Y,v,V,col)=>end(u+s*offset,y,Y,s<0?v:V,s<0?V:v,col);
      side(.015,y+.037,y+.087,.146,d-.016,lintel);
      side(.031,y+1.114,y+2.851,d-2.477,d-1.186,iron);
      for(const v of [d-2.397,d-1.819]){
        side(.046,y+1.196,y+2.767,v,v+.545,'#446267');
      }
    }
  }
  block(a-.041,b+.041,deck+.733,deck+.915,-.175,d+.165,rim);
  shelf(a+.246,b-.246,deck+.928,.254,d-.255,'#a1a19c');
  block(a+.293,b-.293,deck+.938,deck+1.17,.214,.707,light,'plain',true);
}

function parapet(f,h,level,col='yzBrick'){
  const {brick,face,length:l,roof}=f;
  if(col==='yzBrick')brick(0,l,h,level);
  else face(0,l,h,level,0,col);
  roof(0,l,h,level);
}

// Open classroom galleries. The classroom wall is 1.8 m back from
// the outer beam. Vertical returns carry each end of the projecting rail.
function gallery(f,l,r,n,rows=5,rising=false){
  const {block,end,face,brick,shelf,glass}=f;
  const w=(r-l)/n,depth=1.78;
  const roof=first+rows*pitch;
  for(const [u,s] of [[l,-1],[r,1]])end(u,0,roof,s<0?0:-depth,s<0?-depth:0,inside);
  for(let j=0;j<rows;j++){
    const y=first+j*pitch;
    block(l+.013,r-.013,y-.284,y,-depth,0,chalk);
    face(l,r,y,y+pitch-.284,-depth,'#a39886','plain',undefined,[.58,.62,.44,.42]);
    for(let i=0;i<n;i++){
      const a=l+i*w,b=a+w;
      glass(a+.34,b-1.564,y+.961,y+2.831,-depth+.036,(i+2*j)%12,[.69,.67,.42,.46]);
      face(b-1.383,b-.342,y+.03,y+2.85,-depth+.042,gloss,'metal');
      glass(b-1.284,b-.452,y+1.384,y+2.71,-depth+.071,14);
    }
    brick(l,r,y,y+.804,.024);
    face(r,l,y,y+.804,-.134,inside);
    shelf(l,r,y+.804,-.134,.024,light);
    bars(f,l,r,y+.795,y+1.143,.001);
    block(l,r,y+1.119,y+1.184,-.078,.076,gloss,'metal',true);
  }
  block(l+.013,r-.013,roof-.284,roof,-depth,0,chalk);
  for(let j=0;j<=n;j++){
    const c=l+j*w;
    block(c-.219,c+.219,first-.297,roof-.014,-.311,.217,chalk,'plain',true);
  }
  // Covered recess under the first-floor gallery.
  face(l,r,-1.4,first-.28,-depth,'#a19988');
  for(let i=0;i<n;i++){
    const u=l+w*i;
    // The specialist bar climbs from the lower court to track level.
    // Its ground floor returns to masonry beneath a clerestory.
    if(rising){
      const sill=1.845+.772*i;
      brick(u,u+w,-1.52,sill,-.257);
      face(u,u+w,sill,first-.277,-.253,inside);
      glass(u+.27,u+w-.27,sill+.049,first-.357,-.212,i+1,[.65,.62,.44,.42]);
      block(u+.28,u+w-.28,sill-.088,sill,-.283,-.09,light);
    }else glass(u+.32,u+w-.32,.335,3.28,-depth+.042,i%3+1,[.65,.62,.44,.42]);
    block(u-.209,u+.209,-.24,first-.28,-.52,.19,chalk,'plain',true);
  }
  block(r-.209,r+.209,-.24,first-.28,-.52,.19,chalk,'plain',true);
}

function classes(f,l,r,n,rows=5,rising=false){
  const {block,windowBay,brick,face}=f,w=(r-l)/n;
  for(let j=0;j<=rows;j++){
    const y=j?first+(j-1)*pitch:0,Y=j?y+pitch:first;
    for(let i=0;i<n;i++){
      const a=l+w*i,b=a+w;
      const sill=y+(rising&&!j?[3.387,3.387,2.87,1.68][i]:.967);
      brick(a,b,j?y:-1.37,sill);
      brick(a,a+.434,sill,Y-.528);
      brick(b-.434,b,sill,Y-.528);
      brick(a,b,Y-.528,Y);
      windowBay(a+.434,b-.434,sill,Y-.528,0,(j*4+3*i)%12);
    }
    block(l,r,Y-.612,Y-.456,-.022,.29,chalk);
    face(l,r,Y-.72,Y-.631,.021,shade);
  }
}

function flank(f,levels=6,trim=false){
  const {length:l,block,brick,face}=f,deck=first+(levels-1)*pitch;
  brick(0,l,-1.42,deck);
  if(trim)for(const a of [l*.23,l*.77-1.31]){
    block(a-.483,a+1.793,-.163,deck,-.023,.14,chalk);
    for(let j=1;j<levels;j++){
      const y=first+(j-1)*pitch;
      face(a-.483,a+1.793,y,y+.077,.173,lintel);
    }
  }
  for(let i=0;i<levels;i++){
    const y=i?first+(i-1)*pitch:0;
    slot(f,l*.23,l*.23+1.31,y+.92,y+2.94,2,trim?.16:.035);
    slot(f,l*.77-1.31,l*.77,y+.92,y+2.94,2,trim?.16:.035);
    if(i)face(0,l,y,y+.044,.014,grout);
  }
  block(.13,.81,-.16,deck-.026,-.04,.106,chalk);
  block(l-.81,l-.13,-.16,deck-.026,-.04,.106,chalk);
  parapet(f,deck,deck+1.2);
}

// The brick knee and metal cap continue from one classroom gallery
// to the next. The short uprights are crossed strips, so the rail stays
// solid when viewed along the link without an alpha-tested grille.
function bars(f,l,r,y,Y,v){
  const count=Math.round((r-l)/.151);
  for(let j=0;j<count;j++){
    const x=l+(j+.5)*(r-l)/count;
    f.face(x-.018,x+.018,y,Y,v,gloss,'metal');
    f.end(x,y,Y,v-.018,v+.018,gloss,'metal');
  }
}

// A narrow link on piers along the west wall runs the length of both
// teaching bars and continues to the rear wing over the rising ground.
function link(f,width){
  const {length,face,brick,block}=f;
  width-=.036;
  for(let j=0;j<6;j++){
    const y=first+j*pitch,L=j===0?35:length;
    block(.02,L-.021,y-.281,y,-width,0,rim,'plain',true);
    for(const side of [1,-1]){
      const v=side===1?0:-width;
      // At C3 the east edge meets a solid wall rather than a balcony.
      const ranges=side===1?[[.02,L-.021]]:j===0?[[.02,23.98]]:[[.02,23.98],[35.02,L-.021]];
      for(const [a,b] of ranges){
        const l=side===1?a:b,r=side===1?b:a,h=y+(j===5?1.12:.785);
        brick(l,r,y,h,v+.016*side);
        face(r,l,y,h,v-.138*side,light);
        const c=v-.061*side;
        block(a+.009,b-.009,h-.05,h+.041,c-.125,c+.125,chalk,'plain',true);
        if(j===5)continue;
        bars(f,a,b,h+.036,y+1.157,c);
        block(a,b,y+1.131,y+1.205,c-.061,c+.061,gloss,'metal',true);
      }
    }
  }
  for(let i=0;i<=11;i++){
    const u=.25+i*(length-.5)/11;
    for(const v of [.127,-width+.293])
      block(u-.212,u+.212,-.62,first+pitch*5-.012,v-.42,v,chalk,'plain',true);
  }
}

function hall(faces){
  const [west,south,east,north]=faces;
  const h=17.592,deck=h-.789;
  // Three rows of inset gym glazing, except the west end where a
  // blind band separates four pairs of upper and lower windows.
  for(const [f,isEnd] of [[south,false],[east,true],[west,true]]){
    const {length:l,brick,face,block,windowBay}=f;
    const count=isEnd?4:6,w=(l-1.04)/count;
    brick(0,.52,f===south?5.18:-1.68,h);
    brick(l-.52,l,f===west?5.18:-1.68,h);
    for(let i=0;i<count;i++){
      const a=.52+i*w,b=a+w,u=a+w/2,L=u-1.586,R=u+1.586;
      const groundDoor=!isEnd&&(i===2||i===3),recess=f===south&&i===0||f===west&&i===3;
      if(groundDoor){
        brick(a,b,4.93,5.78);
      }else if(recess){
        brick(a,b,5.18,5.78);
        if(f===south){
          brick(1.49,b,-1.26,5.18,-1.59);
          f.end(b,-1.26,5.18,-1.59,0,shade);
          f.shelf(0,b,5.18,0,-1.59,smoke);
        }else{
          brick(a,l-1.59,-1.26,5.18,-1.49);
          f.end(a,-1.26,5.18,0,-1.49,shade);
          f.shelf(a,l-1.59,5.18,0,-1.49,smoke);
        }
      }else{
        brick(a,b,-1.68,.76);brick(a,L,.76,4.97);brick(R,b,.76,4.97);
        brick(a,b,4.97,5.78);
        windowBay(L,R,.76,4.97,0,12+i%4,true);
      }
      for(let j=0;j<2;j++){
        const y=5.78+j*4.72;
        if(j===0&&isEnd){
          if(recess)brick(L,R,y,y+4.72);
          else face(L,R,y,y+4.72,0,lightGrey);
        }
        else windowBay(L,R,y,y+4.72,0,12+(i+j)%4,true);
        brick(a,L,y,y+4.72);
        brick(R,b,y,y+4.72);
      }
      brick(a,b,15.22,h);
      const sill=isEnd&&recess?10.431:groundDoor||recess?5.632:.638;
      for(const x of [L,R])block(x-.115,x+.115,sill,15.416,-.016,.165,white);
      block(L-.07,R+.07,15.201,15.405,-.013,.156,white);
      block(L-.061,R+.061,sill,sill+.162,-.026,.149,white);
      if(!groundDoor&&!recess)block(L-.04,R+.04,4.956,5.927,-.032,.127,white);
      if(!isEnd)block(L-.04,R+.04,10.104,10.872,-.014,.147,white);
      if(isEnd&&!recess)face(L,R,5.086,10.516,.036,light);
    }
    for(const y of [5.57,10.34,15.81])face(0,l,y,y+.061,.019,shade);
    f.roof(0,l,deck,h);
  }
  // Small service door and a recessed double-height glass foyer.
  const {face,block,glass,brick,point,quad}=south;
  const doorLeft=.52+(south.length-1.04)/3,doorRight=south.length-doorLeft;
  brick(doorLeft,13.06,-.62,4.93);
  brick(20.94,doorRight,-.62,4.93);
  face(13.06,20.94,-.23,4.93,-.3,gloss);
  for(let j=0;j<4;j++){
    const a=13.06+j*1.97;
    glass(a+.069,a+1.9,.158,4.829,-.2,13+j%3);
    if(j<3)block(a+1.9,a+2.04,0,4.84,-.34,-.144,iron,'metal');
  }
  for(const s of [-1,1]){
    const x=17+s*3.97;
    block(x-.08,x+.08,-.33,5,-.36,.036,iron,'metal');
    block(17+s*3.27-.119,17+s*3.27+.119,0,5,-.08,1.45,gloss,'metal',true);
  }
  // Three condensers on the central pier under the foyer awning,
  // and single units mounted either side of the two eastern bays.
  const condenser=(u,y,v)=>{
    block(u-.499,u+.499,y-.053,y+.783,v-.014,v+.062,smoke,'metal',true);
    block(u-.453,u+.453,y,y+.737,v+.026,v+.407,rim);
    const d=v+.425;
    for(let j=0;j<9;j++){
      const h=y+.074+j*.067,r=Math.sqrt(.31*.31-((j-4)*.067)**2);
      face(u-.069-r,u-.069+r,h,h+.063,d,gloss);
      face(u-.069-r,u-.069+r,h+.026,h+.043,d+.008,lintel);
    }
    face(u+.287,u+.415,y+.553,y+.626,d,'#476974');
    for(const x of [u-.326,u+.326])
      block(x-.041,x+.041,y-.068,y+.016,v+.015,v+.426,stone,'metal',true);
  };
  block(16.427,17.573,0,4.813,-.292,.03,smoke,'plain',true);
  for(const y of [1.648,2.674,3.7])condenser(17,y,.039);
  for(const u of [22.394,27.988])condenser(u,1.93,.018);
  block(12.78,21.22,4.783,5.062,-.23,1.94,smoke,'metal');
  face(12.801,21.199,4.941,5.069,1.952,white);
  block(12.61,21.39,-.28,.168,.018,1.74,lightGrey);
  face(2.4,4.26,.133,3.737,-1.566,iron,'metal');
  glass(2.48,4.18,.19,3.62,-1.533,13);
  block(1.478,1.559,-.26,5.14,-1.489,-1.316,shade,'plain',true);
  for(let k=0;k<5;k++){
    const u=13.331+k*1.824;
    face(u-.024,u+.024,.004,.135,1.759,stone);
  }
  // Flat dark perimeter coping around a shallow zinc vault.
  // The north wall returns into D2. Keep the facing portion simple,
  // with only high-level glazing above the service doors.
  north.brick(0,north.length,-1.68,h);
  for(let i=0;i<4;i++){
    const u=.52+(i+.5)*(north.length-1.04)/6;
    for(const y of [5.57,10.34,15.81])north.face(u-2.746,u+2.746,y,y+.061,.019,shade);
    north.block(u-1.523,u+1.523,11.601,15.436,-.013,.211,light);
    north.glass(u-1.383,u+1.383,11.749,15.294,.223,12+i);
  }
  for(const u of [4.582,13.573]){
    north.face(u,u+2.294,.124,3.012,.027,iron,'metal');
    for(const a of [u+.097,u+1.182]){
      north.face(a,a+.989,.182,2.948,.046,smoke,'metal');
      north.face(a+.146,a+.843,1.81,2.736,.079,'#415759','white');
    }
    north.block(u-.203,u+2.491,3.121,3.298,-.016,.954,light);
  }
  north.roof(0,north.length,deck,h);
  cap(south,22,deck);
  const curve=z=>deck+.272+1.662*Math.sin(z/21.2*Math.PI);
  for(let j=0;j<16;j++){
    const v=j*21.2/16,V=(j+1)*21.2/16,y=curve(v),Y=curve(V),m=Y-y,l=Math.hypot(1.325,m);
    const sample=(u,t)=>point(u,curve(t),-.4-t);
    const surface=[sample(.45,v),sample(33.55,v),sample(33.55,V),sample(.45,V)];
    quad('metal',surface,[0,1.325/l,m/l],uv(12,.45),j%4?'#dfdfd9':'#d5d6d0');
    for(const [x,s] of [[.45,-1],[33.55,1]])
      quad('plain',[point(x,deck,-.4-v),point(x,deck,-.4-V),sample(x,V),sample(x,v)],
        [s,0,0],uv(),light);
  }
}

function roofDetail(f,depth,height,units=false){
  const {length:l,block,face}=f;
  // Service routes on the aerials are centred close to the roof ridge.
  for(let i=1;i<Math.ceil(l/5);i++){
    const u=l*i/Math.ceil(l/5);
    f.shelf(u-.018,u+.018,height+.019,-depth+.21,-.211,stone);
  }
  for(const v of [-depth/2-1.26,-depth/2+1.26]){
    block(1.18,l-1.18,height+.012,height+.086,v-.087,v+.087,lintel,'metal',true);
  }
  if(!units)return;
  for(const u of [l*.27,l*.55,l*.68]){
    const v=-depth*.51;
    block(u-.696,u+.696,height,height+.73,v-.517,v+.517,rim,'plain',true);
    face(u-.58,u+.58,height+.111,height+.632,v+.537,gloss,'metal');
    f.shelf(u-.387,u+.387,height+.741,v-.387,v+.387,smoke,'metal');
    for(let j=-3;j<=3;j++)
      f.shelf(u-.391,u+.391,height+.755,v+j*.114-.024,v+j*.114+.024,lintel,'metal');
    for(let j=0;j<5;j++)face(u-.58,u+.58,height+.146+j*.096,height+.187+j*.096,v+.562,lintel,'metal');
  }
}

// Seven rings, with the connecting deck kept separate for the map.
// All are drawn in the same clockwise winding as the source survey.
export function makeYuzhengSchool(env,site){
  const {tops,walls}=env;
  schoolMaterials(env);
  const {classBase,specialBase,gymBase}=site;
  const deck=first+5*pitch,lower=deck-pitch;
  const faces=(key,base,height,floors)=>{
    const p=site[key];
    tops.push({p,lo:base,top:base+height,floors,st:7,name:'毓正小学',yuzhengSchool:key});
    return p.map((a,i)=>{
      const b=p[(i+1)%4];
      walls.push([...a,...b]);
      const f=facade(env,a,b,base);
      // Capture the stepped natural grade outside the paved terraces.
      // Keep the connecting gallery entirely open below its deck.
      if(key!=='L'){
        f.face(0,f.length,9.8-base,-.998,-.052,stone);
        f.face(0,f.length,-1.072,-.784,.015,lightGrey);
      }
      return f;
    });
  };
  const c1=faces('C1',classBase,deck+1.22,6);
  const c2=faces('C2',classBase,deck+2.187,6);
  const c3=faces('C3',classBase,deck+1.22,6);
  const l=faces('L',classBase,deck+1.222,6);
  const d1=faces('D1',specialBase,lower+4.21,5);
  const d2=faces('D2',specialBase,lower+4.19,5);
  const gym=faces('E',gymBase,18.741,3);

  front(c2[2]);
  cap(c2[2],11,deck);
  c2[0].face(11,35,first-.192,deck,-.201,chalk);
  c2[0].face(11,12.878,-1.283,first-.181,0,light);
  c2[0].face(33.976,35,-1.293,first-.174,0,rim);
  for(let j=0;j<5;j++){
    const y=first+j*pitch;
    for(let i=0;i<4;i++){
      const u=11+i*6;
      c2[0].glass(u+.31,u+5.69,y+.828,y+3.107,-.173,(i+2*j)%10);
    }
    c2[0].block(11,35,y-.17,y+.038,-.24,.25,chalk);
  }
  parapet(c2[0],deck,deck+1.359);
  stairReturn(c2[0],deck);
  flank(c2[1]);flank(c2[3],6,true);
  roofDetail(c2[2],11,deck);
  for(const [f,inner,outer] of [[c1,1,3],[c3,3,1]]){
    const gal=f[inner],back=f[outer];
    const a=inner===1?4.03:1.03,b=gal.length-1.03;
    gal.brick(0,a,-1.37,deck);gal.brick(b,gal.length,-1.37,deck);
    gallery(gal,a,b,4);
    parapet(gal,deck,deck+1.22,chalk);
    classes(back,0,back.length,8);
    parapet(back,deck,deck+1.22);
    cap(back,11,deck);
    roofDetail(back,11,deck,true);
  }
  flank(c1[0]);flank(c3[0]);
  // C3 projects seven metres past the end of the main wing.
  c3[2].face(0,7,-1.38,deck+1.2,0,chalk);
  for(let j=0;j<6;j++){
    const y=j===0?0:first+(j-1)*pitch;
    c3[2].face(0,7,y,y+.05,.016,lintel);
    slot(c3[2],.67,2.366,y+.86,y+3.18);
    slot(c3[2],3.54,5.13,y+.86,y+3.18);
  }
  c3[2].roof(0,7,deck,deck+1.2);
  link(l[0],3);

  const west=d2[0];
  west.brick(0,3.24,-1.82,lower+1.18);
  gallery(west,3.24,15.65,3,4,true);
  west.face(3.24,15.65,lower,lower+1.18,0,chalk);
  west.roof(0,15.65,lower,lower+1.18);
  // The offset stair landings are visible between the gym and the
  // west return above the courts.
  west.brick(15.65,24,-1.53,lower+1.99);
  west.roof(15.65,24,lower,lower+1.99);
  for(let j=0;j<5;j++){
    const y=j?first+(j-1)*pitch:0;
    if(j)for(const u of [18.7,21.63])slot(west,u,u+1.017,y+1.39,y+3.017);
    slot(west,16.043,17.18,y+(j?2.994:3.27),y+4.32);
    if(j)west.face(15.65,24,y,y+.054,.021,grout);
  }
  d2[3].brick(10,12,-1.54,lower+1.18);
  d2[3].roof(10,12,lower,lower+1.18);
  classes(d2[2],0,24,4,4,true);
  parapet(d2[2],lower,lower+1.18);
  cap(west,12,lower);
  west.block(16.18,21.18,lower,lower+4.19,-7.86,-1.61,chalk,'plain',true);
  west.face(16.8,20.31,lower+1.881,lower+2.53,-1.586,inside);
  for(const u of [16.607,17.86,19.128]){
    west.face(u,u+1.183,lower+2.068,lower+2.601,-1.542,gloss,'metal');
  }
  for(let j=0;j<5;j++){
    const h=j*3.68;
    west.face(0,3.24,h+.621,h+.684,.014,grout);
  }

  // White western return seen above the court wall.
  const end=d1[0];
  end.brick(0,3.62,-1.428,lower+1.37);
  end.face(3.62,end.length,-1.429,lower+1.18,0,light);
  end.roof(0,3.62,lower,lower+1.37);
  end.roof(3.62,end.length,lower,lower+1.18);
  for(let j=0;j<5;j++){
    const y=j?first+(j-1)*pitch:0;
    slot(end,3.734,5.581,y+1.346,y+2.947,3,.062);
    if(j)end.face(0,10.992,y,y+.061,.019,lintel);
  }
  flank(d1[2],5);
  classes(d1[3],0,d1[3].length,9,4);
  parapet(d1[3],lower,lower+1.18);
  gallery(d1[1],10,41.61,5,4);
  d1[1].brick(41.61,48,-1.26,lower+1.18);
  d1[1].face(10,41.61,lower,lower+1.18,0,chalk);
  d1[1].roof(10,48,lower,lower+1.18);
  for(let i=0;i<5;i++){
    const y=i?first+(i-1)*pitch:0;
    slot(d1[1],42.676,43.99,y+1.23,y+3.05);
    slot(d1[1],45.151,46.464,y+1.23,y+3.05);
  }
  cap(d1[1],11,lower);
  d1[1].block(36.13,46.72,lower,lower+4.21,-10.18,-2.3,chalk,'plain',true);
  d1[1].face(36.61,45.717,lower+.86,lower+1.81,-2.27,inside);
  roofDetail(d1[1],11,lower);
  hall(gym);
}

export {facade as schoolFacade};
