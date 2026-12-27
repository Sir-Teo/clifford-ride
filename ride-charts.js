import {villas,replacedGardenBuilding} from './garden-lane.js';
import {shopRings,courtRings} from './mingwang-site.js';
import {platformRings,gallery,galleryWidth} from './oldyard-site.js';
import {yardApron} from './oldyard-apron.js';
import {yardLinkPlan} from './oldyard-link.js';
import {siteBuildings} from './hupan-site.js';
function surface(canvas){
  const {width:w,height:h}=canvas.getBoundingClientRect();
  const scale=Math.min(2,window.devicePixelRatio||1);
  // Moving the route marker must not reallocate the chart every 200 ms.
  const width=Math.round(w*scale),height=Math.round(h*scale);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.lineJoin=ctx.lineCap='round';
  return {ctx,w,h};
}

// The route planner opens after landmark generation. At that point the
// runtime footprints include courtyard villas and merged walk-up blocks.
// Metro entrances have dedicated geometry, so keep their surface outlines.
export function mapFootprints(world){
  const shops=world.D.mingdu?.shops??[];
  if(!world.tops?.length){
    const plans=siteBuildings(world.D).filter(b=>
      b!==world.metroSite?.underground&&!replacedGardenBuilding(b));
    return plans.map(b=>world.pts(b[4])).concat(villas.map(v=>v.p),shops);
  }
  // compact.json rounds many villas to centimetres. Draw the original group
  // once, including the two detailed rows already present in the 3D world.
  const compact=world.tops.some(t=>t.gardenVilla===true);
  const outlines=compact
    ?world.tops.filter(t=>!t.gardenVilla).map(t=>t.p).concat(villas.map(v=>v.p))
    :world.tops.map(t=>t.p);
  for(const entrance of world.metroSite?.portals??[])outlines.push(world.pts(entrance.ring));
  return outlines.concat(shops);
}

// Render the same local coordinates and northern orientation as the road audit.
export function paintMap(canvas,world,trip,footprints=mapFootprints(world)){
  const {ctx,w,h}=surface(canvas);
  const points=trip.course;
  const xx=points.map(p=>p[0]),zz=points.map(p=>p[1]);
  const xmin=Math.min(...xx),xmax=Math.max(...xx),zmin=Math.min(...zz),zmax=Math.max(...zz);
  const k=Math.min((w-76)/Math.max(xmax-xmin,125),(h-74)/Math.max(zmax-zmin,125));
  const cx=(xmax+xmin)/2,cz=(zmax+zmin)/2;
  const project=([x,z])=>[w/2+(x-cx)*k,h/2-3+(z-cz)*k];
  function line(p){
    ctx.moveTo(...project(p[0]));
    for(let i=1;i<p.length;i++)ctx.lineTo(...project(p[i]));
  }
  function plot(path,color,width){
    ctx.beginPath();
    line(path);
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  ctx.fillStyle='#dce9d7';
  ctx.fillRect(0,0,w,h);
  for(const [,ring,holes] of world.D.water){
    ctx.beginPath();
    for(const r of [ring,...holes])line(world.pts(r));
    ctx.fillStyle='#89c7d3';
    ctx.fill('evenodd');
  }
  for(const ring of [...world.D.breeze?.pools??[],...world.D.huoli?.pools??[]]){
    ctx.beginPath();
    line(ring);
    ctx.fillStyle='#89c7d3';
    ctx.fill();
  }
  if(world.D.mingwang){
    for(const rings of [shopRings,courtRings]){
      ctx.fillStyle=rings===shopRings?'#c49b80':'#8ebdc0';
      for(const ring of rings){
        ctx.beginPath();
        line(ring);
        ctx.fill();
      }
    }
  }
  if(world.D.oldYard){
    ctx.beginPath();
    line(yardApron);
    ctx.fillStyle='#e6e4d8';
    ctx.fill();
    ctx.beginPath();
    for(const ring of platformRings)line(ring);
    ctx.fillStyle='#98babc';
    ctx.fill();
    plot(gallery,'#98babc',galleryWidth*k);
    plot(yardLinkPlan,'#99a799',4.8*k);
  }
  ctx.beginPath();
  for(const ring of footprints){
    if(Math.abs(ring[0][0]-cx)>w/2/k+250 || Math.abs(ring[0][1]-cz)>h/2/k+250)continue;
    line(ring);
  }
  ctx.fillStyle='#becfc1';
  ctx.fill();
  for(const r of world.roads)if(r.c<=8)plot(r.p,'#fbfdf5',Math.max(.7,r.w*k));
  plot(points,'#fff',7);
  plot(points,'#db5227',4);
  const a=project(points[0]),b=project(points.at(-1));
  const gap=Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(const [[px,py],id,color,side] of [[a,'A','#155344',1],[b,'B','#b23c19',-1]]){
    // Short screens can put both stops less than one badge apart.
    let x=px,y=py;
    if(gap<28){
      x+=side*17*(gap?(a[0]-b[0])/gap:1);
      y+=side*17*(gap?(a[1]-b[1])/gap:0);
      ctx.beginPath();
      ctx.moveTo(px,py);
      ctx.lineTo(x,y);
      ctx.lineWidth=4;
      ctx.strokeStyle=color;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x,y,12,0,2*Math.PI);
    ctx.fillStyle=color;
    ctx.fill();
    ctx.strokeStyle='white';
    ctx.lineWidth=2;
    ctx.stroke();
    ctx.fillStyle='white';
    ctx.textAlign='center';
    ctx.font='bold 13px system-ui';
    ctx.fillText(id,x,y+4.5);
  }
  ctx.fillStyle='#163d34';
  ctx.font='bold 12px system-ui';
  ctx.fillText('N',w-17,20);
  ctx.beginPath();
  ctx.moveTo(w-17,25);
  ctx.lineTo(w-12,38);
  ctx.lineTo(w-17,35);
  ctx.lineTo(w-22,38);
  ctx.fill();
  const size=[500,250,100,50,25,10,5].find(m=>m*k<.27*w);
  ctx.textAlign='left';
  ctx.fillText(size+' m',12,h-16);
  ctx.fillRect(12,h-12,size*k,2);
  return p=>{
    const [x,y]=project(p);
    return [x/w*100,y/h*100];
  };
}

export function paintProfile(canvas,{samples,min,max},index){
  const {ctx,w,h}=surface(canvas);
  const X=i=>5+(w-10)*i/(samples.length-1);
  const Y=i=>{
    const j=Math.floor(i),a=samples[j],b=samples[j+1]??a;
    return 6+(h-13)*(max-a-(b-a)*(i-j))/Math.max(1,max-min);
  };
  ctx.beginPath();
  samples.forEach((v,i)=>ctx.lineTo(X(i),Y(i)));
  ctx.strokeStyle='#9ddfbc';
  ctx.lineWidth=2;
  ctx.stroke();
  ctx.lineTo(w-5,h);
  ctx.lineTo(5,h);
  const fade=ctx.createLinearGradient(0,0,0,h);
  fade.addColorStop(0,'#80cfab88');
  fade.addColorStop(1,'#80cfab0d');
  ctx.fillStyle=fade;
  ctx.fill();
  ctx.beginPath();
  ctx.strokeStyle='#ffcb96';
  ctx.moveTo(X(index),Y(index));
  ctx.lineTo(X(index),h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(X(index),Y(index),4.5,0,2*Math.PI);
  ctx.fillStyle='#ffcb96';
  ctx.fill();
}
