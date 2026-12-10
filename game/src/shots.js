import {setIntents} from './combat.js';
import {changePass} from './world.js';
// Deterministic staged scenes for screenshots: real state, real rules.
export function stage(w,shot){
 if(shot==='encounter'){
  w.region=3;w.px=17;w.py=7;w.gear=new Set(['c','r']);w.stance='Guard';w.turn=41;
  const reg=w.regions[3];
  reg.foes=[{x:18,y:7,ch:'w',name:'wolf',hp:8,max:8,intent:'STRIKE',tx:0,ty:0},
            {x:17,y:4,ch:'y',name:'yeti cub',hp:11,max:11,intent:'LUNGE',tx:17,ty:7},
            {x:21,y:9,ch:'g',name:'goblin',hp:3,max:9,intent:'GUARD',tx:0,ty:0}];
  w.log=['CHOICE: Guard the wolf STRIKE, Dodge the yeti LUNGE, or Bait it onto scree ^.','Every intent is telegraphed — your stance decides the outcome.'];
 }else if(shot==='return'){
  w.phase='back';w.region=5;w.px=18;w.py=7;w.gear=new Set(['c','r','l','h']);w.turn=118;changePass(w);
  w.log.unshift('RETURN: rubble % blocks the old line; storm wolves hunt. Rope crosses safely.');
 }else if(shot==='end'){
  w.phase='back';w.region=0;w.px=2;w.py=7;w.turn=164;w.hp=9;w.over='WIN';
  w.gear=new Set(['c','r','l','h']);
  w.log=['You cross Pine Gate at dawn. The mountain lets you go.'];
 }else{ // quest
  w.region=0;w.px=8;w.py=7;w.turn=6;
  w.log=['Seed sets the quest. The clue is true. Gear opens the way.'];
 }
 setIntents(w);
 if(shot==='encounter'){const f=w.regions[3].foes;f[0].intent='STRIKE';f[1].intent='LUNGE';f[1].tx=17;f[1].ty=7;f[2].intent='GUARD'}
}
