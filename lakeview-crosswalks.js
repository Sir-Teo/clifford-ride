// The two west mouths of the 湖畔豪庭 passages on 湖景路. Both have
// two steel posts and outboard reflectors. See docs/lakeview-crosswalks.md.
// Paint sits on the west faces, with no hidden sides or backs.
function mark(W,x,y,z,w,h,c){
  const pt=(u,v)=>[x,y+v,z+u];
  W.buf('plain',x,z).quad(pt(-w/2,-h/2),pt(w/2,-h/2),pt(w/2,h/2),pt(-w/2,h/2),
    [-1,0,0],[[0,0],[1,0],[1,1],[0,1]],W.lin(c));
}

function disc(W,x,z,dog){
  const y=W.ground(x,z)+1.12,r=dog?.191:.222;
  const pole=x+.029;
  W.cyl('metal',pole,y-1.22,z,.022,1.16,'#3e4043',7);
  W.walls.push([pole,z-.034,pole,z+.034]);
  // Paint and rim share an untextured batch so the plaster grid
  // never crosses the white enamel. Seat the rear face on the pole.
  const b=W.buf('white',x,z),red=W.lin('#aa2926'),back=W.lin('#68716e'),ivory=W.lin('#f4eede');
  const n=20,start=b.nv;
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,u=Math.cos(a),v=Math.sin(a);
    for(const side of [-1,1]){
      const X=x+side*.009;
      b.v(X,y+r*v,z+r*u,side,0,0,0,0,...(side<0?red:back));
      b.v(X,y+r*v,z+r*u,0,v,u,0,0,...back);
    }
    const k=start+4*i,j=start+4*((i+1)%n);
    b.tri(k+1,k+3,j+3,k+1,j+3,j+1);
    if(i>1)b.tri(start,k-4,k,start+2,k+2,k-2);
  }
  function paint(d,c,points){
    const k=b.nv;
    for(const [u,v] of points)b.v(x-d,y+v,z+u,-1,0,0,0,0,...c);
    for(let i=2;i<points.length;i++)b.tri(k,k+i-1,k+i);
  }
  if(!dog){
    paint(.012,ivory,[[-.17,-.039],[.17,-.039],[.17,.039],[-.17,.039]]);
    return;
  }
  paint(.012,ivory,Array.from({length:n},(_,i)=>{
    const a=i*2*Math.PI/n;
    return [(r-.027)*Math.cos(a),(r-.027)*Math.sin(a)];
  }));
  // Raised tail on the left, muzzle facing the path.
  const ink=W.lin('#292729'),dogPart=p=>paint(.015,ink,p);
  dogPart([[-.078,.032],[.054,.033],[.063,-.038],[-.07,-.024]]);
  dogPart([[.019,.011],[.048,.081],[.078,.082],[.066,-.02]]);
  dogPart([[.043,.077],[.057,.099],[.085,.099],[.091,.078],[.119,.064],[.113,.042]]);
  dogPart([[-.064,.004],[-.116,.052],[-.111,.084],[-.049,.024]]);
  for(const s of [-1,1])dogPart([[s*.031,-.016],[s*.059,-.015],[s*.063,-.1],[s*.04,-.1]]);
  paint(.018,red,[[-.14,.11],[-.11,.14],[.14,-.11],[.11,-.14]]);
}

// The five paint bands share a shaft. Only the exposed top needs a lid.
function reflector(W,x,y,z){
  const B=W.buf('plain',x,z),red=W.lin('#a2362e'),white=W.lin('#eeeae0');
  const ring=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
  for(let j=0;j<5;j++){
    const start=B.nv;
    for(const [i,[u,v]] of ring.entries()){
      const a=start+i*2,b=start+((i+1)%8)*2;
      for(const k of [0,1])
        B.v(x+.061*u,y+.202*(j+k),z+.061*v,u,0,v,i/8,k,...(j%2?white:red));
      B.tri(a,a+1,b,b,a+1,b+1);
    }
  }
  const top=B.nv;
  for(const [u,v] of ring)B.v(x+.061*u,y+1.01,z+.061*v,0,1,0,u,v,...red);
  for(let i=1;i<7;i++)B.tri(top,top+i+1,top+i);
}

export function lakeviewCrosswalks(W){
  if(W.roads?.[622]?.n!=='湖景路')return;
  for(const [id,x] of [[715,121.54],[719,122.18]]){
    const [a,b]=W.roads[id].p;
    const z=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
    for(const side of [-1,1]){
      const t=z+side*.845,y=W.ground(x,t);
      W.cyl('metal',x,y+.13,t,.037,.897,'#b3b3a9',8);
      W.box('metal',x,y+.14,t,.122,.042,.16,'#726d61');
      W.walls.push([x,t-.037,x,t+.037]);
      const X=x+.43,Z=z+side*1.37,h=W.ground(X,Z);
      reflector(W,X,h,Z);
      W.walls.push([X,Z-.062,X,Z+.062]);
      // Set the two tiers back from the clear strip used by walkers.
      const v=z+side*2.58,u=x+1.53;
      W.box('hedge',u,W.ground(u,v)-.241,v,1.19,1.89,2.32,'#9eae87');
      W.box('hedge',x+.34,W.ground(x+.34,v)-.154,v,.768,.653,2.32,'#bfce97');
    }
    disc(W,x+1.42,z+1.207,false);
    if(id===719){
      disc(W,x+1.12,z-1.19,true);
      // The plaque on the first hedge has a pale border and a green
      // point against yellow. The lettering is illegible in the panorama.
      const u=x+.919,v=z-1.65,h=W.ground(u,v)+1.024;
      W.box('plain',u,h-.131,v,.052,.262,.46,'#e3d5aa');
      mark(W,u-.031,h,v,.43,.236,'#cea447');
      mark(W,u-.035,h,v-.056,.318,.236,'#285341');
      const pt=(d,t)=>[u-.035,h+t,v+d];
      W.buf('plain',u,v).quad(pt(.103,-.118),pt(.215,-.005),pt(.215,.005),pt(.103,.118),
        [-1,0,0],[[0,0],[1,.5],[0,1],[0,.5]],W.lin('#285341'));
    }
  }
}
