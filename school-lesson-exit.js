// Classroom coordinates have +x towards the windows, +z along the rows.
// Each reachable cell stores a single step back towards the door. Allocate
// only for a visitor off the main aisles, and release with the floor mask.
import {classX,doorZ,width} from './international-ground.js';
import {frontX,entranceZ} from './international-axis.js';

const sill=entranceZ-(classX-frontX),aisle=sill-width/2;
const hall=entranceZ-2.26;

function routes(floor,root){
  const {w,h,x0,z0,cell}=floor.grid;
  const back=new Uint8Array(w*h),queue=new Uint16Array(w*h);
  const delta=[0,1,-1,w,-w];
  let n=1;
  queue[0]=root;
  back[root]=5;
  for(let i=0;i<n;i++){
    for(let j=1;j<=4;j++){
      const k=queue[i]+delta[j];
      if(back[k])continue;
      const x=x0+(k%w+.5)*cell,z=z0+(Math.floor(k/w)+.5)*cell;
      if(x<.32-width/2||!floor.safe(x,z)){back[k]=6;continue}
      back[k]=j;
      queue[n++]=k;
    }
  }
  return {back,delta};
}

export function lessonExit(floor,x,z,door){
  const line=[[x,z]];
  if(z<sill-.32){
    if(!floor||Math.abs(z-aisle)<.12&&x>=door){
      if(Math.abs(x-door)>.12)line.push([door,aisle]);
    }else if(z<aisle-.12||Math.abs(x-door)>.12){
      const {w,x0,z0,cell}=floor.grid;
      const index=(u,v)=>Math.floor((u-x0)/cell)+w*Math.floor((v-z0)/cell);
      const root=index(.44-width/2,doorZ);
      const {back,delta}=floor.exitRoutes??=routes(floor,root);
      let k=index(aisle-z,x-door+doorZ);
      if(!back[k]||back[k]===6)return;
      // Merge consecutive steps into a straight run for the rotating map.
      while(k!==root){
        const step=back[k];
        do{k-=delta[step]}while(back[k]===step);
        line.push([door+z0+(Math.floor(k/w)+.5)*cell-doorZ,aisle-x0-(k%w+.5)*cell]);
      }
    }
  }
  line.push([door,hall]);
  return line;
}
