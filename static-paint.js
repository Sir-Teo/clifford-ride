// Three calls this after uploading the last mip level. Only opt in for
// immutable, exclusively owned canvases. The app rebuilds the scene after
// context loss, and night/wet changes only affect shader uniforms.
export function releasePaint(texture){
  texture.image.width=texture.image.height=1;
  texture.onUpdate=null;
}
