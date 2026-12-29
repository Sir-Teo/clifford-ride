// East from the pedestrian plate on 绿怡东路. Only the first few
// metres of the splay are visible. Join the shelter to the cascade
// on the level strip between the palms. See docs/estate-green-gaps.md.
const lip=106.58,west=110.66,east=112.7,half=1.28;
const centre=x=>-38.51-.58*Math.max(0,x-lip);
export const southOpening=[centre(lip)-half,centre(lip)+half];
export function southPaving(x,z){
  // Include boundary vertices rounded to the Float32 position buffer.
  const pad=.001;
  return z>=-83.9-pad&&z<=-21.5+pad&&x>=105.03-pad&&x<=east+pad&&
    (x>=west-pad||Math.abs(z-centre(x))<=half+pad);
}
export const southLift=x=>.097+.139*Math.min(1,Math.max(0,(109.04-x)/2.56));

export function southWalk({ground,box,buf,walls}){
  const pave=buf('pave',109,-39),stone=buf('parkTiles',109,-39),up=[0,1,0];
  const point=(x,z)=>[x,ground(x,z)+southLift(x),z];
  const flags=(a,b,c,d,colour)=>{
    const q=[a,b,c,d];
    pave.quad(...q,up,q.map(([x,,z])=>[x*.68,z*.68]),colour);
  };
  const rim=[.84,.79,.72],tile=[1.31,1.24,1.15];
  const a=centre(west)-half,b=centre(west)+half;
  for(const [start,end,open] of [[-83.9,a],[a,b,true],[b,-21.5]]){
    const n=Math.ceil((end-start)/1.44);
    for(let i=0;i<n;i++){
      const z=start+(end-start)*i/n,Z=start+(end-start)*(i+1)/n;
      const strip=(x,X,c)=>flags(point(x,z),point(x,Z),point(X,Z),point(X,z),c);
      strip(west,west+.105,open?tile:rim);
      strip(west+.105,east-.105,tile);
      strip(east-.105,east,rim);
    }
  }
  const stops=[105.03,106.48,lip,107.81,109.04,west];
  for(let i=1;i<stops.length;i++){
    const x=stops[i-1],X=stops[i];
    const p=(x,s)=>point(x,centre(x)+s*half);
    flags(p(x,-1),p(x,1),p(X,1),p(X,-1),tile);
    if(x<lip)continue;
    // Short tiled cheeks below the hedge, following the falling paving.
    for(const s of [-1,1]){
      const end=(x,h)=>[x,ground(x,centre(x)+s*half)+southLift(x)+h,centre(x)+s*half];
      const A=end(x,-.26),B=end(X,-.26),C=end(X,.47),D=end(x,.47);
      stone.quad(A,B,C,D,[-.502*s,0,-.865*s],[[x,0],[X,0],[X,.78],[x,.78]],[.92,.91,.88]);
      const u=(X+x)/2;
      box('plain',u,(C[1]+D[1])/2-.039,centre(u)+s*(half+.07),.21,.081,(X-x)*1.157+.012,'#b1a496',-1.045);
      walls.push([x,A[2],X,B[2]]);
    }
  }
  // The split yellow / green plaque is readable as a footprint, not text.
  const z=southOpening[0]-.36,y=ground(lip,z)+1;
  box('plain',lip-.026,y,z,.046,.208,.385,'#224230');
  box('plain',lip-.052,y+.02,z-.117,.015,.166,.106,'#dcc15a');
  for(let i=0;i<2;i++)box('plain',lip-.052,y+.061+i*.059,z+.053,.015,.018,.119+i*.057,'#dedab2');
}

// Retain the packed instances and their random draw order.
export function southPlants(t){
  const {x,z,k}=t;
  if(k>2||x<106.2||x>136||z< -120||z> -23)return;
  if(!k){
    const r=Math.sin(x+1.83*z);
    t.s=(x<109||x>134?1.31:1.54)+.12*r;
    t.crown=r<-.24?1:0;
  }
  if(x>114)return;
  if(x>=107&&x<111&&z>=-79&&z< -74){
    if(k===0)t.z=-81;
    else if(k===2)t.x=107.63;
  }
  if(t.x>=110.13&&t.x<113.34&&z>-85)t.x=113.89;
  if(t.x<=110.66&&Math.abs(t.z-centre(t.x))<1.86)t.z=centre(t.x)+(t.z<centre(t.x)?-2:2);
}

// Back row seen beyond the tilted roofs on the return flight. Fill
// the largest gaps without changing the seeded roadside trees.
export function southBelt(){
  const out=[];
  function plant(x,z,k,s,c){
    out.push({x,z,k,s,c,azimuth:z*2.4,stretch:1+.08*Math.sin(x+z)});
  }
  for(const [x,z] of [[117,-97],[129,-84],[124,-78],[131,-73],[124,-59],[123,-49],
    [132,-43],[126,-39],[114.9,-34],[120.5,-28],[130,-27]])
    plant(x,z,0,1.48+.19*Math.sin(z),[.79,.96,.74]);
  for(let i=0;i<24;i++){
    const z=-82+i*2.51;
    plant(114.5+.84*Math.sin(i),z,2,1.23+.31*Math.cos(2*i),[.67,.84,.58]);
  }
  return out;
}
