import {eLaneCorner} from './kornville-e-lane.js';
// The trees on the boulevard obscure most of the ironwork. The low
// bank, dark red clumps and larger folded leaves face the pavement.
import {northRail,kornvillePanel} from './kangyi-stone.js';
import {border} from './huoli-greens.js';

export function broadLeaves({buf,ground},x,z,i,scale=1){
  const leaves=buf('plain',x,z),y=ground(x,z);
  for(let j=0;j<6;j++){
    const a=2.4*j+i,c=Math.cos(a),s=Math.sin(a),H=(1.217+.5*Math.cos(8*a))*scale;
    const point=(r,h,w)=>[x+c*r-s*w,y+h*H,z+s*r+c*w];
    const stem=point(.053,.166,0),neck=point(.247,.565,0);
    const rib=point(.47,.862,0),tip=point(.696,1,0);
    const uv=[[0,0],[1,0],[1,1],[0,1]];
    for(const k of [-1,1]){
      const root=point(.17,.42,k*.022),base=point(.26,.529,k*.164);
      const mid=point(.49,.824,k*.221),end=point(.632,.964,k*.139);
      const normal=[-.742*c-k*.34*s,.592,-.742*s+k*.34*c];
      const colour=k<0?[.058,.162,.066]:[.081,.219,.098];
      leaves.quad(stem,root,base,neck,normal,uv,colour);
      leaves.quad(neck,base,mid,rib,normal,uv,colour);
      leaves.quad(rib,mid,end,tip,normal,uv,colour);
    }
  }
}

export const northEnd=[-500.91-2*.922,northRail-14*4.157];
export function northGarden(W){
  // Return from the rounded gate corner, then follow the bank.
  for(let i=1;i<=14;i++){
    const s=i<=2?.922:0;
    kornvillePanel(W,-500.91-.922*Math.min(2,i),northRail-i*4.157,-s,-4.157);
  }
  border(W,[[-501.503,488.76],[-501.362,475.08],[-501.65,459.12],[-501.52,436.87]],.824,.399);
  eLaneCorner(W);
  for(let i=0;i<17;i++)broadLeaves(W,-501.834,488.93-i*3.198+.44*Math.cos(i*21),i);
}
