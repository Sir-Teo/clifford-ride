// Keep all places accessible even when map labels collide or fall off screen.
export function mapControls($, pins, choose) {
  const dialog=$('places'), more=$('bMore'), tools=$('tools');
  function expand(on) {
    more.setAttribute('aria-expanded',String(on));
    tools.classList.toggle('expanded',on);
  }
  for(const p of pins) {
    p.b=document.createElement('button');
    p.b.onclick=()=>choose(p);
    $('pins').append(p.b);
    p.row=document.createElement('button');
    p.row.onclick=()=>{
      dialog.close();
      choose(p);
      $('view').focus({preventScroll:true});
    };
    $('placeList').append(p.row);
  }
  $('bPlaces').onclick=()=>{
    expand(false);
    dialog.showModal();
    $('placeList').scrollTop=0;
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
      for(const p of pins) {
        for(const button of [p.b,p.row]) {
          const subtitle=document.createElement('small');
          subtitle.textContent=zh?p.en:p.zh;
          button.replaceChildren(zh?p.zh:p.en,subtitle);
        }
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
