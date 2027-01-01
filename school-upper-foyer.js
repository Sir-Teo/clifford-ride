// Reading Month, upper elementary. The two displays occupy the upper
// part of the existing left poster. The grid below them doubles as
// the faces of the folded reports. No extra material or texture.
import {DodecahedronGeometry} from './lib/three.module.min.js';

const paper='#fffbee',ink='#243b52',colours=['#e05542','#f8bd49','#6fb784','#418db1','#a470aa'];
export function reading(g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const type=(s,x,y,n,c=ink,w=280)=>{
    g.fillStyle=c;g.font='bold '+n+'px sans-serif';g.fillText(s,x,y,w);
  };
  g.save();g.textAlign='center';
  rect(0,0,320,480,'#247357');
  rect(5,4,310,141,'#79b845');
  rect(51,10,218,32,'#e9f3ef');
  type('March Into Reading',160,34,22,ink,206);
  rect(97,48,126,20,'#fae089');
  type('英文读书月',160,64,16);
  // Hand-coloured open books around the little progress train.
  for(const x of [30,290,73,247]){
    const y=x===30||x===290?32:67;
    g.save();g.translate(x,y);g.rotate(Math.sin(x)*.21);
    for(const s of [-1,1]){
      g.rotate(.092*s);rect(0,-11,s*16,24,ink);
      rect(s,-10,s*14,21,paper);
      for(let j=0;j<4;j++)rect(s*3,5-j*4,s*9,2,colours[(x+j)%5]);
      g.rotate(-.092*s);
    }
    g.restore();
  }
  rect(19,125,282,3,ink);
  for(let j=0;j<7;j++){
    const x=32+37*j;
    rect(x,98,33,18,colours[j%5]);
    rect(x+3,101,27,11,paper);
    type('ENGLISH'[j],x+16,111,11);
    for(const d of [7,25]){
      g.fillStyle=ink;g.beginPath();g.arc(x+d,120,5,0,Math.PI*2);g.fill();
    }
  }
  rect(251,84,21,32,'#b63832');rect(247,81,29,5,ink);
  rect(274,97,17,19,ink);rect(280,86,6,17,ink);rect(277,85,12,5,ink);
  rect(257,89,10,9,paper);
  rect(5,151,310,146,'#378eb6');
  // The letters on the second board are invented sheets. No names.
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    if(j===1&&i>1&&i<6)continue;
    const x=27+i*38,y=178+j*43;
    g.save();g.translate(x,y);g.rotate(.08*Math.sin(i*7+j*3));
    rect(-14,-16,31,39,ink);rect(-16,-18,31,39,paper);
    rect(-12,-14,13,3,colours[(i+j)%5]);
    for(let k=0;k<6;k++)rect(-12,-7+k*4,21+3*Math.sin(i+2*k),1.3,'#868d8f');
    rect(4,9,8,8,colours[(2*i+j)%5]);g.restore();
  }
  rect(88,202,144,40,paper);
  type('Letters to our',160,219,15);type('book characters',160,235,15);
  for(let i=0;i<61;i++)rect(8+i*5,288,5,6,colours[i%5]);
  rect(7,301,306,174,'#fad48b');
  for(const [i,label] of ['Cover','Writer','Plot','Place','Cast','Time','Scene','Link','Ideas','Why?','To read','Stars'].entries()){
    const x=46+76*(i%4),y=330+58*Math.floor(i/4),c=colours[i%5];
    g.fillStyle=paper;g.strokeStyle=c;g.lineWidth=2;g.beginPath();
    for(let j=0;j<5;j++){
      const a=j*Math.PI*.4;
      g.lineTo(x+26*Math.sin(a),y-26*Math.cos(a));
    }
    g.closePath();g.fill();g.stroke();
    type(label,x,y-1,10,ink,34);
    if(i===11)type('★★★★★',x,y+11,10,'#cd7122',34);
    else if(i%3===0){
      rect(x-14,y+2,28,13,'#afd9e5');rect(x-13,y+10,26,5,'#72a163');rect(x+4,y+4,5,5,c);
    }else for(let j=0;j<3;j++)rect(x-12,y+3+j*4,24-4*j,2,j===0?c:'#aeb8b2');
  }
  // The bilingual programme set this reading target for March 2025.
  // Put the announcement on the free half of the same sheet.
  g.translate(320,0);
  rect(0,0,320,480,'#183e51');
  rect(8,8,304,464,paper);
  rect(16,16,288,104,'#196556');
  type('MARCH  2025',160,52,22,'#ffcf79');
  type('英文读书月',160,96,36,paper);
  type('Our reading goal',160,175,29);
  type('1,100,000',160,239,58,'#b1403d');
  type('M I N U T E S',160,273,21);
  for(let i=0;i<11;i++){
    const h=43+39*Math.abs(Math.sin(i*4)),x=30+24*i;
    rect(x,392-h,21,h,colours[i%5]);rect(x+3,360,15,11,paper);
  }
  rect(16,392,288,6,ink);
  type('Drop Everything and Read',160,443,21,'#196556');
  g.restore();
}

