// Keep the speed, gear and pedals together on the right. The left half
// of the viewport remains available to the game's steering stick.
const style=`
#playerDash{
  position:fixed;right:var(--ride-right);bottom:max(18px,env(safe-area-inset-bottom));
  display:grid;gap:10px;width:clamp(136px,39vw,162px);pointer-events:none;
  user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;
  font-variant-numeric:tabular-nums;line-height:1
}
#playerDash:not([hidden]) + #hud{max-width:calc(100% - var(--ride-left) - var(--ride-right) - clamp(136px,39vw,162px) - 16px)}
#driveHelp{position:fixed;left:50%;bottom:max(25px,env(safe-area-inset-bottom));transform:translateX(-50%);
  white-space:nowrap;border-radius:22px;padding:13px 20px;font-weight:500;font-size:14px;
  color:#f0fffa;background:var(--ride-bg);box-shadow:0 3px 10px #0d302742}
#driveHelp span+span{display:none}
#driveView{
  pointer-events:auto;justify-self:end;display:flex;gap:7px;align-items:center;justify-content:center;
  padding:0 14px;min-height:44px;min-width:44px;border-radius:22px;border:1px solid #ebfff532;
  background:var(--ride-bg);color:#fff;font-size:14px;font-weight:600;box-shadow:0 3px 10px #0d302742
}
#driveView svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.8}
#driveView[aria-pressed=true]{color:#a8f0d1}
@media(min-width:850px) and (pointer:fine){
  #playerDash.seated:not(.reverse) #driveMeter{
    position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden
  }
  #playerDash.seated #driveView{position:fixed;right:var(--ride-right);top:calc(var(--ride-top) + 62px)}
  #playerDash.seated #driveHelp{top:calc(var(--ride-top) + 3px);bottom:auto}
}
#driveView:hover{background:#245043}
@media(any-pointer:coarse) and (max-height:570px){
  #driveView{position:fixed;right:calc(var(--ride-right) + 174px);bottom:max(12px,env(safe-area-inset-bottom))}
  #driveView span{display:none}
}
@media(max-width:1010px){
  #driveHelp{bottom:auto;top:calc(var(--ride-top) + 62px);font-size:13px;padding:11px 14px}
}
@media(any-pointer:coarse){
  #driveHelp{top:auto;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 151px);left:var(--ride-left);
    transform:none;font-size:13px;padding:11px 13px}
  #driveHelp span:first-child{display:none}
  #driveHelp span+span{display:inline}
}
@media(max-height:420px) and (any-pointer:coarse){#driveHelp{bottom:113px}}
#driveMeter,#drivePedals button{
  color:#fff;background:var(--ride-bg);border:1px solid #ebfff536;
  border-radius:20px;box-shadow:0 3px 12px #0e30253b
}
#driveMeter{display:grid;grid-template-columns:1fr auto auto;gap:6px;align-items:center;padding:9px 13px 10px}
#driveSpeed{font-size:34px;font-weight:600;text-align:right;letter-spacing:-.03em}
#driveMeter small{font-size:13px;color:#d2ece4;align-self:end;padding-bottom:4px}
#driveGear{margin-left:4px;display:grid;place-items:center;width:29px;height:29px;
  color:#103e33;background:#ade8ce;border-radius:9px;font:600 18px/1 Outfit,sans-serif}
#playerDash.reverse #driveGear{color:#4b3218;background:#ffdc9d}
#driveMeter i{grid-column:1/-1;height:4px;background:#dbfdf130;overflow:hidden;border-radius:3px}
#driveMeter i:before{content:'';display:block;height:100%;background:#9fe7c4;transform-origin:left;transform:scaleX(var(--level,0))}
#playerDash.braking #driveMeter i{background:#f4785d82}
#playerDash.braking #driveMeter i:before{background:#ff9875}
#drivePedals{display:none;grid-template-columns:1.08fr 1fr;grid-template-rows:50px 71px;gap:8px}
@media(any-pointer:coarse){#drivePedals{display:grid}}
#drivePedals button{
  pointer-events:auto;touch-action:none;display:grid;justify-items:center;align-content:center;gap:6px;
  font-size:14px;font-weight:600;padding:0 3px;-webkit-tap-highlight-color:transparent
}
#drivePedals button>*{pointer-events:none}
#drivePedals svg{width:26px;height:26px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}
#drivePedals #driveGas{grid-column:2;grid-row:1/3;background:#1a5b49ed;border-color:#a4edc599}
#driveGas svg{height:34px;width:34px;color:#c1f5d5}
#driveBrake svg{color:#ffae95}
#drivePedals #driveReverse{font-size:13px;color:#ffdfaa;gap:2px;border-radius:16px}
#driveReverse svg{height:16px;width:18px;stroke-width:2.5}
#drivePedals #driveGas[aria-pressed=true]{background:#a8e6c1;color:#113d31}
#drivePedals #driveReverse[aria-pressed=true]{background:#ffda9f;color:#4b3218}
#drivePedals #driveBrake[aria-pressed=true]{background:#ff9875;color:#442117}
#drivePedals button[aria-pressed=true] svg{color:inherit}
@media(max-width:380px),(max-height:430px){
  #driveMeter{gap:4px;padding:7px 10px 8px;border-radius:16px}
  #driveSpeed{font-size:29px}
  #driveMeter small{font-size:12px}
  #driveGear{height:25px;width:25px;font-size:16px}
  #drivePedals{grid-template-rows:46px 62px;gap:7px}
  #playerDash{gap:7px}
}
@media(max-width:460px) and (orientation:portrait){
  #driveMeter{
    position:fixed;left:var(--ride-left);top:var(--ride-top);width:clamp(92px,calc(100% - 238px),142px);
    height:50px;padding:6px 10px 7px;gap:4px;border-radius:17px
  }
  #driveMeter i{height:3px}
  #driveSpeed{font-size:27px}
  #driveGear{height:26px;width:26px;font-size:17px}
  #driveMeter small{font-size:12px}
  body:has(#tools.expanded) #driveMeter{visibility:hidden}
}
@media(max-width:359px) and (orientation:portrait){
  #driveMeter{padding:7px 6px;gap:3px}
  #driveSpeed{font-size:22px}
  #driveMeter small{font-size:10px}
  #driveGear{height:21px;width:21px;margin:0;border-radius:7px;font-size:15px}
}
@media(max-width:460px){
  #playerDash:not([hidden]) + #hud{align-items:flex-start;flex-direction:column-reverse;gap:6px}
  #playerDash:not([hidden]) + #hud :is(#street,#zone){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #playerDash:not([hidden]) + #hud>div:nth-child(2){max-width:100%}
}
@media(max-height:610px) and (max-width:360px){
  #playerDash:not([hidden]) + #hud #mini{width:64px;height:64px}
  #playerDash:not([hidden]) + #hud,#playerDash{bottom:max(9px,env(safe-area-inset-bottom))}
  #drivePedals{grid-template-rows:44px 54px}
}
@media(max-height:360px){
  #playerDash{bottom:max(10px,env(safe-area-inset-bottom))}
  #drivePedals{grid-template-rows:44px 54px}
}
@media(any-pointer:coarse) and (orientation:portrait){
  #playerDash.seated #driveHelp{
    top:calc(var(--ride-top) + 60px);bottom:auto;left:var(--ride-left);max-width:calc(100vw - 24px)
  }
  #playerDash.seated #driveView{bottom:calc(max(18px,env(safe-area-inset-bottom)) + 130px);right:var(--ride-right)}
}
/* Leave the right side of the windscreen and the fascia display clear.
   Thumb targets run vertically along the outer edge of a short screen. */
@media(any-pointer:coarse) and (orientation:landscape) and (max-height:600px){
  #playerDash.seated #driveView{
    position:fixed;top:var(--ride-top);left:calc(var(--ride-left) + 129px);
    right:auto;bottom:auto;padding:0;min-width:44px;min-height:44px
  }
  #playerDash.seated #driveView span{display:none}
  #playerDash.seated #driveMeter{
    position:fixed;top:var(--ride-top);left:var(--ride-left);width:122px;padding:6px 10px;gap:3px
  }
  #playerDash.seated #driveSpeed{font-size:22px}
  #playerDash.seated #driveGear{height:25px;width:25px;font-size:16px}
  #playerDash.seated #driveMeter i{height:3px}
  #playerDash.seated #drivePedals{
    justify-self:end;width:62px;grid-template-columns:1fr;
    grid-template-rows:clamp(44px,15vh,62px) clamp(46px,17vh,67px) clamp(46px,17vh,67px);gap:6px
  }
  #playerDash.seated #drivePedals button{grid-column:1;grid-row:auto;gap:1px;border-radius:16px;font-size:12px}
  #playerDash.seated #drivePedals svg{width:22px;height:22px}
  #playerDash.seated #driveHelp{top:calc(var(--ride-top) + 53px);bottom:auto}
  body:has(#tools.expanded) #playerDash.seated :is(#driveMeter,#driveView){visibility:hidden}
}
@media(any-pointer:coarse) and (orientation:landscape) and (max-width:410px){
  #playerDash.seated #driveView{left:var(--ride-left);top:calc(var(--ride-top) + 52px)}
  #playerDash.seated #driveHelp{display:none}
}
`;

