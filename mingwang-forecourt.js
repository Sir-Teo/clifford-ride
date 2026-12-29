import {forecourtTrees,forecourt} from './mingwang-site.js';
import {planterSprays} from './planter-sprays.js';

function tile(W,p){
  const x0=Math.floor(Math.min(...p.map(q=>q[0]))),z0=Math.floor(Math.min(...p.map(q=>q[1])));
  const x1=Math.ceil(Math.max(...p.map(q=>q[0]))),z1=Math.ceil(Math.max(...p.map(q=>q[1])));
  const rand=W.rng(903+x0);
  W.patch(x0,z0,x1,z1,12,(g,w,d)=>{
    g.beginPath();
    for(const [i,[x,z]]of p.entries())g[i?'lineTo':'moveTo'](x-x0,z-z0);
    g.closePath();g.clip();
    g.fillStyle='#747472';g.fillRect(0,0,w,d);
    for(let j=0;j<d/.6667;j++)for(let i=-1;i<w;i++){
      const x=i+.5*(j%2),z=j*2/3;
      const color=rand()*.071+.627;
      g.fillStyle='rgb('+Math.round(color*255)+','+Math.round(color*251)+','+Math.round(color*240)+')';
      g.fillRect(x+.018,z+.014,.969,.635);
    }
    for(const z of [-629,-622.7,-619]){
      g.fillStyle='#6c6e6a';g.fillRect(0,z-z0,w,.219);
      g.fillStyle='#dad6ca';g.fillRect(0,z-z0-.09,w,.09);
    }
    for(let x=636;x<725;x+=7.5){
      g.fillStyle='#898982';g.fillRect(x-x0,-630-z0,.18,11.08);
      g.fillRect(x-x0+.37,-630-z0,.075,11.08);
    }
    for(let i=0;i<3*w*d;i++){
      g.fillStyle=i%2?'#716b6138':'#fff9e931';g.fillRect(rand()*w,rand()*d,.109,.109);
    }
    // Avoid painting up the sides of the drive. Its asphalt and
    // painted kerb strips sit above this plane.
  },.048);
}

function bed(W,x,z,w){
  const g=W.ground(x,z);
  W.box('plain',x,g-.39,z,w,.73,1.77,'#9a9284');
  W.box('white',x,g+.34,z,w+.11,.12,1.82,'#dbd4bf');
  W.box('plain',x,g+.46,z,w-.47,.017,1.39,'#473726');
  W.solid(x,z,w+.11,1.82);
  planterSprays(W,[x-w/2+.24,z],[x+w/2-.24,z],g+.47,1.4,.43);
}
export function makeForecourt(W){
  for(const p of forecourt)tile(W,p);
  for(const t of forecourtTrees)bed(W,t.x,t.z,3.13);
  bed(W,671.3,-621.64,4.23);
  bed(W,678.1,-621.64,3.74);
  // Brushed posts set back from the live carriageway. Two openings
  // line up with the ground floor fire and bicycle approaches.
  for(let i=0;i<33;i++){
    const x=640.6+i*2.42;
    // Behind the parked cars, keep a clear route to the 5座 lobby.
    const z=x>652&&x<666||x>679&&x<694?-623.77:-619.58+(x-641)*.009;
    if(x>648&&x<656||x>663&&x<669||x>697&&x<707)continue;
    const g=W.ground(x,z);
    W.cyl('metal',x,g,z,.113,.14,'#554c43',10);
    W.cyl('metal',x,g+.14,z,.078,.625,'#b0ada7',10);
    W.cyl('metal',x,g+.765,z,.08,.082,'#333535',10);
    W.cyl('white',x,g+.847,z,.078,.053,'#d8c7a0',10);
    W.solid(x,z,.22,.22);
  }
}
