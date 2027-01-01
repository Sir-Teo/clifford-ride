// The touch controls. A floating stick on the left and a cluster of buttons
// on the right that changes between walking and driving. Every press ends up
// in the shared controls object and nowhere else.
import {controls} from './controls.js';
import {stickAxes} from './third-person.js';

export const reach=52;
// What is held, by finger. No DOM here, so the rules can be tested alone.
export function padState(out=controls){
  const held=new Map();
  let stick=null,locked=false,driving=false,since=0;
  const down=n=>{for(const v of held.values())if(v===n)return true;return false};
  function write(){
    const gas=down('gas'),brake=down('brake');
    out.gas=driving&&gas&&!brake?1:0;
    out.brake=driving&&brake?1:0;
    out.handbrake=driving&&down('hand');
    out.horn=driving&&down('horn');
    out.sprint=!driving&&(locked||down('sprint'));
    const a=stick?stick.a:0,b=stick?stick.b:0;
    out.steer=driving?a:0;
    out.move.x=driving?0:a;out.move.y=driving?0:b;
    out.touch=!!stick||held.size>0||locked;
  }
  return {
    get stick(){return stick},get locked(){return locked},get driving(){return driving},down,
    begin(id,x,y){if(stick)return false;stick={id,x,y,a:0,b:0};write();return true},
    move(id,x,y){
      if(stick?.id!==id)return false;
      const s=stickAxes((x-stick.x)/reach,(stick.y-y)/reach);
      const over=Math.hypot(x-stick.x,y-stick.y)-reach*1.5;
      // The base follows a thumb that drifts away, so turning back is instant.
      if(over>0){const k=over/(over+reach*1.5);stick.x+=(x-stick.x)*k;stick.y+=(y-stick.y)*k}
      stick.a=s.a;stick.b=s.b;write();return true;
    },
    press(id,name,now=0){
      if(name==='jump')out.jump();
      if(name==='sprint')since=now;
      held.set(id,name);write();
    },
    // A quick tap on Run stays on until the thumb leaves the stick.
    lift(id,now=0){
      const name=held.get(id);held.delete(id);
      if(name==='sprint')locked=!locked&&now-since<260;
      if(stick?.id===id){stick=null;locked=false}
      write();
    },
    drive(on){if(driving!==on){driving=on;locked=false;held.clear();stick=null;write()}},
    reset(){held.clear();stick=null;locked=false;write()}
  };
}
const icon={
  jump:'M12 20V5M5.5 11.5 12 5l6.5 6.5',sprint:'M5 6l6 6-6 6M12.5 6l6 6-6 6',
  gas:'M6 13.5 12 7l6 6.5M6 19l6-6.5 6 6.5',brake:'M6 5.5 12 12l6-6.5M6 11l6 6.5 6-6.5',
  hand:'M4.5 6a9.6 9.6 0 0 0 0 12M19.5 6a9.6 9.6 0 0 1 0 12M12 7.5v6M12 16.6v.1',
  horn:'M4 10v4h4l6 4.5v-13L8 10H4ZM17.5 9q2 3 0 6'
};
const list=[['sprint','Run','奔跑','foot','bRun'],['jump','Jump','跳','foot','bJump'],['hand','Handbrake','手刹','car','driveHand'],
  ['horn','Horn','喇叭','car','driveHorn'],['brake','Brake · reverse','刹车 · 倒车','car','driveBrake'],['gas','Gas','油门','car','driveGas']];

