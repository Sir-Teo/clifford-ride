// Lower Elementary gymnasium. The two photographs in the bilingual
// elementary gallery look toward a basket and down onto the stage.
// These are room-local coordinates. Dimensions are visual estimates.
import {MeshPhongMaterial,DoubleSide,RepeatWrapping,NoColorSpace} from './lib/three.module.min.js';

export const gymViews=[
  [-9.18,1.45,-7.15,119,1.4,50],
  [0,5.3,10.65,0,-13,42],
  [10.38,1.63,1.99,49,22,62],
  [-6.28,1.83,-5.11,57,-3,61],
  [11.93,1.84,7.75,308,6,57]
];

const ivory='#e4e4de',steel='#7c858b',frame='#cacaca',teal='#1b5152',dark='#183431';
const half=16.55,depth=11.4,eaves=11.36,stage=5.42;
const jamb=.945,lintel=2.4;
export function gymExit(x,z){
  // Walk out past the stored standards, stage steps and mobile baskets.
  const a=Math.abs(x),side=Math.sign(x);
  if(a>16&&Math.abs(z)>10.29)return [side*15.9,z];
  if(z< -9.82&&x< -12.12&&x> -12.42)return [-12.6,z];
  if(z< -9.7&&a<7.14)return [side*7.34,z];
  if(z< -8.57)return [x,-8.38];
  if(z<.84&&a>14)return [side*13.8,z];
  // Keep in front of the benches while approaching the centre line.
  if(a>2.24&&z>8.78)return [x,8.6];
  if(z<8.46)return [0,8.62];
  if(a>.56)return z>10.68?[x,10.48]:[0,z];
}
const rand=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const white='#faf6d5',blue='#394f57',red='#974337';

