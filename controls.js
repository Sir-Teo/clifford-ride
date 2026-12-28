import {districts} from './ride-starts.js';

// Keep all places accessible even when map labels collide or fall off screen.
export function mapControls($, pins, choose) {
  const dialog=$('places'), more=$('bMore'), tools=$('tools');
  function expand(on) {
    more.setAttribute('aria-expanded',String(on));
    tools.classList.toggle('expanded',on);
  }
  const streets=$('streetList'),places=$('placeList');
  function setStreets(on){
    streets.hidden=!on;
    places.hidden=on;
    $('areaMode').setAttribute('aria-pressed',String(!on));
    $('streetMode').setAttribute('aria-pressed',String(on));
  }
  $('streetMode').onclick=()=>setStreets(true);
  $('areaMode').onclick=()=>setStreets(false);
  function pick(p){
    dialog.close();
    choose(p);
    $('view').focus({preventScroll:true});
  }
  function label(button,{en,zh},chinese){
    const subtitle=document.createElement('small');
    subtitle.textContent=chinese?en:zh;
    button.replaceChildren(chinese?zh:en,subtitle);
  }
  for(const p of pins) {
    p.b=document.createElement('button');
    p.b.onclick=()=>choose(p,'label');
    $('pins').append(p.b);
    p.row=document.createElement('button');
    p.row.onclick=()=>pick(p);
    places.append(p.row);
  }
  $('bPlaces').onclick=()=>{
    expand(false);
    setStreets(false);
    dialog.showModal();
    places.scrollTop=0;
  };
  $('closePlaces').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target===dialog) dialog.close();
  });
  more.onclick=()=>expand(!tools.classList.contains('expanded'));
  $('secondary').addEventListener('click',e=>{
    if(e.target.tagName==='BUTTON')expand(false);
  });
  addEventListener('pointerdown',e=>{if(!tools.contains(e.target))expand(false)});
  addEventListener('focusin',e=>{if(!tools.contains(e.target))expand(false)});
  let current='';
  return {
    update(lang,air) {
      $('bPlaces').hidden=!air;
      expand(false);
      if(current===lang)return;
      current=lang;
      const zh=lang==='zh';
      more.setAttribute('aria-label',zh?'更多选项':'More options');
      $('bPlaces').textContent=zh?'地点':'Places';
      $('pHeading').textContent=zh?'选择出发点':'Choose a starting point';
      $('closePlaces').setAttribute('aria-label',zh?'关闭':'Close');
      $('areaMode').textContent=zh?'地点':'Places';
      $('streetMode').textContent=zh?'街道':'Streets';
      streets.replaceChildren();
      for(const [en,cn,rows] of districts){
        const heading=document.createElement('h3');
        heading.textContent=zh?cn:en;
        streets.append(heading);
        for(const [id,english,chinese] of rows){
          const b=document.createElement('button');
          b.dataset.start='#'+id;
          label(b,{en:english,zh:chinese},zh);
          b.onclick=()=>pick({hash:b.dataset.start});
          streets.append(b);
        }
      }
      for(const p of pins) {
        for(const button of [p.b,p.row])label(button,p,zh);
        p.w=p.h=undefined;
      }
    },
    handleKey(event) {
      if(dialog.open)return true;
      if(event.key==='Escape' && tools.classList.contains('expanded')) {
        expand(false);
        more.focus();
        return true;
      }
      return false;
    }
  };
}
