// At 8.62 s, seven separate characters are spaced across a blue panel
// with a smaller romanised line beneath. Borrow the spare lower half of
// the existing plate canvas until the two discs are painted over it.
export function streetEnamel(g){
  if(!g.canvas||!g.drawImage)return;
  g.drawImage(g.canvas,0,0,1024,224,0,512,1024,224);
  g.fillStyle='#1769a1';g.fillRect(0,0,1024,224);
  for(let i=0;i<7;i++)
    g.drawImage(g.canvas,120+i*112,528,112,126,76+i*130,25,92,93);
  g.drawImage(g.canvas,240,658,544,58,266,130,492,66);
  g.fillStyle='rgba(2,57,153,.32)';g.fillRect(0,0,1024,224);
  g.fillStyle='rgba(169,217,235,.15)';g.fillRect(0,0,1024,5);
  g.clearRect(0,512,1024,224);
}

export function trafficSymbols(g){
  g.textAlign='center';g.textBaseline='middle';
  // Both uprights at the turn carry an arrow and a speed limit.
  function disk(x,r,color){
    g.fillStyle=color;g.beginPath();g.arc(x,768,r,0,Math.PI*2);g.fill();
  }
  streetEnamel(g);
  disk(256,240,'#004bbc');
  // Draw a road arrow directly. The Unicode arrow can be substituted by
  // a square emoji, hiding the blue disc on phones and Linux browsers.
  g.fillStyle='#eef5ed';g.fillRect(229,639,54,317);
  for(let i=0;i<145;i++){
    const a=Math.floor(Math.min(i,86)*1.04),v=Math.floor(Math.max(0,i-86)*1.48);
    g.fillRect(255-a,587+i,a-v+1,1);
    g.fillRect(256+v,587+i,a-v+1,1);
  }
  disk(768,240,'#e00029');disk(768,196,'#f4f5ed');
  g.fillStyle='#121c20';g.font='bold 292px sans-serif';g.fillText('20',768,782,264);
}

// Keep the cylindrical shaft behind the roundels. A short widened sleeve
// and the painted seam at the foot soften the transition into the grass.
export function trafficPole(buf,lin,x,h,z,top,green){
  const metal=buf('metal',x,z),r=green?.036:.029;
  const shaft=lin(green?'#526c58':'#929b97'),foot=lin(green?'#354b3c':'#697172');
  const ring=[[-.08,r+.006],[.205,r+.006],[.216,r+.007],[.234,r],
    [top-.035,r],[top-.028,r+.002],[top,r+.002]];
  for(let j=0;j<=16;j++){
    const angle=Math.PI*j/8,u=Math.cos(angle),v=Math.sin(angle);
    for(const [i,[y,w]] of ring.entries()){
      const colour=i<3||i===5?foot:shaft;
      const id=metal.v(x+u*w,h+y,z+v*w,u,0,v,j/16,y,...colour);
      if(j&&i)metal.tri(id-8,id-7,id,id-8,id,id-1);
    }
  }
}

export function streetFrame(box,x,y,z){
  const metal=(u,v,d,w,h,t,col)=>
    box('metal',x+.43589*u+.9*d,y+v,z-.9*u+.43589*d,w,h,t,col,1.11977);
  metal(0,-.004,.032,1.19,.298,.027,'#5d6870');
  for(const s of [-1,1]){
    metal(s*.59,0,.049,.009,.294,.013,'#b7bab9');
    metal(0,s>0?.293:-.005,.049,1.179,.009,.013,'#9bacae');
    metal(0,.134+s*.086,.004,.65,.037,.03,'#717873');
    metal(s*.556,.25,.057,.013,.013,.005,'#abb7be');
  }
}

// Vertical disc with an unpainted metal back and rolled edge.
export function trafficDisc({buf,lin},x,y,z,turn,r,colour){
  const b=buf('metal',x,z),rim=lin('#afb5b0'),face=lin(colour);
  const u=Math.cos(turn),v=Math.sin(turn);
  const p=(w,h,d)=>[x+u*w+v*d,y+h,z-v*w+u*d];
  const front=b.v(...p(0,0,.014),v,0,u,0,0,...face);
  const rear=b.v(...p(0,0,-.014),-v,0,-u,0,0,...rim);
  for(let i=0;i<=32;i++){
    const a=Math.PI*i/16,c=Math.cos(a),s=Math.sin(a);
    const f=p(r*c,r*s,.014),q=p(r*c,r*s,-.014);
    const j=b.v(...f,v,0,u,0,0,...face);
    b.v(...q,-v,0,-u,0,0,...rim);
    b.v(...f,c*u,s,-c*v,0,0,...rim);
    b.v(...q,c*u,s,-c*v,0,0,...rim);
    if(i)b.tri(front,j-4,j,rear,j+1,j-3,j-2,j-1,j+3,j-2,j+3,j+2);
  }
  return p;
}
export function noEntry(W,x,y,z,turn=0){
  const {box}=W,p=trafficDisc(W,x,y,z,turn,.39,'#e34237');
  box('white',...p(0,-.066,.016),.623,.132,.004,'#fffaf1',turn);
  for(const h of [-.25,.25])box('metal',...p(0,h,.018),.016,.016,.009,'#714f42',turn);
}
