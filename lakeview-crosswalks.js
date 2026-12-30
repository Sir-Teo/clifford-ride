// The two west mouths of the 湖畔豪庭 passages on 湖景路. Both have
// two steel posts and outboard reflectors. See docs/lakeview-crosswalks.md.
// Paint sits on the west faces, with no hidden sides or backs.
function mark(W,x,y,z,w,h,c,slope=0){
  const pt=(u,v)=>[x,y+u*slope+v,z+u];
  W.buf('plain',x,z).quad(pt(-w/2,-h/2),pt(w/2,-h/2),pt(w/2,h/2),pt(-w/2,h/2),
    [-1,0,0],[[0,0],[1,0],[1,1],[0,1]],W.lin(c));
}

function disc(W,x,z,dog){
  const y=W.ground(x,z)+1.12,r=dog?.191:.222;
  W.cyl('metal',x+.034,y-1.22,z,.022,1.16,'#3e4043',7);
  W.walls.push([x+.034,z-.034,x+.034,z+.034]);
  const b=W.buf('plain',x,z);
  function face(offset,radius,color,side){
    const tint=W.lin(color),point=(a,k)=>b.v(x+offset,y+k*Math.sin(a),z+k*Math.cos(a),side,0,0,0,0,...tint);
    const i=point(0,0);
    let j=point(0,radius);
    for(let k=1;k<=20;k++){
      const next=point(-side*k*Math.PI/10,radius);
      b.tri(i,j,next);
      j=next;
    }
  }
  face(.009,r,'#68716e',1);
  face(-.009,r,'#aa2926',-1);
  const bar=(u,v,w,h,c)=>mark(W,x-.021,y+v,z+u,w,h,c);
  if(!dog){
    bar(0,0,.343,.078,'#fff8ea');
    return;
  }
  face(-.012,r-.027,'#f4eede',-1);
  const ink='#322f30';
  bar(0,0,.162,.068,ink);
  bar(-.092,.041,.061,.056,ink);
  for(const u of [-.061,.061])bar(u,-.053,.018,.076,ink);
  // Red slash in front of the animal silhouette.
  mark(W,x-.031,y,z,.242,.045,'#a62124',-1);
}

export function lakeviewCrosswalks(W){
  if(W.roads?.[622]?.n!=='湖景路')return;
  for(const [id,x] of [[715,121.54],[719,122.18]]){
    const [a,b]=W.roads[id].p;
    const z=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
    for(const side of [-1,1]){
      const t=z+side*.845,y=W.ground(x,t);
      W.cyl('metal',x,y+.064,t,.037,.897,'#b3b3a9',8);
      W.box('metal',x,y+.074,t,.122,.042,.16,'#726d61');
      W.walls.push([x,t-.037,x,t+.037]);
      const X=x+.43,Z=z+side*1.37,h=W.ground(X,Z);
      for(let j=0;j<5;j++)W.cyl('plain',X,h+.202*j,Z,.061,.202,j%2?'#eeeae0':'#a2362e',8);
      W.walls.push([X,Z-.062,X,Z+.062]);
      // Set the two tiers back from the clear strip used by walkers.
      for(let i=0;i<3;i++){
        const v=z+side*(1.81+i*.77),u=x+1.53;
        W.box('hedge',u,W.ground(u,v)-.241,v,1.19,1.89+.124*Math.sin(i+id),.78,'#9eae87');
        W.box('hedge',x+.34,W.ground(x+.34,v)-.154,v,.768,.653,.78,'#bfce97');
      }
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
