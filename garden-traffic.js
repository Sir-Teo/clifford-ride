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
