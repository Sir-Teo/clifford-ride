// Photograph the live scene at eye height. The canvas excludes the HUD.
// No retained drawing buffer, upload, or second full-size render target.
export function walkCamera({$,cam,player,look,key,resetInput,draw,language,time,rain,frame}){
  const panel=$('lens'),button=$('openLens'),shutter=$('shutter');
  let pose;
  function labels(){
    const zh=language()==='zh';
    for(const [id,en,cn] of [
      ['openLens','Camera (P)','拍照 (P)'],['lensClose','Back to walking','继续步行'],
      ['lensIn','Zoom in','放大'],['lensOut','Zoom out','缩小'],
      ['shutter','Save picture','保存照片']
    ]){
      const el=$(id);el.title=zh?cn:en;
      el.setAttribute('aria-label',el.title);
    }
    $('lensTime').textContent=$('bTime').textContent;
    $('lensRain').textContent=$('bRain').textContent;
    $('lensRain').setAttribute('aria-pressed',$('bRain').getAttribute('aria-pressed'));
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
      pose=null;
    }else{
      pose={h:player.h,tilt:look.y,zoom:cam.zoom};
      const reference=frame?.();
      look.y=reference?.tilt??Math.min(.88,look.y+.073);
      player.v=player.dx=player.dz=0;
      labels();
      zoom((reference?.zoom??1)/cam.zoom);
    }
    panel.hidden=!pose;
    document.body.classList.toggle('takingPhoto',!!pose);
    $('view').focus({preventScroll:true});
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
    if(k==='tab'||e.target.tagName==='BUTTON'&&(k==='enter'||k===' '))return true;
    e.preventDefault();
    if(k.startsWith('arrow'))key[k]=1;
    if(e.repeat)return true;
    if(k==='escape')toggle();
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
  shutter.onclick=save;
  $('lensIn').onclick=()=>zoom(1.25);
  $('lensOut').onclick=()=>zoom(.8);
  $('lensTime').onclick=()=>{time();labels()};
  $('lensRain').onclick=()=>{rain();labels()};
  return {get active(){return !!pose},zoom,labels,handle,aim};
}
