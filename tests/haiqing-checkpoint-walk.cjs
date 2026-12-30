const checkWalk=require('./check-walk.cjs');
const west=[[-712.8,91.2],[-712.1,135.7]],east=[[-702.8,134.7],[-703.1,91.2]];
const at=(road,z)=>[road[0][0]+(road[1][0]-road[0][0])*(z-road[0][1])/(road[1][1]-road[0][1]),z];
const start=[-714.1656185955582,101.0262007419526,3.1258636137751274];
const path=[at(west,105),[...at(west,109.6),true],at(west,124),west[1],[-707.6,134.5],east[0],at(east,123),[...at(east,114),true],[...at(east,109.6),true],at(east,95)];
checkWalk({start,path,min:84.1,max:84.2,limit:.04}).catch(e=>{console.error(e);process.exitCode=1});
