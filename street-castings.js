import {paintRect} from './road-markings.js';
import {at} from './road-surface.js';
import {inlet} from './road-wear.js';

export function streetCastings(r,surface,buf,grates,lids){
  for(const [d,o] of grates){
    const [x,z,tx,tz]=at(r,d);
    const b=buf('kerb',x,z),first=b.nv;
    paintRect(b,surface,d-.425,d+.425,o-.275,o+.275);
    for(let i=first;i<b.nv;i++){
      const u=b.P[3*i]-x,v=b.P[3*i+2]-z;
      b.U[i*2]=u*tx+v*tz;
      b.U[i*2+1]=v*tx-u*tz-o;
      b.C[i*4+3]=inlet;
    }
  }
  for(const [d,o] of lids){
    const [x,z,tx,tz]=at(r,d);
    const b=buf('laneIron',x,z),first=b.nv;
    paintRect(b,surface,d-.46,d+.46,o-.46,o+.46);
    for(let i=first;i<b.nv;i++){
      const u=b.P[3*i]-x,v=b.P[3*i+2]-z;
      b.U[i*2]=.5+(u*tx+v*tz)/.92;
      b.U[i*2+1]=.5+(v*tx-u*tz-o)/.92;
    }
  }
}

// Three nested plates leave a narrow dark reveal under the lip. Each
// one is cut to the road triangles before the lifting slots are inset.
export function inspectionHatch(b,surface,lin,d,o){
  function plate(h,w,colour,y,u=0,v=0){
    const first=b.nv,tint=lin(colour).map(k=>Math.round(k*32768));
    paintRect(b,surface,d+u-h,d+u+h,o+v-w,o+v+w);
    for(let i=first;i<b.nv;i++){
      b.P[i*3+1]+=y;
      b.C.set(tint,i*4);
    }
  }
  plate(.516,.366,'#827e76',0);
  plate(.475,.325,'#403f3e',.002);
  plate(.449,.302,'#696660',.004);
  for(const s of [-1,1])plate(.021,.053,'#302f2f',.006,s*.385);
}
