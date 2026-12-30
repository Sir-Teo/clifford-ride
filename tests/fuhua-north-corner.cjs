// From station 360 on road 245 to the east footway and around the planted corner.
const checkWalk=require('./check-walk.cjs');
const start=[596.9041060865046,-619.8911020071467,-3.1387190982807165];
const path=[[603.25,-619.88,true],[603.25,-631.4],[603.25,-617.05,true],[607.8,-617.05,true]];
checkWalk({start,path,min:36.7,max:36.9}).catch(e=>{console.error(e);process.exitCode=1});
