// The tour can change its fragment for every new viewpoint. WebKit
// sometimes rejects rapid history writes. Fall back to a fragment-only
// replacement as in an offline file, preserving Back and the 3D scene.
export function bookmark(hash){
  if(location.hash===hash)return;
  if(/^https?:$/.test(location.protocol)){
    try{
      history.replaceState(history.state,'',hash||location.pathname+location.search);
      return;
    }catch(error){
      if(error.name!=='SecurityError')throw error;
    }
  }
  location.replace(hash||'#');
}
