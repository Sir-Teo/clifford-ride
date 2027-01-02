// Shop row of 活力花园二期 along 鸿福路, with the brick lane, its bays and
// the wheel stops. From the street views named in docs/street-view-hongfu.md.
import {streetBarriers} from './street-barriers.js';
import {paint,strip} from './street-marks.js';

const tile='#806b60',dark='#3a322f',pale='#d9d8d2',uv=[[0,0],[1,0],[1,1],[0,1]];
// Front faces, [x, X, z], stepped back towards 学院路.
const fronts=[[171.6,181.6,-619.6],[181.6,189.4,-618.2],[189.4,194,-619],[194,207.2,-622.2]];
const back=-628.6;

function entrance(g,w,h){
  g.clearRect(0,0,w,h);g.fillStyle='#f4f2ec';g.textAlign='center';g.textBaseline='middle';
  g.font='600 '+h*.56+'px "Noto Sans SC","PingFang SC",sans-serif';g.fillText('活力花园Ⅱ',w/2,h*.33,w);
  g.font='600 '+h*.25+'px Arial,sans-serif';g.fillText('DYNAMIC  GARDEN',w/2,h*.82,w);
}
// White fascia with a blue roundel. The shop's name stays out.
function shopBoard(g,w,h){
  g.fillStyle='#eef1f1';g.fillRect(0,0,w,h);g.fillStyle='#2b6fb3';
  g.beginPath();g.arc(h*.62,h*.5,h*.34,0,7);g.fill();g.fillStyle='#eef1f1';
  g.beginPath();g.ellipse(h*.68,h*.44,h*.2,h*.11,-.6,0,7);g.fill();
  g.fillStyle='#2b6fb3';for(let i=0;i<Math.floor((w-h*1.3)/(h*.5));i++)g.fillRect(h*1.2+i*h*.5,h*.34,h*.36,h*.34);
}

