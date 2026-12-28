// The photographed gate has a blue enamel plate over the transom.
// The names and numbers come from the map. See docs/kangyi-map.md.
import * as T from './lib/three.module.min.js';
import {louvredEnd} from './diewu-site.js';
import {gardenAddresses} from './garden-addresses.js';

export function gardenPlates(site,compact=false){
  const {cv,tx,mats,night,buf}=site;
  const labels=[...gardenAddresses(site)].filter(({b,side})=>!side&&!louvredEnd(b));
  if(!labels.length)return;
  const scale=compact?1:2,cols=14,rows=Math.ceil(labels.length/cols);
  const w=56*cols,h=32*rows,[c,g]=cv(w*scale,h*scale);
  g.scale(scale,scale);
  g.fillStyle='#113871';
  g.fillRect(0,0,w,h);
  g.textAlign='center';
  g.textBaseline='middle';
  g.fillStyle=g.strokeStyle='#fdf9ef';
  const signs=new Map();
  for(const [i,{street,number,outline}] of labels.entries()){
    const x=i%cols*56,y=Math.floor(i/cols)*32;
    g.strokeRect(x+4.5,y+4.5,47,23);
    g.font='bold 9px "PingFang SC",sans-serif';
    g.fillText(street,x+28,y+10,43);
    g.font='bold 13px Arial,sans-serif';
    g.fillText(String(number),x+28,y+21.5);
    // Leave a blue gutter around every sign for the smaller mip levels.
    const l=(x+3)/w,r=(x+53)/w,b=1-(y+28)/h,t=1-(y+4)/h;
    const uv=[[l,b],[r,b],[r,t],[l,t]];
    signs.set(outline.join(),uv);
    signs.set(outline.reverse().join(),uv);
  }
  const map=tx(c);
  mats.gardenNumber=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
    emissiveIntensity:.12,side:T.DoubleSide,roughness:.49});
  night.push([mats.gardenNumber,.49,.12]);
  return (p,{x,y,z,nx,nz},base,d)=>{
    const uv=signs.get(p.join());
    if(!uv)return false;
    // Use the outward normal so reversed outline winding cannot mirror text.
    const corner=(s,h)=>[x+nx*d+nz*s,y+base+h,z+nz*d-nx*s];
    buf('gardenNumber',x,z).quad(corner(-.1755,0),corner(.1755,0),
      corner(.1755,.17),corner(-.1755,.17),[nx,0,nz],uv,[1,1,1]);
    return true;
  };
}