// The school's entrance under a cloud bank, painted for the back of
// the stage. This shares one texture with the wall banners and flag.
function banners(g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const poly=(c,...p)=>{
    g.fillStyle=c;g.beginPath();
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fill();
  };
  const line=(x,y,X,Y,w,c)=>{
    g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
  };
  const random=rand(192);
  const sky=g.createLinearGradient(0,0,0,206);
  sky.addColorStop(0,'#136da8');sky.addColorStop(.78,'#82c8ef');sky.addColorStop(1,'#eff5f5');
  rect(0,0,512,218,sky);
  for(const [x,y,w,h] of [[158,65,95,27],[391,61,48,12],[420,126,105,13],[74,119,22,5],[206,97,13,4],[349,27,24,5]]){
    for(let i=0;i<330;i++){
      const u=random()*2-1,t=(random()*1.6-.63)*(1-u*u)+.16*Math.sin(7*u);
      g.fillStyle=t>.12?'#d4e5ed27':'#ffffff49';g.beginPath();
      g.ellipse(x+u*w,y+h*t,w*(.035+.12*random()),(.127+.36*random())*h,0,0,Math.PI*2);g.fill();
    }
  }
  rect(0,188,512,30,'#c8c9bf');
  for(const s of [-1,1]){
    g.save();g.translate(256,0);g.scale(s,1);
    for(let i=0;i<15;i++){
      const x=83+i*12.5,y=143+i*.74;
      rect(x,y,14,189-y,'#faf5ee');
      rect(x,y,14,2,'#acb4b4');
      for(let j=0;j<3;j++)rect(x+3,y+4+j*10,8,6,'#819eac');
    }
    rect(112,150,13,39,'#cbc8c0');
    rect(0,160,140,30,'#71888c');
    for(let i=0;i<24;i++)rect(i*6,167,1.1,26,'#b5c8c5');
    for(let i of [15,44,76,109,131]){
      rect(i,162,8,30,'#eee8db');rect(i-1,164,10,3,'#c9c8c1');
    }
    rect(0,192,130,4,'#eae7de');
    for(let i=0;i<176;i++){
      const x=random()*256;
      if(x<24||x>109&&x<153)continue;
      rect(x,190-6*random(),4,9,random()>.55?'#37544a':'#567155');
    }
    for(let i=0;i<7;i++)rect(0,194+3*i,114+i*3,2,i%2?'#d9d8d1':'#a8aaac');
    g.restore();
  }
  rect(97,153,318,12,'#eae9e4');rect(97,164,318,3,'#999d9d');
  for(const [a,y,b,c] of [[144,119,163,'#faf8f1'],[131,124,158,'#b8bcb8'],[124,127,158,'#f2f0eb'],[85,135,156,'#a8b4bd'],[63,139,155,'#71a4bd']])
    poly(c,256-a,b,256,y,256+a,b);
  rect(97,157,318,6,'#eeece3');g.textAlign='center';
  g.fillStyle='#495966';g.font='bold 8px sans-serif';g.fillText('祈福英语实验学校   CLIFFORD SCHOOL',256,163);
  // Three turquoise motto strips with gold raised lettering.
  for(const [y,words] of [[222,[['毅 力','PERSISTENCE'],['协 作','TEAM WORK']]],
    [284,[['运 动','EXERCISE'],['健 康','HEALTH'],['快 乐','HAPPINESS']]],
    [346,[['让 运 动 成 为 习 惯','MAKE EXERCISE A HABIT']]]]){
    const grad=g.createLinearGradient(0,y,0,y+58);
    grad.addColorStop(0,'#73b7bc');grad.addColorStop(.5,'#95cbd0');grad.addColorStop(1,'#79b1b4');
    rect(0,y,512,58,grad);
    for(let i=-1;i<13;i++){
      const x=i*48;
      poly(i%2?'#ffffff20':'#12647e2d',x,y,x+48,y,x+24,y+29,x+48,y+58,x,y+58,x-24,y+29);
    }
    for(const [i,[a,b]] of words.entries()){
      const x=512*(i+.5)/words.length;
      for(const j of [2,0]){
        g.fillStyle=j?'#364748':'#ffeda1';
        g.font='bold 31px sans-serif';g.fillText(a,x+j,y+32+j);
        g.font='bold 15px sans-serif';g.fillText(b,x+j,y+51+j);
      }
    }
  }
  // Alternating sprint, jump and ball-sport panels over the pads.
  for(let i=0;i<4;i++){
    const x=128*i,back=g.createLinearGradient(x,0,x+128,0);
    const edge=['#153875','#cf8262','#24786e','#da7c43'][i];
    back.addColorStop(0,edge);back.addColorStop(.52,['#3376b2','#f2ce6c','#c0c989','#f7c258'][i]);back.addColorStop(1,edge);
    rect(x,410,128,50,back);
    for(let a=0;a<30;a++)rect(x+random()*126,410+random()*49,1,1,'#fffffe80');
    for(const j of [-1,0,1]){
      g.save();g.translate(x+64+43*j,436);g.scale(j===1?-.79:.79,.9);
      const ink=j?['#d7bb7c','#c06041','#e2e9c3','#ae4b31'][i]:['#aeddec','#177571','#ad3637','#27487a'][i];
      const p=i*2+j;
      line(2,-11,-4,3,5,ink);line(-1,-8,11,-3,3,ink);line(11,-3,16,j?-13:2,2,ink);
      line(0,-9,-11,-7,3,ink);line(-11,-7,-19,j===1?-16:-2-p,2,ink);
      line(-4,2,6,6,4,ink);line(6,6,12,16-p*2,2,ink);
      line(-4,2,-9,10,3,ink);line(-9,10,-21,7+p,2,ink);
      g.fillStyle=ink;g.beginPath();g.arc(4,-14,3.3,0,2*Math.PI);g.fill();
      if(p%3===0){g.beginPath();g.arc(19,-18,4.2,0,2*Math.PI);g.fill()}
      g.restore();
    }
    rect(x,457,127,1.5,'#ffffff94');
  }
  rect(0,465,66,44,'#d72329');
  for(const [x,y,r,a] of [[11,476,6.6,0],[22,469.4,2.2,.54],[26.4,473.8,2.2,.27],
    [26.4,480.4,2.2,1.04],[22,484.8,2.2,.66]]){
    const q=[];
    for(let j=0;j<10;j++){
      const rad=j%2?r*.38:r,t=a+j*Math.PI/5;
      q.push(x+rad*Math.sin(t),y-rad*Math.cos(t));
    }
    poly('#ffdb41',...q);
  }
  rect(74,465,112,40,'#157162');
  g.fillStyle='white';g.font='bold 19px sans-serif';g.fillText('安全出口',130,486);
  g.font='bold 13px sans-serif';g.fillText('EXIT',130,500);
}