export function touchPad({state=padState(),wake}={}){
  const root=document.createElement('div');
  root.id='pad';root.hidden=true;
  root.innerHTML=list.map(([name,,,when,id])=>`<button type="button" id="${id}" class="${when}" data-pad="${name}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon[name]}"/></svg><span></span></button>`).join('');
  const stick=document.createElement('div');stick.id='stick';stick.hidden=true;stick.append(document.createElement('i'));
  const old=document.getElementById('stick');old?old.replaceWith(stick):document.body.append(stick);
  document.body.append(root);
  const buttons=[...root.children],knob=stick.firstChild;
  const show=()=>{for(const b of buttons){const on=state.down(b.dataset.pad)||b.dataset.pad==='sprint'&&state.locked;
    if(b.ariaPressed!==String(on))b.setAttribute('aria-pressed',on)}};
  function place(){
    const s=state.stick;if(stick.hidden!==!s)stick.hidden=!s;
    if(s){stick.style.transform=`translate(${s.x}px,${s.y}px)`;knob.style.transform=`translate(${s.a*40}px,${-s.b*40}px)`}
  }
  for(const b of buttons){
    b.addEventListener('pointerdown',e=>{
      if(e.button>0)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);wake?.();
      state.press(e.pointerId,b.dataset.pad,e.timeStamp);show();
    });
    // One thumb can slide between gas and brake while the other steers.
    b.addEventListener('pointermove',e=>{
      if(!state.driving||!['gas','brake'].includes(b.dataset.pad)||!e.buttons)return;
      const n=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-pad]')?.dataset.pad;
      if(n==='gas'||n==='brake')state.press(e.pointerId,n);show();
    });
    for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,e=>{state.lift(e.pointerId,e.timeStamp);show()});
    b.addEventListener('contextmenu',e=>e.preventDefault());
    for(const t of ['keydown','keyup'])b.addEventListener(t,e=>{
      if(e.key!==' '&&e.key!=='Enter')return;
      e.preventDefault();e.stopPropagation();if(e.repeat)return;
      t==='keydown'?state.press('key',b.dataset.pad,e.timeStamp):state.lift('key',e.timeStamp);show();
    });
  }
  const bare=()=>{state.reset();show();place()};
  const coarse=matchMedia('(pointer:coarse)').matches;
  let touched=coarse,visible=false;
  document.body.classList.toggle('touching',touched);
  addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touched){touched=true;document.body.classList.add('touching');sync()}},true);
  function sync(){root.hidden=!visible||!touched;if(root.hidden)bare()}
  return {
    // Offer a finger on the open view to the stick. True if it was taken.
    begin(e){
      if(e.pointerType!=='touch'||e.clientX>innerWidth*.5||!state.begin(e.pointerId,e.clientX,e.clientY))return false;
      place();return true;
    },
    move(e){if(!state.move(e.pointerId,e.clientX,e.clientY))return false;place();return true},
    end(e){if(state.stick?.id===e.pointerId){state.lift(e.pointerId);show();place()}},
    update(on,driving,lang){
      if(state.driving!==driving){state.drive(driving);root.classList.toggle('driving',driving);show();place()}
      if(visible!==on){visible=on;sync()}
      if(root.lang!==lang){root.lang=lang;buttons.forEach((b,i)=>{b.lastChild.textContent=list[i][lang==='zh'?2:1]})}
    },
    reset:bare
  };
}

// Standard-layout gamepad. Call once a frame. Returns the buttons that went
// down since the last call, for actions that aren't held.
const was=[],fresh={};
export function readGamepad(look,driving,out=controls){
  const p=typeof navigator!=='undefined'&&navigator.getGamepads?.().find?.(Boolean);
  if(!p)return null;
  const on=i=>!!p.buttons[i]?.pressed,dead=v=>Math.abs(v)<.16?0:v;
  const x=dead(p.axes[0]||0),y=dead(p.axes[1]||0);
  const used=x||y||p.buttons.some(b=>b.pressed)||readGamepad.live;
  if(used){
    out.move.x=driving?0:x;out.move.y=driving?0:-y;out.steer=driving?x:0;
    out.gas=driving?p.buttons[7]?.value||0:0;out.brake=driving?p.buttons[6]?.value||0:0;
    out.sprint=!driving&&(on(10)||on(5)||on(1));out.handbrake=driving&&on(0);out.horn=driving&&on(10);
    readGamepad.live=out.touch=!!(x||y||p.buttons.some(b=>b.pressed));
  }
  look.x=dead(p.axes[2]||0);look.y=dead(p.axes[3]||0);
  fresh.enter=on(3)&&!was[3];fresh.pause=on(9)&&!was[9];fresh.guide=on(2)&&!was[2];
  if(on(0)&&!was[0]&&!driving)out.jump();
  for(let i=0;i<17;i++)was[i]=on(i);
  return fresh;
}
