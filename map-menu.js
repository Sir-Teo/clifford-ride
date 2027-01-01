import {districts} from './ride-starts.js';

// Keep all places accessible even when map labels collide or fall off screen.
export function mapControls($, pins, choose) {
  const strip=$('places'), more=$('bMore'), tools=$('tools');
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
  function closePlaces(){
    strip.hidden=true;
    tools.classList.remove('choosing');
    $('bPlaces').setAttribute('aria-expanded','false');
  }
  function pick(p){
    closePlaces();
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
    strip.hidden=false;
    tools.classList.add('choosing');
    $('bPlaces').setAttribute('aria-expanded','true');
    places.scrollLeft=0;
    $('areaMode').focus({preventScroll:true});
  };
  $('closePlaces').onclick=()=>{
    closePlaces();
    $('bPlaces').focus({preventScroll:true});
  };
  strip.addEventListener('wheel',e=>{
    const list=e.target.closest('.startList');
    if(list&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){
      list.scrollLeft+=e.deltaY;
      e.preventDefault();
    }
  },{passive:false});
  addEventListener('pointerdown',e=>{
    if(!strip.hidden&&!strip.contains(e.target))closePlaces();
  },true);
  more.onclick=()=>expand(!tools.classList.contains('expanded'));
  $('secondary').addEventListener('click',e=>{
    if(e.target.tagName==='BUTTON')expand(false);
  });
  addEventListener('pointerdown',e=>{if(!tools.contains(e.target))expand(false)});
  addEventListener('focusin',e=>{if(!tools.contains(e.target))expand(false)});
  let current='';
  return {
    closePlaces,
    update(lang,air) {
      closePlaces();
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
      if(!strip.hidden){
        if(event.key==='Escape')$('closePlaces').click();
        return true;
      }
      if(event.key==='Escape' && tools.classList.contains('expanded')) {
        expand(false);
        more.focus();
        return true;
      }
      return false;
    }
  };
}
