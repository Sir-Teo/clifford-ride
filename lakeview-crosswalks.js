// The two west mouths of the 湖畔豪庭 passages on 湖景路. Both have
// two steel posts and outboard reflectors. See docs/lakeview-crosswalks.md.
function disc(W,x,z,dog){
  const y=W.ground(x,z)+1.12,r=dog?.191:.222;
  W.cyl('metal',x,y-1.22,z,.022,1.16,'#3e4043',7);
  W.walls.push([x,z-.034,x,z+.034]);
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
  const bar=(u,v,w,h,c,angle=0)=>W.box('plain',x-.021,y+v-h/2,z+u,.007,h,w,c,angle);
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
  W.box('plain',x-.031,y-.016,z,.009,.032,.344,'#a62124',0,-.79);
}

export function lakeviewCrosswalks(W){
  if(W.roads?.[622]?.n!=='湖景路')return;
  for(const [id,x] of [[715,121.54],[719,122.18]]){
    const [a,b]=W.roads[id].p;
    const z=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
    for(const side of [-1,1]){
      const t=z+side*.845,y=W.ground(x,t);
      W.cyl('metal',x,y+.064,t,.037,.897,'#b3b3a9',8);
      W.cyl('metal',x,y+.145,t,.067,.149,'#7e7a70',8);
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
    if(id===719)disc(W,x+1.12,z-1.19,true);
  }
}
