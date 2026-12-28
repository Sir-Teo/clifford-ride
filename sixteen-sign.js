// Green street numbers on the 绿怡东路 approaches. See docs/street-signs.md.
export const sixteenPole=[92.08,-490.34];
const dark='#252b2e',paper='#eaebe2',green='#185247';
const font='"Songti SC","Noto Serif SC","PingFang SC",serif';
function enamel(g,w,h,number,caption){
  g.scale(w/240,h/160);
  g.fillStyle=green;
  if(caption||number==='绿怡南路'||number==='青怡南路'||number==='学院路'){
    if(number==='学院路')g.fillStyle='#255b58';
    g.fillRect(8,8,224,144);
    g.fillStyle=paper;
    g.font='bold 46px '+font;g.fillText(number,120,63,207);
    g.font='bold 23px Georgia,serif';g.fillText(caption||(number==='学院路'?'COLLEGE ROAD':number==='青怡南路'?'QINGYI NANLU':'LÜYI NANLU'),120,119,195);
    return;
  }
  // Both numbered 青怡 plaques read GREENARY, including the second A.
  // Keep their wider proportions and white centre rule. See docs/qingyi-signs.md.
  if(number==='青怡七街'||number==='青怡六街'){
    g.fillStyle='#127583';
    g.fillRect(8,8,99,144);
    g.fillRect(111,8,121,144);
    g.fillStyle=paper;
    g.font='bold 32px '+font;g.fillText('青怡',57,59,78);
    g.font='bold 76px Georgia,serif';g.fillText(number==='青怡七街'?'7':'6',171,60,86);
    g.font='bold 21px Georgia,serif';g.fillText('GREENARY',57,119,87);
    g.fillText('STREET',154,119,73);
    g.font='bold 20px '+font;g.fillText('街',209,119);
    return;
  }
  g.fillRect(8,8,97,144);
  g.fillRect(110,8,122,144);
  g.fillStyle=paper;
  g.font='bold 33px '+font;g.fillText('绿怡',57,61,84);
  g.font='bold 87px Georgia,serif';g.fillText(number,171,60,100);
  g.font='bold 19px Georgia,serif';g.fillText('MEADOWS',57,121,87);
  g.fillText('STREET',156,121,72);
  g.font='bold 19px '+font;g.fillText('街',209,121);
}
function triangle(g,w,h){
  g.scale(w/100,h/88);
  g.beginPath();g.moveTo(6,5);g.lineTo(94,5);g.lineTo(50,82);
  g.closePath();g.fillStyle=paper;g.fill();
  g.lineJoin='round';g.lineWidth=8;g.strokeStyle='#ad302b';g.stroke();
  g.fillStyle=dark;g.font='bold 31px '+font;g.fillText('让',50,32);
}

export function meadowsSign({ground,cyl,box,buf,lin,solid,sign},[x,z],a,number,caption){
  if(!sign)return;
  const y=ground(x,z),s=Math.sin(a),c=Math.cos(a);
  const sixth=number==='青怡六街',qing=sixth||number==='青怡七街';
  const post=number==='学院路'?'#377d70':sixth?'#82847c':dark;
  const p=(u,h,d=0)=>[x+c*u+s*d,y+h,z-s*u+c*d];
  cyl('metal',x,y-.12,z,.049,3.66,post,10);
  solid(x,z,.102,.102);
  box('metal',...p(.5,3.288),1.025,.041,.048,post,a);
  for(const u of [.159,.894])box('metal',...p(u,3.165),.026,.133,.026,post,a);
  const width=qing?.921:.87,height=qing?.515:.58;
  box('metal',...p(.525,3.17-height),width,height,.043,'#6b7876',a);
  const face=side=>sign('',...p(.525,3.17-height/2,.024*side),side>0?a:a+Math.PI,width,height,
    {bg:paper,streetPlate:true,day:.04,glow:.2,pixelsPerMetre:274,draw:(g,w,h)=>enamel(g,w,h,number,caption)});
  face(1);
  if(qing){
    face(-1);
    for(const u of [.159,.894]){
      box('metal',...p(u,3.127),.046,.068,.058,post,a);
      box('metal',...p(u,3.139),.018,.018,.069,'#b9b9ae',a);
    }
  }

  // Three coils and the taper back down to the cantilever. Both sides
  // of the iron are visible through the gap above the hanging plate.
  const iron=buf('metal',x,z),col=lin(post),uv=[[0,0],[0,1],[1,1],[1,0]];
  if(number==='青怡七街'){
    // Small white vertical stencil J701, painted on the round post.
    const ink=lin('#d8d9d5'),rows=['001001001101111','111001010010010','111101101101111','010110010010111'];
    for(const [j,row] of rows.entries())for(let i=0;i<15;i++)if(row[i]==='1'){
      const u=(i%3-1.5)*.013,v=1.974-.095*j-.015*Math.floor(i/3);
      iron.quad(p(u,v-.015,.051),p(u+.013,v-.015,.051),p(u+.013,v,.051),p(u,v,.051),[s,0,c],uv,ink);
    }
  }
  function strip(u,v,U,V){
    const d=.006/Math.hypot(U-u,V-v),l=(v-V)*d,h=(U-u)*d;
    const q=[p(u-l,v-h),p(U-l,V-h),p(U+l,V+h),p(u+l,v+h)];
    iron.quad(...q,[s,0,c],uv,col);
    iron.quad(...q.reverse(),[-s,0,-c],uv,col);
  }
  for(const [u,v,r] of [[.257,3.449,.052],[.369,3.445,.08],[.577,3.402,.082]]){
    const arc=j=>{
      const a=j*.306,t=r*(1-j*.039);
      return [u+t*Math.cos(a),v+t*Math.sin(a)];
    };
    strip(...arc(0),u+r,3.325);
    for(let j=0;j<21;j++)strip(...arc(j),...arc(j+1));
  }
  strip(.04,3.326,.21,3.452);
  strip(.449,3.445,.496,3.406);
  strip(.621,3.466,.789,3.373);
  strip(.789,3.373,.979,3.326);
}

export function sixteenSign(W){
  const {ground,cyl,solid,buf,lin,sign}=W;
  if(!sign)return;
  meadowsSign(W,sixteenPole,-2.08,'16');
  const [x,z]=sixteenPole,iron=buf('metal',x,z);
  // The yield plate stands on its own post closer to the intersection.
  const X=x+.56,Z=z-.12,Y=ground(X,Z),b=-1.04,l=Math.cos(b),m=Math.sin(b);
  cyl('metal',X,Y-.12,Z,.04,2.74,dark,10);
  solid(X,Z,.086,.086);
  const back=lin('#9b9990');
  for(const [u,v] of [[-.36,.318],[.36,.318],[0,-.316]])
    iron.v(X+l*u+m*.046,Y+2.36+v,Z-m*u+l*.046,-m,0,-l,0,0,...back);
  iron.tri(iron.nv-3,iron.nv-2,iron.nv-1);
  sign('',X+m*.05,Y+2.36,Z+l*.05,b,.8,.704,{streetPlate:true,day:.045,glow:.18,
    pixelsPerMetre:175,draw:triangle});
}