function floor(g,w,h){
  g.scale(w/(2*half),h/(2*depth));g.translate(half,depth);
  g.fillStyle='#b58c42';g.fillRect(-half,-depth,2*half,2*depth);
  const fade=(x,z,a,b,color)=>{
    g.save();g.translate(x,z);g.scale(a,b);
    const c=g.createRadialGradient(0,0,0,0,0,1);
    c.addColorStop(0,color);c.addColorStop(1,'#0000');g.fillStyle=c;g.fillRect(-1,-1,2,2);g.restore();
  };
  const r=rand(20);
  for(let i=0;i<56;i++){
    g.fillStyle=i%3?'#ffffff07':'#34250607';
    g.fillRect(-half,-depth+i*.411,2*half,.405);
  }
  for(let i=0;i<23500;i++){
    g.fillStyle=r()>.5?'#ffffff0c':'#18100009';
    g.fillRect(2*half*(r()-.5),2*depth*(r()-.5),r()*.12+.055,.079);
  }
  for(const s of [-1,1]){
    for(const x of [-12,-4,4,12])fade(x,5*s,4.55,5,'#fff4c439');
    for(const [x,z] of [[half*s,0],[0,depth*s]]){
      const c=g.createLinearGradient(x,z,x*.84,z*.84);
      c.addColorStop(0,'#171812b0');c.addColorStop(.22,'#301c144a');c.addColorStop(1,'#1d180000');
      g.fillStyle=c;g.fillRect(-half,-depth,2*half,2*depth);
    }
    for(const z of [-6.7,-1,6.7])fade(half*s,z,10,2.83,'#d7f0ff5b');
    fade(15.58*s,0,2.32,1.34,'#170e0ebd');fade(15.58*s,0,1.45,.76,'#140b0bf2');
    fade(7.45*s,-10.64,1.22,1.043,'#160f0ae9');
    for(const z of [1.4,6.66])fade(s*12,z,.86,3.53,'#fff6c538');
    fade(s*8.1,10.61,3.18,1.22,'#140e088b');
  }
  for(let j=0;j<5;j++)fade(8.63+j*.938,-10.68,.54,.72,'#200f0ad7');
  fade(-9.41,-10.33,2.07,1.04,'#140f0ad8');
  fade(-11.54,-10.51,1.06,1.18,'#140f0ac0');
  for(const s of [-1,1]){
    fade(6.29*s,-9.26,1.048,.986,'#20100ae2');
    fade(8.52*s,9.59,3.082,.714,'#1b140e9c');
    fade(2.39*s,11.33,1.97,1.46,'#211411b3');
  }
  for(let i=-4;i<=4;i++)fade(1.18*i,-9.41,1.34,1.45,'#291208b5');
  fade(0,-9.12,7.2,1.46,'#25100bc5');
  fade(0,10.61,1.96,5.2,'#e9f4ff7f');
}

const atlas=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/512,1-v/512]);
function poster(W,x,y,z,w,h,tile,rot=0){
  W.panel('banner',x,y,z,w,h,rot,'#ffffff',tile);
}

function court(W){
  W.art('surface',384,256,floor);
  W.plane('surface',0,0,0,2*half,2*depth);
  courtKit(W);
  courtLines(W);
}

// The two timber sports rooms share a backboard, rim, painted lines and
// net construction. Their portable standards and floor finishes differ.
export function courtKit(W){
  W.mats.glass=new MeshPhongMaterial({
    vertexColors:true,side:DoubleSide,transparent:true,depthWrite:false,
    forceSinglePass:true,opacity:.45,specular:0x334343,shininess:42
  });
  // Retain subpixel lines in the distance. A narrow white
  // strip with transparent shoulders filters at grazing angles without
  // a full-size high-resolution texture for the entire court.
  W.art('stripe',1,1,g=>{g.fillStyle='white';g.fillRect(0,0,1,1)});
  const mask=W.cv(4,64),g=mask.getContext('2d');
  g.fillStyle='black';g.fillRect(0,0,4,64);
  g.fillStyle='white';g.fillRect(0,28,4,8);
  const alphaMap=W.tx(mask);
  alphaMap.colorSpace=NoColorSpace;
  alphaMap.anisotropy=1;
  Object.assign(W.mats.stripe,{transparent:true,depthWrite:false,alphaMap});
}

export function courtLines(W,centre=0){
  const Q=W.buf('stripe');
  function line(x,z,X,Z,w,c,h){
    const f=4*w/Math.hypot(X-x,Z-z),a=(Z-z)*f,b=(x-X)*f;
    z+=centre;Z+=centre;
    Q.quad([x-a,h,z-b],[X-a,h,Z-b],[X+a,h,Z+b],[x+a,h,z+b],[0,1,0],
      [[0,0],[1,0],[1,1],[0,1]],W.lin(c));
  }
  function ring(x,r,lo,hi,count){
    for(let i=0;i<count;i++){
      const a=lo+(hi-lo)*i/count,b=lo+(hi-lo)*(i+1)/count;
      line(x+r*Math.cos(a),r*Math.sin(a),x+r*Math.cos(b),r*Math.sin(b),.051,blue,.006);
    }
  }
  const redLine=(...q)=>line(...q,.045,red,.003);
  for(const s of [-1,1]){
    redLine(-9,s*4.5,9,s*4.5);
    for(const x of [3,9])redLine(s*x,-4.5,s*x,4.5);
    line(-14,7.5*s,14,7.5*s,.053,blue,.006);
    line(14*s,-7.5,14*s,7.5,.053,blue,.006);
    ring(8.3*s,1.8,0,Math.PI*2,56);
    for(const t of [-1,1]){
      line(8.3*s,2.25*t,14*s,2.25*t,.05,blue,.006);
      line(12.42*s,6.25*t,14*s,6.25*t,.05,blue,.006);
    }
    ring(12.42*s,6.25,s>0?Math.PI/2:-Math.PI/2,s>0?1.5*Math.PI:Math.PI/2,80);
  }
  line(0,-7.5,0,7.5,.052,blue,.006);
  ring(0,1.8,0,Math.PI*2,56);
  for(const x of [-8.19,0,8.19]){
    const stroke=(x1,z1,x2,z2)=>line(x+x1,z1,x+x2,z2,.042,white,.01);
    for(const s of [-1,1]){
      for(const d of [6.7,5.94,1.98])stroke(-3.05,d*s,3.05,d*s);
      for(const d of [2.59,3.05])stroke(s*d,-6.7,s*d,6.7);
      stroke(0,1.98*s,0,6.7*s);
    }
  }
}

