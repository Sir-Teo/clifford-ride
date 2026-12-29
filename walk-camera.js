// Photograph the live scene at eye height. The canvas excludes the HUD.
// No retained drawing buffer, upload, or second full-size render target.
import {currentBookmark} from './bookmark.js';
import {Euler} from './lib/three.module.min.js';
import {roomFilms,setFilmSource} from './school-film-links.js';

const rad=Math.PI/180;
export function walkCamera({$,cam,player,look,key,resetInput,draw,language,time,rain,frame,
  room,cameraShots,bookmark}){
  const panel=$('lens'),button=$('openLens'),shutter=$('shutter');
  const shots=$('roomShots'),rotation=new Euler();
  let pose;
  function caption(zh){
    shots.hidden=!pose?.views?.length;
    if(shots.hidden)return;
    const {id,view,views}=pose;
    $('shotNumber').textContent=view<0?(zh?'当前视角':'Your view'):(view+1)+' / '+views.length;
    setFilmSource($('shotSource'),roomFilms[id]?.[view+1],zh);
  }
  function labels(){
    const zh=language()==='zh';
    for(const [id,en,cn] of [
      ['openLens','Camera (P)','拍照 (P)'],['lensClose','Back to walking','继续步行'],
      ['lensIn','Zoom in','放大'],['lensOut','Zoom out','缩小'],
      ['shutter','Save picture','保存照片'],
      ['shotPrev','Previous view ([)','上个视角 ([)'],['shotNext','Next view (])','下个视角 (])']
    ]){
      const el=$(id);el.title=zh?cn:en;
      el.setAttribute('aria-label',el.title);
    }
    $('lensTime').textContent=$('bTime').textContent;
    $('lensRain').textContent=$('bRain').textContent;
    $('lensRain').setAttribute('aria-pressed',$('bRain').getAttribute('aria-pressed'));
    caption(zh);
  }
  function zoom(factor){
    cam.zoom=Math.min(4,Math.max(.76,cam.zoom*factor));
    cam.updateProjectionMatrix();
    $('lensZoom').textContent=cam.zoom.toFixed(1)+'×';
  }
  function toggle(){
    resetInput();
    if(pose){
      player.h=pose.h;look.y=pose.tilt;
      cam.zoom=pose.zoom;cam.updateProjectionMatrix();
      if(pose.mat)pose.mat.visible=pose.visible;
      if(pose.view>=0)bookmark(pose.hash);
      pose=null;
      shots.hidden=true;
      setFilmSource($('shotSource'));
    }else{
      const inside=room?.(),id=inside?.id,mat=inside?.marker?.mat;
      // A direct numbered link starts in the camera. Closing it should
      // reopen the walk on reload. Preserve other approach bookmarks.
      const hash=currentBookmark().replace(/^(#school\/[a-z]+)\/\d+$/,'$1');
      pose={h:player.h,tilt:look.y,zoom:cam.zoom,id,mat,visible:mat?.visible,
        views:id&&cameraShots(id),view:-1,hash};
      if(mat)mat.visible=false;
      const reference=inside?null:frame?.();
      pose.aspect=reference?.aspect;
      look.y=reference?.tilt??Math.min(.88,look.y+.073);
      player.v=player.dx=player.dz=0;
      labels();
      zoom((reference?.zoom??1)/cam.zoom);
    }
    panel.hidden=!pose;
    document.body.classList.toggle('takingPhoto',!!pose);
    $('view').focus({preventScroll:true});
  }
  // A preset moves only the lens. Drag, arrows and zoom keep using the
  // live camera controls. The body stays in its original aisle and level.
  function openShot(index){
    if(!pose)toggle();
    const view=pose.views?.[index];
    if(!view)return false;
    pose.view=index;
    player.h=view[3]*rad;look.y=view[4]*rad;
    zoom(1/cam.zoom);
    caption(language()==='zh');
    bookmark('#school/'+pose.id+'/'+(index+1));
    return true;
  }
  function step(delta){
    const n=pose?.views?.length;
    if(n)openShot(pose.view<0?(delta>0?0:n-1):(pose.view+delta+n)%n);
  }
  function place(P,Q,aspect){
    if(!pose||pose.view<0)return false;
    const [x,y,z,,,lens,portrait]=pose.views[pose.view];
    const amount=portrait?Math.min(1,Math.max(0,(.94-aspect)/.36)):0;
    const heading=player.h+(portrait?.turn??0)*rad*amount;
    const fov=Math.min(99,lens*(1+(portrait?.widen??0)*amount)/Math.min(1,Math.sqrt(aspect)));
    P.set(x,y,z);
    Q.setFromEuler(rotation.set(look.y,-heading,0,'YXZ'));
    if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
    return true;
  }
  function save(){
    draw();
    $('view').toBlob(blob=>{
      if(!blob)return;
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);
      link.download='Qifu · '+$('street').textContent+'.png';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    },'image/png');
  }
  function handle(e){
    if(e.metaKey||e.altKey||e.ctrlKey)return false;
    const k=e.key.toLowerCase();
    if(k==='p'){if(!e.repeat)toggle();return true}
    if(!pose)return false;
    if(k==='tab'||e.target.tagName==='BUTTON'&&(k==='enter'||k===' ')||
      e.target.tagName==='A'&&k==='enter')return true;
    e.preventDefault();
    if(k.startsWith('arrow'))key[k]=1;
    if(e.repeat)return true;
    if(k==='escape')toggle();
    if(k==='['||k===']')step(k==='['?-1:1);
    if(k==='home'&&pose?.view>=0)openShot(pose.view);
    if(k==='enter'||k===' ')save();
    if(k==='t')$('lensTime').click();
    if(k==='r')$('lensRain').click();
    if(k==='+'||k==='=')zoom(1.25);
    if(k==='-')zoom(.8);
    return true;
  }
  function aim(dt){
    const k=dt*1.24/cam.zoom;
    player.h+=((key.arrowright||0)-(key.arrowleft||0))*k;
    look.y=Math.max(-.96,Math.min(1.13,look.y+((key.arrowup||0)-(key.arrowdown||0))*k));
  }
  button.onclick=$('lensClose').onclick=toggle;
  $('shotPrev').onclick=()=>step(-1);
  $('shotNext').onclick=()=>step(1);
  shutter.onclick=save;
  $('lensIn').onclick=()=>zoom(1.25);
  $('lensOut').onclick=()=>zoom(.8);
  $('lensTime').onclick=()=>{time();labels()};
  $('lensRain').onclick=()=>{rain();labels()};
  return {get active(){return !!pose},get aspect(){return pose?.aspect},zoom,labels,handle,aim,openShot,place};
}
