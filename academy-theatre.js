// Looking south across the pool from the International wing. The gallery
// shows two window rows below the pale roof and a short rounded awning.
// The rear edge follows the change of direction in the theatre wall.
const ivory='#ebece8',stone='#c8c4bb',frame='#b6bdc1';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const back=x=>x<=361?-184:-185-(x-361)*6/19;
export function makeAcademyTheatre(W,t){
  const l=345.65,r=378.65,front=-194,mid=(l+r)/2,y=t.lo-.34;
  const box=(x,h,z,w,H,d,col,m='plain')=>W.box(m,x,y+h,z,w,H,d,col);
  const b=W.buf('plain',mid,front);
  const wall=(x,z,X,Z)=>W.walls.push([x,z,X,Z]);
  const side=(x,X,z,Z)=>b.quad([x,y-.65,z],[X,y-.65,Z],[X,y+7.31,Z],[x,y+7.31,z],
    [-Math.sign(Z-z),0,Math.sign(X-x)],uv,W.lin(ivory));
  side(r,l,front,front);
  side(l,l,front,back(l));
  side(r,r,back(r),front);
  wall(r,front,l,front);
  wall(l,front,l,back(l));
  wall(r,back(r),r,front);
  box(mid,-.6,front,33.06,.89,.19,stone);
  box(mid,3.43,front,33.19,.19,.34,ivory);
  box(mid,3.37,front,33,.073,.21,stone);
  for(const x of [l+.16,r-.16])box(x,-.53,front,.37,7.76,.36,ivory);

  // The metal roof slopes toward the pool. Seal the wedge at each end.
  const rise=z=>y+7.45+(z-front)*.057;
  const eave=front-.42;
  const sheet=(a,c,z,Z)=>{
    const A=[a,rise(z),z],B=[c,rise(Z),Z],C=[c,rise(eave),eave],D=[a,rise(eave),eave];
    b.quad(A,B,C,D,[0,.9984,-.0569],uv,W.lin('#eee6d3'));
    b.quad([a,y+7.24,z],[a,y+7.24,eave],[c,y+7.24,eave],[c,y+7.24,Z],
      [0,-1,0],uv,W.lin(stone));
  };
  sheet(l-.27,361.04,-183.92,-183.92);
  sheet(361.04,r+.27,-184.91,back(r+.27)+.09);
  box(mid,7.18,eave,33.62,.27,.16,ivory);
  for(const sign of [-1,1]){
    const x=sign===1?r+.27:l-.27,z=back(x)+.08;
    const q=[[x,y+7.24,eave],[x,rise(eave),eave],[x,rise(z),z],[x,y+7.24,z]];
    if(sign<0)q.reverse();
    b.quad(...q,[sign,0,0],uv,W.lin(ivory));
  }

  const glass=W.buf('foyer',mid,front);
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
    const x=mid+(i-2)*6.26,door=!j&&i===0,a=door?.02:.84+3.56*j,h=door?2.75:2.06;
    const z=front-.057,w=door?3.71:3.15;
    glass.quad([x+w/2,y+a,z],[x-w/2,y+a,z],[x-w/2,y+a+h,z],[x+w/2,y+a+h,z],
      [0,0,-1],uv,[.59,.75,.78]);
    for(let k=-2;k<=2;k++)box(x+k*w/4,a,z-.036,.063,h,.09,frame,'metal');
    for(const f of door?[0,.76,1]:[0,.33,.67,1])box(x,a+h*f-.03,z-.046,w,.06,.082,frame,'metal');
    if(!door)box(x,a-.105,z-.04,w+.23,.11,.3,stone);
  }
  // Quarter-circle hood with four visible metal ribs and a free path below.
  const a=347.14,c=355.69;
  const at=(x,i,d=0)=>[x,y+2.44+(1.04+d)*Math.cos(i*Math.PI/16),
    front-(1.96+d)*Math.sin(i*Math.PI/16)];
  for(let i=0;i<8;i++){
    const theta=(i+.5)*Math.PI/16;
    const normal=[0,1.96*Math.cos(theta),-1.04*Math.sin(theta)];
    const n=normal.map(v=>v/Math.hypot(...normal));
    const strip=(L,R,d,col)=>b.quad(at(L,i,d),at(R,i,d),at(R,i+1,d),at(L,i+1,d),n,uv,W.lin(col));
    strip(a,c,0,'#d7bd8a');
    for(let j=0;j<4;j++){
      const x=a+(c-a)*j/3;
      strip(x-.045,x+.045,.029,'#827a68');
    }
  }
  box((a+c)/2,2.39,front-1.96,c-a+.12,.095,.082,frame,'metal');
}