// Local u increases to the viewer's right, v points into the room.
function wall(W,x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const box=(u,y,v,w,h,d,color,m='plain')=>{
    const [X,Z]=p(u,v);W.box(m,X,y,Z,w,h,d,color,angle);
  };
  const print=(u,y,v,w,h,rect)=>{
    const [X,Z]=p(u,v);poster(W,X,y,Z,w,h,rect,angle);
  };
  function pads(l,r){
    const q=Math.round((r-l)/.63),pitch=(r-l)/q;
    for(let i=0;i<q;i++){
      const a=l+(i+.5)*pitch;
      box(a,.097,.071,pitch-.101,2.14,.115,i%3?teal:'#215757');
      // Binding and the horizontal joint across the two stacked pads.
      const [X,Z]=p(a,.13);
      W.panel('plain',X,.097,Z,pitch-.105,.043,angle,'#133f40');
      W.panel('plain',X,1.137,Z,pitch-.105,.024,angle,'#103d3f');
      W.panel('plain',X,1.161,Z,pitch-.105,.012,angle,'#356463');
    }
    box((l+r)/2,.017,.044,r-l,.073,.063,'#363934');
  }
  function door(u,w){
    box(u,.006,.067,w,2.37,.13,'#324f53');
    box(u,.016,.14,w-.12,2.26,.055,'#46888b');
    for(const side of [-1,1]){
      box(u+side*(w*.21),1.18,.174,.145,.681,.019,frame);
      box(u+side*(w*.21),1.207,.186,.105,.626,.014,'#cce5e5','gymWindow');
      box(u+side*(w/2-.039),0,.155,.084,2.37,.075,frame);
      box(u+side*.068,.9,.213,.033,.34,.039,'#a4b1ad','metal');
      box(u+side*(w/2-.108),2.24,.198,.038,.076,.033,steel,'metal');
    }
    box(u,.01,.174,.021,2.28,.023,'#274448');
    box(u,2.303,.155,w,.093,.076,frame);
    box(u,2.442,.078,.65,.267,.107,steel,'metal');
    print(u,2.464,.139,.61,.222,atlas(75,466,110,38));
  }
  function glass(u,y,w,h,n,k,lit=true){
    box(u,y,.042,w+.13,h+.13,.083,'#bec6ca');
    box(u,y+.05,.11,w,h,.056,lit?'#e3fbff':'#567885',lit?'gymWindow':'metal');
    // Mullions meet the sill and header. The intermediate bars end
    // inside the two jambs, including on the rotated end walls.
    const trim=lit?'#a3acad':'#39484e';
    for(let i=0;i<=n;i++){
      const [X,Z]=p(u-w/2+i*w/n,.166);
      W.box('metal',X,y+.05+h/2-.049,Z,.036,.098,h,trim,angle,-Math.PI/2,0,true);
    }
    const [X,Z]=p(u,.165);
    for(let j=1;j<k;j++)W.box('metal',X,y+.03+h*j/k,Z,.095,.039,w,trim,angle+Math.PI/2,0,0,true);
    for(const v of [0,h])box(u,y+.03+v,.165,w+.092,.039,.095,trim,'metal');
    box(u,y-.034,.119,w+.19,.092,.315,'#dadcd7');
  }
  return {box,pads,print,door,glass};
}

