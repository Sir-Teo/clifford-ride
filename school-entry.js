// A school bookmark needs only the active room. Defer estate data, assets,
// collision, outdoor materials and vehicle setup until the visitor exits.
import {display} from './ride-display.js';
import {drawingRatio} from './graphics.js';
import {ensureRoundRect} from './canvas-compat.js';
import {schoolLink,schoolTour} from './school-tour.js';
import {bookmark} from './bookmark.js';

export async function visitSchool(screen){
  const start=schoolLink(location.hash);
  if(!start)return;
  const $=id=>document.getElementById(id);
  const canvas=$('view');
  const {R,PO,graphics}=display(canvas,matchMedia('(pointer:coarse)').matches);
  const {compact,maxSize}=graphics;
  let language='en';
  try{if(localStorage.getItem('ride-lang')==='zh')language='zh'}catch{}
  document.documentElement.lang=language==='zh'?'zh-CN':'en';
  ensureRoundRect();
  let frame,resizeTimer,exit,failed;
  const finished=new Promise((resolve,reject)=>{exit=resolve;failed=reject});
  const lost=event=>{
    event.preventDefault();
    failed(Object.assign(new Error('WebGL context lost'),{rideStage:'context'}));
  };
  const redraw=()=>{
    frame=0;
    try{if(tour.active)tour.render()}catch(error){failed(error)}
  };
  const tour=schoolTour({$,PO,compact,bookmark,resetInput(){},language:()=>language,
    wake(){frame||=requestAnimationFrame(redraw)},onLeave:exit});
  const size=()=>{
    if(innerWidth<1||innerHeight<1)return;
    R.setDrawingBufferSize(innerWidth,innerHeight,drawingRatio(innerWidth,innerHeight,devicePixelRatio,compact,maxSize));
    PO.size();
    tour.resize();
  };
  const resize=()=>{
    if(!graphics.mobileSafari)return size();
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(size,110);
  };
  addEventListener('resize',resize);
  canvas.addEventListener('webglcontextlost',lost);
  try{
    size();
    tour.open(...start);
    tour.render();
    graphics.clear();
    window.ride={mode:'school',quality:compact?'compact':'full',R,PO};
    screen.remove();
    await finished;
  }finally{
    cancelAnimationFrame(frame);
    clearTimeout(resizeTimer);
    removeEventListener('resize',resize);
    canvas.removeEventListener('webglcontextlost',lost);
    if(tour.active)tour.leave();
    delete window.ride;
    document.body.append(screen);
  }
}
