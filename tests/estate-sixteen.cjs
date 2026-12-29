// Southbound past booth 28. Cross the apron into 十六街, continue
// past the service lane and both cars, and come back on the kerb.
const walk=require('./check-walk.cjs');
walk({start:[237.844,-417,-3.14],path:[
  [238.1,-406,true],[238.1,-395.8],[229,-395.8,true],[221.1,-395.8],
  [216,-395.8,true],[200,-395.8],[213,-396.5,true],[221.1,-395.8],
  [232.97,-395.8,true],[232.97,-402],[232.97,-411,true],[232.97,-417]
],min:113,max:115});
