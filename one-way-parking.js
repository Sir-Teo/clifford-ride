// Legacy kerb rows in tools/prep.py used the side of the street to
// decide direction, even on one-way roads. Restrict the half-turn to
// the original decimetre positions and headings. The fleet slot,
// contact patch and paint stay the same.
const bays=new Map();
function row(id,list){
  for(const [x,z,yaw] of list)bays.set(x+32768*z,{x:x/10,s:yaw/100,id});
}
row(191,[
  [4811,-10673,459],[4937,-10644,439],[5165,-10531,416],[5322,-10429,412],[5425,-10357,406],
  [5474,-10320,406],[5733,-10159,423],[6018,-10091,466],[6080,-10088,466],[6142,-10084,466],
  [6204,-10081,466],[6450,-10084,473],[6762,-10046,446],[6940,-10002,456],[7063,-9983,456]
]);
row(440,[[8722,-9373,540],[8824,-9334,540]]);
row(461,[
  [-5089,1265,314],[-5091,1575,314],[-5091,1637,314],[-5091,1699,314],[-5094,2071,314],
  [-5096,2567,314],[-5099,2939,314],[-5100,3249,314],[-5101,3311,314],[-5101,3373,314]
]);
row(536,[[2276,-9584,313]]);
// Angled stalls along the 康怡居 pool. Keep the same diagonal so
// the car can reverse into 619 and pull away east with the traffic.
row(619,[
  [-2128,4857,577],[-1935,4856,577],[-1879,4856,577],[-1767,4855,577],
  [-1713,4855,577],[-1657,4855,577],[-1594,4864,-115],[-1349,4951,-118]
]);
row(649,[
  [-4987,-7775,365],[-4915,-7459,314],[-4915,-7397,314],[-4914,-7211,314],[-4913,-6653,314],
  [-4912,-6591,314],[-4912,-6405,314],[-4911,-6157,314],[-4911,-6095,314]
]);
row(726,[[2332,-8927,1],[2332,-9300,627],[2335,-9548,627],[2336,-9610,627]]);
export function oneWayParking(t,roads){
  const b=bays.get(Math.round(t.x*10)+32768*Math.round(t.z*10));
  if(b&&t.k===4&&b.x===t.x&&b.s===t.s&&roads[b.id]?.one===1)t.s-=Math.PI;
}
