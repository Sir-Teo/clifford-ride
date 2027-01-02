// A small lesson in the Lower Elementary classroom, by day and for evening
// study. Three pupils sit on the modelled chairs and a teacher stands at the
// front. Who sits where is invented. The room stands a quarter turn round.
export function lessonPeople(height){
  const at=(x,z,h,act,cast,seat)=>({x:309.11-z,z:-120.3+x,h:h-Math.PI/2,height,speed:0,area:'lesson',act,cast,seat});
  return [
    at(-.75,5.5,.06,'talk','teacher'),
    at(-1.326,7.84,Math.PI,'sit','girl',.386),
    at(-1.98,7.76,Math.PI-.1,'sit','boy',.386),
    at(.689,7.84,Math.PI+.12,'sit','girl',.386)
  ];
}
// The films fix the paving, benches and shelter rows. Daytime foot
// traffic and conversations are inferred, with no likenesses or roster.
export function schoolPeople(circuit){
  const talk=(x,z,h,deck=false)=>({x,z,h,speed:0,deck});
  return [
    // 小广场, BV1w4411K7jb 02:00–02:05. Keep the International
    // doorway clear and follow the checks towards Secondary.
    circuit(306.75,-308,26,1.05,1.21,6),
    circuit(306.75,-308,26,1.05,1.21,32),
    talk(314.45,-318.3,1.31),
    talk(315.58,-318.06,-1.79),
    // BV1CJ41127ms 05:02. Talk in the break between the two rows
    // of class shelters. Walk the court apron outside their legs.
    talk(361.43,-476.63,.38,true),
    talk(361.86,-475.52,-2.77,true),
    circuit(364.21,-477.64,19,.72,1.14,4,true),
    // International west apron, BV1w4411K7jb 03:35. Turn back
    // before the doorway and stay south of the drainage channel.
    {...circuit(294,-317.8,14,.91,1.17,7),eastWest:true},
    {...circuit(294,-317.8,14,.91,1.17,24),eastWest:true},
    // Reception photo 1. Keep the guests on the aisle side and the
    // volunteers between the table skirts and the display walls.
    ...[-1,1].flatMap(s=>{
      const z=s<0?-183.86:-182.69;
      return [talk(307.65+s*3.08,z,-s*1.46),talk(307.65+s*1.54,z+.17,s*1.68)]
        .map(p=>({...p,area:'reception'}));
    })
  ].map(path=>({...path,day:true,dodge:.39}));
}
