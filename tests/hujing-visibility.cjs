// Full graphics only. Use the same frozen scene for both wall selections.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('survey/84.46/813.627/0/-5/68/1.6',[async p=>{
  const results=await p.evaluate(async()=>{
    const {ground,mats}=await import('./world.js'),{cam,R,render}=ride;
    const gl=R.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    const pixels=new Uint8Array(w*h*4),reference=new Uint8Array(pixels.length);
    const tile=mats.hujingTile,original=tile.clippingPlanes;
    function frame(planes,out){
      // An empty set clips no pixels but removes the material from the
      // opaque wall candidates, just like an independently clipped mesh.
      tile.clippingPlanes=planes;
      render();
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,out);
      if(gl.getError())throw Error('WebGL readback');
      const {triangles,calls}=R.info.render;
      return {triangles,calls};
    }
    const rows=[];
    try{
      for(const [x,z,y,X,Z,Y] of [
        [84.46,813.627,1.62,84.46,808.17,1.4],[84.46,810.1,1.66,84.46,807.4,1.2],
        [84.6,817.7,1.68,84.6,820.65,1.25],[101.8,846,1.6,101.8,842,1.4],
        [84.6,844.3,1.71,84.6,842,1.4],[84.46,813.62,1.77,97,813,1.62],
        [85.5,810,3.62,84.46,806,2.77],[84.5,820,1.82,84.5,823,1.82]
      ]){
        cam.position.set(x,ground(x,z)+y,z);
        cam.lookAt(X,ground(X,Z)+Y,Z);
        const before=frame([],reference),after=frame(original,pixels);
        let different=0;
        for(let j=0;j<pixels.length;j++)if(pixels[j]!==reference[j])different++;
        rows.push({x,z,before,after,different});
      }
    }finally{tile.clippingPlanes=original}
    return rows;
  });
  console.log(results);
  for(const {before,after,different} of results){
    assert.equal(different,0);
    assert.ok(after.triangles<before.triangles);
    assert.ok(after.calls<=before.calls);
  }
}],false);