function envelope(W){
  const wallTile=W.art('tile',64,64,(g,w,h)=>{
    g.fillStyle='#faf9f5';g.fillRect(0,0,w,h);
    g.fillStyle='#d8d9d7';g.fillRect(0,0,w,1);g.fillRect(0,0,1,h);
    for(let x=3;x<64;x+=4)for(let y=3;y<64;y+=4){
      g.fillStyle='#d5d5d3';g.fillRect(x,y,1,1);
    }
  });
  W.mats[wallTile].map.wrapS=W.mats[wallTile].map.wrapT=RepeatWrapping;
  for(const [x,z,a,length] of [[0,-depth,0,half*2],[0,depth,Math.PI,half*2],
    [half,0,-Math.PI/2,depth*2],[-half,0,Math.PI/2,depth*2]]){
    // Corner and ceiling shadow, strongest daylight around the clerestory.
    const c=Math.cos(a),s=Math.sin(a),l=length/2,tile=W.buf(wallTile);
    const wallPoint=(u,y)=>[x+c*u,y,z-s*u];
    const falls=[[-l,.66],[-l+2.6,.98],[0,1],[l-2.6,.98],[l,.66]];
    const entry=z===depth;
    const heights=[[0,.56],[entry?lintel:2.34,.88],[6.74,1],[9.7,1.15],[eaves+.08,.69]];
    for(let i=1;i<falls.length;i++)for(let j=1;j<heights.length;j++){
      const [left,f]=falls[i-1],[right,k]=falls[i],[y,r]=heights[j-1],[Y,t]=heights[j];
      const gap=entry&&j===1?jamb:0,u=left||gap,v=right||-gap;
      const uv=(u,y)=>[(u+l)/1.67,y/1.06];
      tile.quad(wallPoint(u,y),wallPoint(v,y),wallPoint(v,Y),wallPoint(u,Y),[s,0,c],
        [uv(u,y),uv(v,y),uv(v,Y),uv(u,Y)],W.lin('#e4e6e6'),undefined,[f*r,k*r,k*t,f*t]);
    }
    const {box,pads,door,print,glass}=wall(W,x,z,a);
    for(const y of [entry?2.43:2.37,5.79,8.38])box(0,y,.016,length,.033,.015,'#c9c9c6');
    if(x){
      for(const s of [-1,1]){
        box(4.65*s,0,.154,.43,eaves,.32,ivory);
        box(4.65*s,.058,.335,.48,2.148,.091,teal);
        glass(6.79*s,8.75,3.39,1.85,5,3);
      }
      for(const [l,r] of [[-9.87,-4.87],[-4.42,-.11],[.11,4.42],[4.87,9.86]])pads(l,r);
      glass(-2.29,8.96,1.17,1.68,1,3);
      for(const [i,u] of [-9.62,-6.42,-3.23,0,3.26,6.46].entries()){
        print(u,3.51,.322,3,.91,atlas(128*[0,1,2,0,3,2][i]+1,411,126,48));
      }
      door(10.53,1.07);
      pads(-11.26,-10.01);
    }else if(z<0){
      for(const s of [-1,1]){
        box((stage+.24)*s,0,.133,.48,eaves,.27,ivory);
        pads(s>0?stage+.49:-14.54,s>0?14.54:-stage-.49);
        print(10.63*s,4.15,.07,9.41,1.13,atlas(1,s>0?285:223,510,56));
        glass(10.32*s,8.74,5.36,2.04,6,3);
        door(15.52*s,1.58);
      }
      print(0,.83,.038,stage*2,4.58,atlas(1,1,510,216));
      print(0,5.6,.039,.92,.616,atlas(1,466,64,42));
      // The 2026 calligraphy photo shows these on the right pier only.
      // Aim the cabinet slightly down and reuse the door sign artwork.
      W.box('metal',stage+.24,4.17,z+.389,.374,.568,.29,'#242930',0,.13);
      print(stage+.24,.279,.277,.398,.141,atlas(75,466,110,38));
    }else{
      // The wall steps back below the display on either side of the
      // entrance. Only the near recess is clearly visible in the photo.
      for(const s of [-1,1]){
        box(9.1*s,0,.572,10.5,3.96,1.145,ivory);
        box(8.09*s,3.96,.572,12.52,4.16,1.145,ivory);
        box(8.09*s,8.12,.575,12.52,.081,1.18,frame);
        for(let i=1;i<8;i++)W.panel('plain',-(i<4?9.1:8.09)*s,i*1.012,depth-1.15,
          i<4?10.49:12.51,.017,Math.PI,'#d2d0ca');
        glass(9.84*s,8.65,5.4,2.15,6,3);
        const wing=wall(W,s*9.1,depth-1.15,Math.PI);
        wing.pads(-5.23,5.23);
        wing.print(0,3.21,.024,8.78,1.38,atlas(1,347,510,56));
        // Shaded return, cool interior light and a dark skirting strip.
        box(3.34*s,0,.063,1.02,3.96,.122,'#9ca8af');
        box(3.34*s,.108,.136,.89,2.99,.027,'#a8c7d8');
        box(3.34*s,0,.141,1.02,.116,.063,dark);
        box(2.87*s,0,.233,.12,3.96,.462,ivory);
        pads(s<0?-2.82:1.011,s<0?-1.011:2.82);
        door(15.52*s,1.53);
      }
      glass(0,5.17,3.57,2.47,4,3,false);
      // Blue light crosses the lower panes above the scoreboard.
      const pane=(x,h)=>[x,h,depth-.144];
      W.buf('metal').quad(pane(1.21,5.32),pane(-.31,5.32),pane(-.31,6.59),pane(1.21,6.84),
        [0,0,-1],[[0,0],[1,0],[1,1],[0,1]],W.lin('#81c2dd'),undefined,[.9,.38,.49,1.13]);
      glass(0,8.47,4.7,2.47,4,3);
      box(0,3.79,.125,2.45,.978,.221,'#27292c','metal');
      box(0,3.86,.243,2.31,.838,.035,'#171a1d','metal');
      box(0,lintel,.052,2.05,.082,.104,frame);
      box(0,2.51,.061,.45,.192,.09,steel,'metal');
      print(0,2.523,.108,.42,.161,atlas(75,466,110,38));
      for(const s of [-1,1]){
        box(s*(jamb+.04),0,.052,.08,lintel,.104,frame);
        box(s*.919,3.71,.123,.123,.283,.161,'#282d2e','metal');
      }
    }
  }
}