export function huoli2Podium(env){
  const {box,buf,ground,solid,sign,items,lin,cyl}=env;
  for(const [x,X,z] of fronts){
    const m=(x+X)/2,w=X-x,d=z-back,y=ground(m,z)+.16;
    box('plain',m,y-.5,z-d/2,w,7.5,d,tile);solid(m,z-d/2,w,d);
    // Flat canopy over the footway, string courses and a deep cornice.
    box('plain',m,y+3.72,z+.55,w+.3,.16,1.5,pale);box('plain',m,y+3.66,z+.6,w+.1,.07,1.3,'#9a9791');
    box('plain',m,y+6.5,z+.2,w+.3,.2,.55,'#5f4e46');box('plain',m,y+6.8,z+.3,w+.5,.24,.8,'#8c786c');
    const n=Math.max(1,Math.round(w/3.4)),s=w/n;
    const pane=(mat,u,v,b,h,f,c,t=uv)=>{
      const p=(a,q)=>[a,y+q,z+f];
      buf(mat,u,z).quad(p(u,b),p(v,b),p(v,b+h),p(u,b+h),[0,0,1],t,lin(c));
    };
    for(let i=0;i<n;i++){
      const u=x+i*s,c=u+s/2,door=x===181.6||i%2===0;
      pane('streetWindow',u+.42,u+s-.42,.05,3.05,.03,x===181.6?'#6a625a':'#b9b6ab',
        [[2.003+(i%4),0],[2.997+(i%4),0],[2.997+(i%4),1],[2.003+(i%4),1]]);
      for(const k of [u+.42,c,u+s-.42])box('metal',k,y+.02,z+.06,.07,3.1,.09,x===181.6?'#5d4a3d':dark);
      box('metal',c,y+3.05,z+.06,s-.8,.1,.1,dark);
      if(!door)box('plain',c,y,z+.05,s-.84,.5,.08,'#6d5a50');
      // Upper windows: a bay with pale frames or a glazed balcony.
      pane('lobbyGlass',u+.5,u+s-.5,4.35,1.75,.03,'#6e7b80');
      for(const k of [u+.5,c,u+s-.5])box('metal',k,y+4.35,z+.06,.06,1.75,.07,'#4a4d4e');
      box('plain',c,y+4.2,z+.14,s-.8,.14,.3,'#b9aca0');
      if(i%2)buf('rail',u,z).quad([u+.45,y+4.35,z+.3],[u+s-.45,y+4.35,z+.3],[u+s-.45,y+5.3,z+.3],[u+.45,y+5.3,z+.3],[0,0,1],[[0,0],[2.4,0],[2.4,1],[0,1]],lin('#4c5152'));
      // Wall lamp on each pier.
      box('metal',u+.18,y+2.1,z+.1,.13,.42,.13,'#2b2724');box('white',u+.18,y+2.16,z+.17,.09,.28,.02,'#e7d5a8');
      if(x>=189&&i<4)sign('',c,y+3.33,z+.16,0,s-.7,.72,{draw:shopBoard,streetPlate:true,glow:.18});
    }
  }
  // Entrance canopy with its lettering standing on the edge.
  {
    const x=185.3,z=-618.2,y=ground(x,z)+.16;
    box('plain',x,y+3.7,z+1.15,6.3,.34,2.5,'#cfcac0');box('plain',x,y+3.64,z+1.15,6.1,.08,2.3,'#6f675e');
    sign('',x,y+4.72,z+2.2,0,4.7,1.25,{draw:entrance,streetPlate:true,glow:.5,pixelsPerMetre:90});
    for(const s of [-2.3,2.3]){
      box('plain',x+s,y-.1,z+.95,.75,.85,.6,'#e4e1d9');box('plain',x+s,y+.72,z+.95,.7,.1,.5,'#b0613d');solid(x+s,z+.95,.75,.6);
    }
  }
  // Slabs in front of the shops, then the brick lane with its bays.
  const sheet=(a,X,z,Z,h,mat,tint,k)=>{
    const n=Math.ceil((X-a)/2.5),m=Math.max(1,Math.ceil(Math.abs(Z-z)/2.5));
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=(s,t)=>{const x=a+(X-a)*s/n,v=z+(Z-z)*t/m;return [x,ground(x,v)+h,v]};
      const P=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      buf(mat,a,z).quad(...P,[0,1,0],P.map(([x,,z])=>[x*k,z*k]),tint);
    }
  };
  for(const [x,X,z] of fronts)sheet(x,X,z,-614.7,.16,'pave',[.72,.7,.66],.45);
  sheet(171.6,207.2,-614.7,-614.52,.165,'kerb',[.5,.48,.44],.5);
  const lay=paint(env,[.6,.58,.52]),bays=p=>lay(p,-.052);
  for(let x=172.6;x<206;x+=5.6)strip(bays,x,-614.4,x+.7,-611.7,.1);
  strip(bays,172.6,-611.7,206,-611.7,.1);
  streetBarriers(env,[{type:'blocks',line:[[173.2,-614.1],[206.2,-614.1]],pitch:3.3,link:'bar',height:.16,base:-.2}]);
  // Frangipani in a round bed, pots and the tables of the cafe.
  for(const [x,z] of [[178.4,-616.6],[192.6,-616.3]]){
    const y=ground(x,z)+.16;
    cyl('plain',x,y-.1,z,1.05,.42,'#8b7d72',14,1);cyl('hedge',x,y+.3,z,.95,.26,'#8d5f55',10,.85);solid(x,z,1.9,1.9);
    items.push({k:0,x,z,s:.42,crown:1,c:[.85,1.05,.5],lift:.3,azimuth:x},{k:2,x,z,s:1.9,lift:1.7,c:[.85,1.05,.5],azimuth:x+1});
  }
  for(let i=0;i<4;i++){
    const x=172.8+i*1.5,z=-617.1,y=ground(x,z)+.16;
    cyl('metal',x,y,z,.05,.7,dark,6);box('plain',x,y+.7,z,.7,.05,.7,'#3c3936');
    for(const s of [-.55,.55]){box('metal',x+s,y+.4,z,.36,.05,.38,'#2b2a29');box('metal',x+s*1.25,y+.42,z,.04,.42,.38,'#2b2a29')}
  }
  const paints=[[.55,.56,.57],[.06,.065,.07],[.05,.06,.08],[.7,.7,.68]];
  for(const [i,x] of [176,187.2,193,198.6].entries())items.push({k:4,x,z:-612.95,s:Math.PI/2,c:paints[i]});
}
