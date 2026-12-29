// Common room registry for the outdoor doors, directory and in-game camera.
import {schoolDirectory} from './school-directory.js';
import {makeClassroom,classViews} from './school-classroom.js';
import {makeLibrary,libraryViews} from './school-library.js';
import {makeMusic,musicViews} from './school-music.js';
import {makeComputers,computerViews} from './school-computers.js';
import {makeCafeteria,cafeViews} from './school-cafeteria.js';
import {makeGym,gymViews} from './school-gym.js';
import {makeSchoolGarden,gardenViews} from './school-garden.js';
import {makeArena,arenaViews} from './school-arena.js';
import {makeBadminton,hallViews} from './school-badminton.js';

import {makeCalligraphy,calligraphyViews} from './school-calligraphy.js';
import {makeStage,stageViews} from './school-stage.js';
import {makeScience,scienceViews} from './school-science.js';
import {makeAtrium,atriumViews} from './school-atrium.js';
import {makeStacks,stackViews} from './school-stacks.js';
import {makeLowerRoom,lowerViews} from './school-lower-room.js';
import {makeClinic,clinicViews} from './school-clinic.js';
import {makeTheatreRoom,theatreViews} from './school-theatre-room.js';
import {makeSecondary,secondaryViews} from './school-secondary.js';
import {makeDrama,dramaViews} from './school-drama.js';
import {makeRobotics,roboticsViews} from './school-robotics.js';
import {makeBoarding,boardingViews} from './school-boarding.js';

import {makeFitness,fitnessViews} from './school-fitness.js';
import {makeLab,labViews} from './school-optics.js';
import {makeArt,makeMaker,artViews,makerViews} from './school-studios.js';
import {makeShelves,shelfViews} from './school-shelves.js';
import {makeWell,wellViews} from './school-well.js';
import {secondaryWing,wingViews} from './school-ca-link.js';
import {makeDining,diningViews} from './school-dining.js';
import {makeDance,danceViews} from './school-dance.js';

const spaces={
  shelves:[makeShelves,shelfViews],
  well:[makeWell,wellViews],
  ca:[secondaryWing,wingViews],
  dance:[makeDance,danceViews],
  dining:[makeDining,diningViews],
  fitness:[makeFitness,fitnessViews],
  lab:[makeLab,labViews],
  art:[makeArt,artViews],
  maker:[makeMaker,makerViews],
  classroom:[makeClassroom,classViews],
  lower:[makeLowerRoom,lowerViews],
  stacks:[makeStacks,stackViews],
  library:[makeLibrary,libraryViews],
  music:[makeMusic,musicViews],
  computers:[makeComputers,computerViews],
  calligraphy:[makeCalligraphy,calligraphyViews],
  atrium:[makeAtrium,atriumViews],
  stage:[makeStage,stageViews],
  science:[makeScience,scienceViews],
  theatre:[makeTheatreRoom,theatreViews],
  cafeteria:[makeCafeteria,cafeViews],
  clinic:[makeClinic,clinicViews],
  boarding:[makeBoarding,boardingViews],
  secondary:[makeSecondary,secondaryViews],
  drama:[makeDrama,dramaViews],
  robotics:[makeRobotics,roboticsViews],
  garden:[makeSchoolGarden,gardenViews],
  gym:[makeGym,gymViews],
  arena:[makeArena,arenaViews],
  hall:[makeBadminton,hallViews]
};
export const schoolRooms=schoolDirectory.map(([id,en,zh])=>[id,en,zh,...spaces[id]]);
export function schoolLink(hash){
  const parts=/^#school\/([a-z]+)(?:\/([1-9]\d?))?$/.exec(hash);
  if(!parts)return;
  const i=schoolRooms.findIndex(r=>r[0]===parts[1]),j=Number(parts[2]||1)-1;
  if(i>=0&&j<schoolRooms[i][4].length)return [i,j];
}
