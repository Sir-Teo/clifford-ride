// WebGL 2 arrived before Canvas roundRect in several mobile browsers.
// All ride textures use a single circular radius, in local coordinates.
export function ensureRoundRect(proto=globalThis.CanvasRenderingContext2D?.prototype){
  if(!proto||proto.roundRect)return;
  Object.defineProperty(proto,'roundRect',{
    configurable:true,writable:true,
    value(x,y,w,h,radius=0){
      const r=Math.min(radius,Math.abs(w)/2,Math.abs(h)/2);
      if(!r)return this.rect(x,y,w,h);
      const X=x+w,Y=y+h;
      this.moveTo(x+Math.sign(w)*r,y);
      this.arcTo(X,y,X,Y,r);
      this.arcTo(X,Y,x,Y,r);
      this.arcTo(x,Y,x,y,r);
      this.arcTo(x,y,X,y,r);
      this.closePath();
      this.moveTo(x,y);
    }
  });
}