function stageEquipment(W){
  const {box,cyl,beam,V}=W;
  const steelBox=(x,y,z,w,h,d,c=steel)=>box('metal',x,y,z,w,h,d,c);
  const metal=(x,y,z,X,Y,Z,w,c=steel)=>beam('metal',V(x,y,z),V(X,Y,Z),w,w,c);
  // Three broad panels face the court. The transverse joint separates
  // the lighter front row from the shorter spans against the mural.
  for(const x of [-3.54,0,3.54]){
    box('plain',x,.697,-9.254,3.534,.092,.82,'#d3bea5');
    for(const s of [-1,1]){
      const u=x+s*.885;
      box('plain',u,.697,-10.497,1.764,.092,1.654,Math.abs(u)>3.54?'#b99c84':'#cab29b');
    }
    steelBox(x,.672,-8.847,3.534,.045,.043);
    box('plain',x,.029,-9.12,3.535,.66,.127,'#383c37');
    for(const s of [-1,1]){
      const leg=x+1.696*s;
      metal(leg,.159,-8.912,x+.873*s,.701,-8.934,.022,'#53595a');
      steelBox(leg,.007,-8.904,.089,.039,.091,'#1c2627');
      steelBox(leg,0,-8.91,.051,.703,.049,'#53595a');
    }
    steelBox(x,.128,-8.923,3.39,.062,.036,'#53595a');
  }
  for(const s of [-1,1]){
    const x=5.88*s;
    for(let i=0;i<3;i++)box('plain',x+.34*i*s,0,-9.34,.35,.593-i*.196,.83,'#918477');
    const a=7.41*s;
    box('metal',a,.018,-10.58,.822,1.48,.645,'#2b3034');
    for(const h of [.433,1.073]){
      steelBox(a,h-.27,-10.24,.66,.524,.062,'#161d21');
      for(let i=-4;i<=4;i++)steelBox(a,h+.053*i,-10.201,.586,.012,.012,'#42484b');
    }
    for(const z of [-.83,.83]){
      const b=8.38*s+z;
      for(const d of [-.146,.146]){
        steelBox(b,.02,9.544+d,.067,.426,.044);
        steelBox(b,.067,9.544+d,.22,.031,.104,'#3c4042');
      }
    }
    for(let i=-1;i<=1;i++)box('plain',8.38*s,.44,9.544+.123*i,3.59,.044,.106,'#af8c69');
    steelBox(8.38*s,.336,9.544,3.29,.079,.052);
  }
  // Stacked folding mats, rolling cart and freestanding standards.
  for(let i=0;i<6;i++){
    const dx=.045*Math.sin(i);
    box('plain',-9.41+dx,.015+.137*i,-10.33,2.34,.127,1.18,i%2?'#435c84':'#2e4769');
    for(const s of [-1,1])steelBox(-9.41+s*.66+dx,.072+.137*i,-9.735,.18,.03,.031,'#a8b3ad');
  }
  const cart=-11.53;
  for(const s of [-1,1]){
    const x=cart+.468*s;
    for(const z of [-10.92,-10.19]){
      cyl('metal',x,.02,z,.071,.134,dark,7);
      steelBox(x,.127,z,.034,1.14,.034);
    }
    for(const y of [.273,.713,1.256])steelBox(x,y,-10.555,.034,.031,.77);
  }
  for(const y of [.273,.713,1.256])steelBox(cart,y,-10.19,.952,.031,.031);
  for(let i=0;i<12;i++)steelBox(cart-.44+i*.08,.351,-10.191,.009,.885,.009);
  for(let j=0;j<5;j++){
    const x=8.63+j*.938,c=j%2?'#c79730':'#406392';
    steelBox(x,.089,-10.643,.39,.134,.555,c);
    steelBox(x,.223,-10.67,.051,1.479,.051,j%2?'#cdb563':frame);
    for(const s of [-1,1]){
      metal(x,.674,-10.67,x+.151*s,.226,-10.44,.026,c);
      cyl('metal',x+s*.154,.022,-10.77,.062,.083,dark,6);
    }
  }
}

