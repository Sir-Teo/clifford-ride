// A map you can drag, pinch, scroll and tap, used by the opening and by the
// pause screen. It draws only when something changes and gives its pixels
// back when closed.
import {clampView,zoomAt,toScreen,toWorld,paintEstate} from './estate-map.js';

const maxZoom=6;
// Stay sharp on a phone without a canvas many times the screen.
export const paneRatio=(w,h,dpr,budget)=>Math.max(.75,Math.min(dpr||1,2,Math.sqrt(budget/(w*h))));

export function mapPane(canvas,{map,lang,calm,budget=1500000,inset=()=>({l:0,r:0,t:0,b:0}),clear=()=>[],marks,tap,nudge}){
  const g=canvas.getContext('2d',{alpha:false});
  const view={x:(map.box[0]+map.box[1])/2,z:(map.box[2]+map.box[3])/2,s:.2},touches=new Map();
  let model=map,w=0,h=0,ratio=1,queued=0,goal=null,moved=0,wide=0,shown=false,last=0;
  function measure(){
    const W=canvas.clientWidth,H=canvas.clientHeight;
    if(!W||!H)return false;
    const k=paneRatio(W,H,devicePixelRatio,budget);
    if(W!==w||H!==h||k!==ratio||canvas.width!==Math.round(W*k)){
      w=W;h=H;ratio=k;canvas.width=Math.round(w*k);canvas.height=Math.round(h*k);
    }
    return true;
  }
  function paint(now){
    queued=0;
    if(!shown||!measure())return;
    if(goal){
      const k=calm?1:1-Math.exp(-Math.min(64,now-last||16)/110);
      for(const i of ['x','z'])view[i]+=(goal[i]-view[i])*k;
      view.s*=Math.pow(goal.s/view.s,k);
      if(Math.abs(Math.log(goal.s/view.s))<.004&&Math.hypot(goal.x-view.x,goal.z-view.z)*view.s<.6){Object.assign(view,goal);goal=null}
    }
    last=now;
    paintEstate(g,model,view,w,h,ratio,lang(),clear(w,h));
    marks?.(g,(x,z)=>toScreen(view,w,h,x,z),view.s);
    if(goal)draw();
  }
  function draw(){if(!queued&&shown)queued=requestAnimationFrame(paint)}
  // Put a place in the middle of the glass that no panel covers.
  function focus(x,z,s=view.s,now){
    if(!measure())return;
    const i=inset(w,h),v=clampView({x,z,s},model.box,w,h,maxZoom);
    v.x=x-(i.l-i.r)/2/v.s;v.z=z-(i.t-i.b)/2/v.s;
    goal=v;if(now||calm){Object.assign(view,v);goal=null}
    draw();
  }
  function fit(now){
    if(!measure())return;
    const i=inset(w,h),b=model.box;
    focus((b[0]+b[1])/2,(b[2]+b[3])/2,Math.min((w-i.l-i.r)/(b[1]-b[0]),(h-i.t-i.b)/(b[3]-b[2])),now);
  }
  // Bring a point back into the open part of the map, and no more than that.
  function reveal(x,z){
    const i=inset(w,h),[a,b]=toScreen(goal||view,w,h,x,z);
    if(a<i.l+30||a>w-i.r-30||b<i.t+50||b>h-i.b-20)focus(x,z,(goal||view).s);
  }
  function zoom(f,px=w/2,py=h/2){goal=null;zoomAt(view,w,h,px,py,f,model.box,maxZoom);draw()}
  const spot=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  function spread(){const [a,b]=[...touches.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
  canvas.addEventListener('pointerdown',e=>{
    if(e.button>0)return;
    canvas.setPointerCapture?.(e.pointerId);goal=null;
    touches.set(e.pointerId,spot(e));
    moved=touches.size>1?99:0;if(touches.size===2)wide=spread();
  });
  canvas.addEventListener('pointermove',e=>{
    const p=touches.get(e.pointerId);if(!p)return;
    const q=spot(e),dx=q[0]-p[0],dz=q[1]-p[1];
    moved+=Math.abs(dx)+Math.abs(dz);touches.set(e.pointerId,q);
    if(moved<6)return;
    const n=touches.size;
    view.x-=dx/view.s/n;view.z-=dz/view.s/n;clampView(view,model.box,w,h,maxZoom);
    if(n===2){
      const [a,b]=[...touches.values()],d=spread();
      if(wide>8)zoomAt(view,w,h,(a[0]+b[0])/2,(a[1]+b[1])/2,d/wide,model.box,maxZoom);
      wide=d;
    }
    draw();
  });
  const end=e=>{
    const p=touches.get(e.pointerId);if(!touches.delete(e.pointerId))return;
    if(e.type==='pointerup'&&moved<6&&p)tap?.(...toWorld(view,w,h,p[0],p[1]),view.s);
  };
  for(const t of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,end);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?30:1)))*.0032),...spot(e));
  },{passive:false});
  canvas.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(d){const k=(e.shiftKey?60:14)/view.s;nudge?.(d[0]*k,d[1]*k)}
    else if(e.key==='+'||e.key==='=')zoom(1.35);
    else if(e.key==='-')zoom(1/1.35);
    else return;
    e.preventDefault();e.stopPropagation();
  });
  const watch=new ResizeObserver(()=>draw());
  return {view,draw,focus,fit,reveal,zoom,
    get scale(){return view.s},
    use(next){model=next;draw()},
    open(){shown=true;watch.observe(canvas);measure();draw()},
    // Zero pixels: a closed map costs no memory on a phone.
    close(){shown=false;watch.disconnect();touches.clear();goal=null;canvas.width=canvas.height=0}
  };
}
