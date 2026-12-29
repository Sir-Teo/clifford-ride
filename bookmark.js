// The camera keeps moving even if the browser temporarily rate-limits
// both history writes and fragment navigation. Keep only the latest view.
let pending;
export function currentBookmark(){
  return pending&&pending.href===location.href ? pending.hash : location.hash;
}

function replace(hash){
  if(/^https?:$/.test(location.protocol)){
    try{
      history.replaceState(history.state,'',hash||location.pathname+location.search);
      if(location.hash===hash)return;
    }catch(error){
      if(error.name!=='SecurityError')throw error;
    }
  }
  location.replace(hash||'#');
}

export function bookmark(hash){
  // Closing a camera can restore the URL already in the address bar.
  // That still cancels an older delayed camera change.
  if(pending)clearTimeout(pending.timer);
  pending=undefined;
  if(location.hash===hash)return;
  const href=location.href;
  replace(hash);
  if(location.hash===hash||location.href!==href)return;

  // WebKit can silently drop location.replace during a long burst.
  // Back off through the burst without overwriting Back or a typed URL.
  const request=pending={href,hash};
  const delays=[250,750,2000,4000,4000];
  let step=0;
  function retry(){
    if(pending!==request)return;
    if(location.href===href)replace(hash);
    if(location.href!==href||step===delays.length)pending=undefined;
    else request.timer=setTimeout(retry,delays[step++]);
  }
  request.timer=setTimeout(retry,delays[step++]);
}