// Mobile basket, hydraulic arm, glass backboard and tapered knotted net.
export function goal(W,s,centre=0,standard='green'){
  const {box,beam,cyl,V}=W;
  const part=(x,y,z,w,h,d,c,m='metal')=>box(m,x*s,y,z+centre,w,h,d,c);
  const tube=(x,y,z,X,Y,Z,t,c)=>beam('metal',V(x*s,y,z+centre),V(X*s,Y,Z+centre),t,t,c);
  const edge='#eae8db',rim='#c94d20';
  if(standard==='yellow'){
    const gold='#efb327',blue='#1b4286';
    part(15.67,.106,0,1.93,.44,1.23,gold);
    part(15.67,.536,0,1.96,.066,1.24,'#e1a221');
    part(14.81,.593,0,.15,2.53,.19,gold);
    part(14.8,.05,0,.32,1.94,.379,blue,'plain');
    part(14.62,.073,0,.04,1.89,.29,'#2d5093','plain');
    tube(14.82,3.09,0,14.16,3.37,0,.154,gold);
    tube(14.21,3.37,0,12.9,3.37,0,.155,gold);
    for(const d of [-1,1]){
      for(const x of [14.91,16.39])cyl('plain',x*s,.008,centre+.51*d,.083,.11,'#30343d',8,.083,0);
      tube(16.45,.57,.44*d,14.83,2.94,.075*d,.045,gold);
      tube(14.59,3.136,.053*d,12.86,3.799,.688*d,.039,gold);
      tube(14.16,3.4,.069*d,12.86,3.057,.624*d,.039,gold);
      part(12.892,3,.67*d,.056,.83,.047,gold);
    }
  }else{
    const green='#355e43',greenPad='#467253';
    part(15.39,.14,0,1.65,.646,1.2,green);
    part(15.39,.765,0,1.69,.078,1.21,greenPad);
    part(14.536,.164,0,.094,.68,1.213,greenPad,'plain');
    part(14.481,.353,0,.023,.34,.436,'#a0bc67','plain');
    tube(14.768,.67,0,15.328,2.91,0,.416,greenPad);
    // The Lower Elementary goal has a green sleeve on the sloping post.
    for(const y of [.947,1.498,2.049])
      box('plain',(14.768+(y-.67)*.25)*s,y-.28,centre,.49,.56,.61,greenPad,0,0,-.245*s);
    tube(15.327,2.87,0,12.89,3.18,0,.184,green);
    for(const d of [-1,1]){
      for(const x of [14.76,16.02])cyl('plain',x*s,.024,centre+.49*d,.084,.118,'#222d30',8,.084,0);
      tube(16.098,.795,.514*d,15.267,2.564,.125*d,.05,green);
      tube(15.28,2.741,.129*d,13.25,3.078,.136*d,.053,green);
      tube(14.46,3.011,.091*d,12.865,3.58,.667*d,.046,green);
      tube(13.76,3.097,.101*d,12.85,3.02,.688*d,.042,green);
      part(12.87,3,.666*d,.056,.702,.046,green);
    }
  }
  for(const d of [-1,1]){
    part(12.812,2.898,.9*d,.077,1.071,.039,edge);
    part(12.765,3.04,.296*d,.015,.469,.039,edge);
  }
  W.panel('glass',12.81*s,2.906,centre,1.8,1.05,-s*Math.PI/2,'#b2d2cc');
  for(const y of [2.889,3.94])part(12.812,y,0,.077,.041,1.838,edge);
  part(12.794,2.844,0,.151,.088,1.84,teal,'plain');
  for(const y of [3.048,3.479])part(12.765,y,0,.016,.036,.59,edge);
  part(12.733,3.019,0,.14,.044,.149,rim);
  part(12.74,2.955,0,.04,.141,.168,rim);
  const point=(a,r,y)=>V((12.42+r*Math.cos(a))*s,y,centre+r*Math.sin(a));
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    // Overlap neighbouring lengths by the outer half of the mitre, so
    // the open tube ends stay hidden when looking up through the rim.
    beam('metal',point(a-.0056,.234,3.05),point(a+Math.PI/12+.0056,.234,3.05),.019,.019,rim,true);
    // Zig-zag through alternating courses of string, tapering at the base.
    const sign=i%2?1:-1,theta=Math.floor(i/2)*Math.PI/6;
    let p=point(theta,.231,3.045);
    for(const [j,r] of [.19,.144,.126,.126].entries()){
      const q=point(theta+sign*(j+1)*Math.PI/12,r,2.94-.108*j);
      beam('plain',p,q,.0065,.0065,edge,true);p=q;
    }
    if(i%2)beam('plain',p,point(theta+Math.PI/2,.126,2.616),.005,.005,edge,true);
  }
}