const controls=[
  ['driveReverse','Reverse','倒车','M4 9l8 8 8-8M4 3l8 8 8-8'],
  ['driveBrake','Brake','刹车','M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 9v3m0 3v.1'],
  ['driveGas','Gas','油门','M5 12l7-7 7 7M5 19l7-7 7 7']
];

export function dashboard(){
  const panel=document.createElement('div');
  panel.id='playerDash';
  panel.hidden=true;
  panel.innerHTML=`<style>${style}</style>
    <div id="driveHelp"><span></span><span></span></div>
    <button id="driveView" type="button" aria-keyshortcuts="V" aria-pressed="false">
      <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.4"/>
      <path d="M3 10l7 1M21 10l-7 1M10.8 14l-1 7M13.2 14l1 7"/></svg><span></span>
    </button>
    <div id="driveMeter" role="meter" aria-valuemin="0" aria-valuemax="70">
      <span id="driveSpeed">0</span><small>km/h</small><b id="driveGear">D</b><i aria-hidden="true"></i>
    </div>
    <div id="drivePedals">${controls.map(([id,,,path])=>`
      <button id="${id}" type="button" aria-pressed="false">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg><span></span>
      </button>`).join('')}
    </div>`;
  document.body.insertBefore(panel,document.getElementById('hud'));
  const meter=panel.querySelector('#driveMeter'),speed=panel.querySelector('#driveSpeed');
  const indicator=panel.querySelector('#driveGear'),pedals=panel.querySelector('#drivePedals');
  const buttons=Array.from(pedals.querySelectorAll('button'));
  const tip=panel.querySelector('#driveHelp');
  const held=new Map();
  let gas=0,brake=false,gear='D',last=-1,stopping=false,zh=false;
  function readPedals(){
    const active=new Set(held.values()),down=buttons.map(b=>active.has(b));
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(down[i])));
    const [reverse,stop,forward]=down;
    brake=stop||reverse&&forward;
    gas=brake?0:Number(forward)-Number(reverse);
  }
  function press(id,button){
    if(button)held.set(id,button);
    else held.delete(id);
    readPedals();
  }
  function reset(){
    held.clear();
    readPedals();
  }
  for(const button of buttons){
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      press(e.pointerId,button);
    });
    // Let one thumb slide between gas and brake while the other steers.
    button.addEventListener('pointermove',e=>{
      if(!held.has(e.pointerId))return;
      const next=document.elementFromPoint(e.clientX,e.clientY);
      if(buttons.includes(next)&&next!==held.get(e.pointerId))press(e.pointerId,next);
      else if(!pedals.contains(next))press(e.pointerId,null);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      button.addEventListener(type,e=>{if(held.has(e.pointerId))press(e.pointerId,null)});
    }
    button.addEventListener('contextmenu',e=>e.preventDefault());
    for(const type of ['keydown','keyup'])button.addEventListener(type,e=>{
      if(e.key!==' '&&e.key!=='Enter')return;
      e.preventDefault();e.stopPropagation();
      if(!e.repeat)press(button,type==='keydown'?button:null);
    });
    button.addEventListener('blur',()=>{if(held.has(button))press(button,null)});
  }
  window.addEventListener('blur',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});

  const view=panel.querySelector('#driveView');
  function show(visible,chinese,inside=false){
    panel.classList.toggle('seated',inside);
    const title=chinese?'驾驶座视角':'Driver view';
    const label=inside?(chinese?'跟车视角':'Chase view'):title;
    if(view.lastElementChild.textContent!==label){
      view.lastElementChild.textContent=label;
      view.title=label+' (V)';
      view.setAttribute('aria-label',title);
      view.setAttribute('aria-pressed',String(inside));
    }
    if(!visible&&!panel.hidden)reset();
    if(visible&&panel.hidden){last=-1;gear='D'}
    if(panel.hidden!==!visible)panel.hidden=!visible;
    if(!visible||(zh===chinese&&meter.hasAttribute('aria-label')))return;
    zh=chinese;
    tip.firstChild.textContent=zh?'W / S 前进或倒车　 A / D 转向　 空格 刹车':'W / S Forward and reverse　 A / D Steer　 Space Brake';
    tip.lastChild.textContent=zh?'↔ 左手滑动转向':'↔ Drag left side to steer';
    meter.setAttribute('aria-label',zh?'车速与挡位':'Speed and gear');
    buttons.forEach((b,i)=>b.lastElementChild.textContent=controls[i][zh?2:1]);
    last=-1;
  }
  function update(car){
    if(panel.hidden||!car)return;
    if(!tip.hidden&&(Math.abs(car.v)>.6||car.steer))tip.hidden=true;
    const kmh=Math.round(Math.abs(car.v)*3.6),direction=Math.sign(car.v)||gas;
    const next=direction<0?'R':direction>0?'D':gear;
    if(kmh!==last||next!==gear){
      last=kmh;gear=next;
      speed.textContent=String(kmh);
      indicator.textContent=gear;
      panel.classList.toggle('reverse',gear==='R');
      meter.style.setProperty('--level',Math.min(kmh/70,1));
      const name=zh?(gear==='D'?'前进挡':'倒挡'):(gear==='D'?'Drive':'Reverse');
      meter.setAttribute('aria-valuenow',String(kmh));
      meter.setAttribute('aria-valuetext',kmh+(zh?' 公里每小时，':' km/h, ')+name);
    }
    if(stopping!==car.brake){
      stopping=car.brake;
      panel.classList.toggle('braking',stopping);
    }
  }
  return {show,update,reset,get gas(){return gas},get brake(){return brake}};
}
