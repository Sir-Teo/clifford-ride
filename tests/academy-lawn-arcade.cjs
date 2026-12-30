const check=require('./check-walk.cjs');
const curve=Array.from({length:7},(_,i)=>{
  const a=.44+.765*i/6;
  return [307.65+25.16*Math.cos(a),-152.45+22.31*Math.sin(a),i===3];
});
const [x,z]=curve[0],path=curve.slice(1).concat(curve.slice(0,-1).reverse());
check({start:[x,z,0],bookmark:`bike/${x}/${z}/0`,path,min:35,max:39});