function roof(W){
  const {box,beam,V,cyl}=W;
  const flange='#bcbab1',truss='#a19f97',duct='#494d50';
  // Hidden ends of the braces meet the continuous roof chords.
  const pipe=(x,y,z,X,Y,Z,t,c=truss)=>beam('metal',V(x,y,z),V(X,Y,Z),t,t,c,true);
  box('plain',0,eaves,0,half*2,.146,depth*2,'#a9a8a2');
  // Folded ceiling ribs. The roof closes the backs and the walls close both ends.
  const ribs=W.buf('metal'),tint=W.lin('#979993'),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=-29;i<=29;i++){
    const z=i*.385;
    const fold=(a,y,b,h,n)=>ribs.quad([-half,y,z+a],[half,y,z+a],
      [half,h,z+b],[-half,h,z+b],n,uv,tint);
    fold(-.0465,eaves,-.02,11.307,[0,-.4472,-.8944]);
    fold(-.02,11.307,.02,11.307,[0,-1,0]);
    fold(.02,11.307,.0465,eaves,[0,-.4472,.8944]);
  }
  for(let i=-4;i<=4;i++){
    const x=i*3.97;
    for(const y of [10.24,11.195])box('metal',x,y,0,.132,.112,22.8,flange);
    for(const s of [-1,1]){
      box('metal',x,9.944,s*11.3,.35,.405,.2,truss);
      pipe(x,9.952,s*11.31,x,10.289,s*10.21,.082);
    }
    for(let j=-6;j<6;j++){
      pipe(x,10.299,j*1.9,x,11.25,(j+.5)*1.9,.055);
      pipe(x,11.25,(j+.5)*1.9,x,10.299,(j+1)*1.9,.055);
    }
  }
  for(let j=-2;j<=2;j++){
    const z=j*4.32;
    box('metal',0,10.313,z,32.92,.071,.099,flange);
    for(let i=-4;i<4;i++){
      const x=i*3.97;
      for(const a of [x,x+3.97])pipe(a,10.33,z,x+1.985,11.286,z,.051);
    }
  }
  for(const s of [-1,1]){
    const z=7.39*s;
    box('metal',0,10.368,z,32.56,.636,.849,duct);
    for(let j=-9;j<=9;j++)box('metal',1.732*j,10.35,z,.044,.661,.886,'#686b6e');
    for(const d of [-1,1]){
      const x=14*d;
      box('metal',x,10.158,9.34*s,.798,.741,3.951,duct);
      box('metal',x,8.098,10.877*s,.798,2.097,.935,duct);
      if(s<0){
        box('metal',x,7.41,-10.867,1.06,.699,1.073,'#777d81');
        box('metal',x,7.465,-10.316,.912,.581,.062,duct);
        for(let i=0;i<8;i++)box('metal',x,7.485+i*.071,-10.258,.922,.021,.077,'#abaca9',0,.32);
      }
      for(const y of [8.419,9.392,10.049])box('metal',x,y,10.877*s,.82,.053,.958,'#666665');
    }
    for(const z0 of [2.31,6.32]){
      const z=s*z0;
      box('metal',0,10.175,z,32.8,.072,.065,truss);
      for(let i=-2;i<=2;i++){
        const x=5.95*i;
        cyl('metal',x,9.776,z,.012,.412,flange,6,.012,0);
        cyl('metal',x,9.631,z,.096,.174,steel,8,.096,2);
        cyl('metal',x,9.474,z,.297,.165,ivory,10,.112,1);
        cyl('glow',x,9.449,z,.28,.032,'#fff4cb',10,.28,1);
      }
    }
  }
}

export function makeGym(W){
  // The clerestory and door lights follow the sky. Lamps stay on.
  W.mats.gymWindow=W.mats.glow.clone();
  W.art('banner',512,512,banners);
  court(W);
  envelope(W);
  stageEquipment(W);
  for(const s of [-1,1])goal(W,s);
  roof(W);
}