// Orient one pentagon down on the sill. Project each of the other
// pentagons onto its matching report card, retaining the folded edges.
function report(W,shape,s,z,k){
  const {position,normal}=shape.attributes,B=W.buf('bulletin'),r=.206;
  const turn=k*.84+s*.67,co=Math.cos(turn),si=Math.sin(turn);
  const read=(a,i)=>W.V().fromBufferAttribute(a,i);
  const bottom=1.247-r*shape.boundingBox.min.y;
  for(let j=0;j<12;j++){
    const a=j*9,n=read(normal,a);
    let up=a;
    for(let i=a+1;i<a+9;i++)if(position.getY(i)>position.getY(up))up=i;
    const v=read(position,up).projectOnPlane(n).normalize();
    const u=v.clone().cross(n),f=(j+k)%12;
    const X=46+76*(f%4),Y=330+58*Math.floor(f/4);
    for(let i=a;i<a+9;i++){
      const p=read(position,i);
      B.v(s*1.957+r*(p.x*co+p.z*si),bottom+r*p.y,z+r*(p.z*co-p.x*si),
        n.x*co+n.z*si,n.y,n.z*co-n.x*si,(X+44*p.dot(u))/640,1-(Y-44*p.dot(v))/480,1,1,1);
    }
    for(let i=B.nv-9;i<B.nv;i+=3)B.tri(i,i+1,i+2);
  }
}

// Yellow diamond beside the writing display in the April 2021 photo. The
// crop leaves LISH, NLY and ONE. Strokes keep the words sharp up close.
function englishOnly(W,x,y,z){
  const b=W.buf('plain'),dark=W.lin('#25251f');
  const quad=(d,c,...p)=>b.quad(...p.map(([u,v])=>[x-d,y+v,z+u]),[-1,0,0],[[0,0],[1,0],[1,1],[0,1]],c);
  for(const [d,r,c] of [[0,.262,dark],[.002,.25,W.lin('#f2cf2f')],[.003,.232,dark],[.004,.226,W.lin('#f2cf2f')]])
    quad(d,c,[0,-r],[r,0],[0,r],[-r,0]);
  // Each pair of digits is a point on a 3 by 3 grid, lowest row first.
  const glyph={E:'0006 0626 0313 0020',N:'0006 0620 2026',G:'2606 0600 0020 2023 2313',L:'0600 0020',
    I:'1016',S:'2606 0603 0323 2320 2000',H:'0006 2026 0323',O:'0006 0626 2620 2000',Y:'0613 2613 1310',Z:'0626 2600 0020'};
  for(const [row,word] of ['ENGLISH','ONLY','ZONE'].entries()){
    const size=.0092,step=.0295,v=.046-row*.073;
    for(let i=0;i<word.length;i++)for(const s of glyph[word[i]].split(' ')){
      const at=k=>[(i-(word.length-1)/2)*step+(s[k]-1)*size,v+s[k+1]*size];
      const [a,c]=[at(0),at(2)],l=Math.hypot(c[0]-a[0],c[1]-a[1]),t=.0032;
      const e=(c[0]-a[0])/l*t,f=(c[1]-a[1])/l*t;
      quad(.005,dark,[a[0]-e+f,a[1]-f-e],[c[0]+e+f,c[1]+f-e],[c[0]+e-f,c[1]+f+e],[a[0]-e-f,a[1]-f+e]);
    }
  }
}

export function upperFoyer(W){
  const cream='#e8e5ce',rail='#8e968d',shape=new DodecahedronGeometry(1);
  shape.rotateX(-Math.atan(.618034));shape.computeBoundingBox();
  for(const s of [-1,1]){
    const z=-5.02,a=-s*Math.PI/2,top=s<0?0:150;
    const b=(x,y,w,h,d,c,m='plain')=>W.box(m,s*x,y,z,w,h,d,c);
    b(2.28,1.104,.106,1.816,1.84,rail);
    b(2.216,2.29,.038,.57,1.73,'#d7e8e4','hallPanes');
    b(2.185,2.27,.048,.615,.04,cream);
    b(2.176,2.247,.059,.049,1.817,cream);
    b(2.209,1.128,.071,1.106,1.793,'#9b7149');
    const lo=1-(top+147)/480,hi=1-(top+2)/480;
    W.panel('bulletin',s*2.169,1.159,z,1.733,1.046,a,'#ffffff',
      [[.004,lo],[.496,lo],[.496,hi],[.004,hi]]);
    // Tan tile course beneath the displays.
    b(2.268,.138,.076,.853,1.841,'#ae9878');
    for(let j=0;j<2;j++)for(let i=-1;i<=1;i++)
      W.panel('plain',s*2.224,.147+j*.419,z+i*.607,.596,.406,a,'#ccb795');
    for(const [i,v] of [-1.15,-8.9].entries()){
      W.box('plain',s*1.944,1.166,v,.311,.081,.952,'#cda375');
      report(W,shape,s,v,i+(s>0?2:0));
    }
  }
  shape.dispose();
  englishOnly(W,2.336,2.5,-3.13);
  // Paired red cylinders hang clear of the floor below a small plate.
  const red='#c32e2c',gold='#f5b841';
  W.box('plain',2.195,.728,-4.58,.037,.194,.541,red);
  W.panel('plain',2.173,.848,-4.58,.515,.064,-Math.PI/2,cream);
  for(let i=-2;i<=2;i++)W.panel('plain',2.171,.751,-4.58+i*.097,.082,.079,-Math.PI/2,i%2?gold:cream);
  for(const z of [-4.702,-4.458]){
    W.box('metal',2.183,.374,z,.095,.069,.134,rail);
    W.cyl('metal',2.094,.165,z,.102,.367,red,10);
    W.cyl('metal',2.094,.532,z,.102,.064,red,10,.04);
    W.cyl('metal',2.094,.596,z,.021,.049,ink,6);
    W.box('metal',2.094,.636,z-.044,.048,.021,.128,ink,0,-.24);
    W.box('plain',1.995,.229,z,.012,.205,.129,gold);
    W.panel('plain',1.984,.398,z,.118,.027,-Math.PI/2,cream);
  }
}
