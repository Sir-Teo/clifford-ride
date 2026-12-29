// The March 2026 Open Day lists the two challenges and room numbers.
// Table arrangements and these working models are illustrative.
import {ink,steel,pearl,paint} from './school-fittings.js';

export function boatBoard(rect,text,shape,g){
  const blue='#1a4461',sea='#2796b2',sky='#e1f4f7',gold='#ffc14e';
  const triangle=(pts,c)=>{shape(pts,c,2);g.fillStyle=c;g.fill()};
  rect(0,0,1024,500,sky);
  text(512,82,'Can your boat carry more?',60,blue);
  rect(0,366,1024,134,sea);
  for(let i=0;i<15;i++)rect(20+i*67,373+11*(i%3),35,4,'#83d2d9');
  triangle([[324,301],[702,301],[626,378],[404,378]],blue);
  rect(333,310,360,9,gold);
  rect(479,126,9,181,blue);
  triangle([[473,143],[473,287],[351,287]],'#ee7350');
  triangle([[500,127],[659,287],[500,287]],gold);
  for(let k=0;k<3;k++){
    const x=200+k*312;
    text(x,461,['Design','Build','Test'][k],41,pearl);
  }
  text(185,218,'Sail',41,blue);
  text(819,302,'Hull',41,blue);
  rect(233,209,156,4,blue);rect(677,290,96,4,blue);
  for(const k of [0,1]){
    const x=k*512;
    rect(x,504,510,316,sky);
    text(x+255,563,k?'SINK':'FLOAT',48,blue);
    rect(x+23,667,464,127,sea);
    for(let j=0;j<(k?3:1);j++)for(let i=0;i<3;i++)
      rect(x+187+i*47,621+k*93-j*39,42,35,'#eb8952');
    const r=660+k*93;
    triangle([[x+114,r],[x+396,r],[x+342,r+34],[x+168,r+34]],blue);
  }
}

// Shallow grade-two water trays. Folded paper sails are double-sided,
// with separate facets for the coloured panels and the small pennants.
export function buildBoats(W,b,s,h){
  const x=s*1.932,z=3.544,y=h+.173,rim=s<0?'#2c62a3':'#c2463a';
  b(x,h+.004,z,2.46,.153,1.002,rim);
  W.plane('metal',x,y,z,2.44,.992,'#68c3d5');
  for(const k of [-1,1]){
    b(x,h+.143,z+k*.49,2.48,.065,.041,rim);
    b(x+k*1.213,h+.143,z,.052,.065,.973,rim);
    b(x+k*1.245,h+.137,z,.082,.038,.212,rim);
  }
  for(let j=0;j<41;j++){
    const u=x+1.09*Math.cos(1.78*j),v=z+.41*Math.sin(2.94*j);
    W.plane('plain',u,y+.001,v,.046+.096*(j%3)/2,.012,j%3?'#95dfe2':'#58afc6');
  }
  const mesh=W.buf('plain');
  for(const i of [-1,0,1]){
    const u=x+i*.734,v=z+(i?-.161:.212)*s,c=paint[2+i+s];
    W.plane('plain',u,y+.002,v,.563,.226,'#4197a9');
    for(let j=0;j<5;j++)b(u,y+.003,v+(j-2)*.043,.556-.041*Math.abs(j-2),.046,.042,'#cd975b');
    for(const a of [-1,1])b(u+a*.143,y+.048,v,.049,.019,.212,'#e9c184');
    b(u-.031,y+.049,v,.012,.429,.012,ink);
    function sail(pts,col){
      const k=mesh.nv;
      for(const [dx,dy] of pts)mesh.v(u+dx,y+dy,v,0,0,1,0,0,...W.lin(col));
      mesh.tri(k,k+1,k+2,k+2,k+1,k);
    }
    sail([[-.042,.118],[-.042,.382],[-.219,.118]],pearl);
    sail([[-.017,.106],[.225,.106],[-.017,.416]],c);
    sail([[-.021,.418],[.109,.455],[-.021,.48]],'#e44a36');
  }
  // Counters and card for the next load test.
  for(let j=0;j<9;j++){
    const u=x+s*(.812-j%3*.121);
    b(u,h+.003,z+2.68+Math.floor(j/3)*.114,.097,.098,.096,paint[j%4],.03*j);
  }
  for(let j=0;j<4;j++)b(x,h+.004+j*.009,z+2.718,.408,.009,.292,paint[2+j],j*.135);
  W.cyl('plain',x-.319,h+.003,z+2.69,.077,.05,'#d09848',12);
  W.cyl('plain',x-.319,h+.053,z+2.69,.052,.002,pearl,12);
}

export function buildCars(W,b,z,h){
  // Twin lanes on a bench in 108. The finish and the axle alignment
  // marks face the centre aisle. Tyres and hubs turn about the z axis.
  const x=2.066;
  b(x,h+.004,z,3.012,.04,.567,'#ba854a');
  for(const k of [-1,0,1])b(x,h+.044,z+k*.269,3.004,.042,.014,'#efcb8b');
  for(let i=0;i<2;i++){
    const v=z+(i?-.134:.134),u=x+(i?.604:-.234),col=i?'#c54026':'#2576a6';
    for(let j=0;j<6;j++)for(let k=0;k<2;k++)
      W.plane('plain',x-1.346+k*.042,h+.045,v+(j-2.5)*.042,.042,.042,(j+k)%2?ink:pearl);
    for(let j=0;j<25;j++)W.plane('plain',x-1.186+j*.1,h+.045,v+.099,.008,j%5?.021:.045,ink);
    b(u,h+.089,v,.383,.054,.154,col);
    b(u+.031,h+.142,v,.194,.077,.137,'#396075');
    b(u+.031,h+.215,v,.19,.019,.144,col);
    b(u+.012,h+.142,v,.016,.077,.141,steel);
    b(u-.19,h+.095,v,.013,.027,.126,pearl);
    for(const k of [-1,1]){
      const X=u+.122*k;
      W.beam('metal',W.V(X,h+.094,v-.113),W.V(X,h+.094,v+.113),.018,.018,steel);
      for(const a of [-1,1]){
        const Z=v+.094*a;
        for(let j=0;j<3;j++)b(X,h+.049,Z,.089,.09,.031,ink,0,0,j*Math.PI/6);
        b(X,h+.071,Z,.046,.046,.036,pearl);
      }
    }
  }
}
