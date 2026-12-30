const checkWalk=require('./check-walk.cjs');
const start=[-627.3522455057922,147.75246254689998,.9751408114291865];
const path=[[-627,146.35,true],[-622,143.4,true],[-619,143.4],[-607,143.5,true]];
checkWalk({start,path,min:22.2,max:22.4}).catch(e=>{console.error(e);process.exitCode=1});
