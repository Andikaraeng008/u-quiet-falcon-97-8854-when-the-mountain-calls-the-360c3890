import {foeTurn,attack,setIntents} from './combat.js';
import {changePass} from './world.js';
import {GEAR} from './config.js';
export function act(w,dx,dy){
 if(w.over)return;
 const reg=w.regions[w.region],nx=w.px+dx,ny=w.py+dy;
 const foe=reg.foes.find(f=>f.x===nx&&f.y===ny);
 if(foe){attack(w,foe)}
 else{
  const t=reg.g[ny]?.[nx];if(!t||t==='#'){w.log.unshift('Rock blocks you. Choose another line.');return}
  w.px=nx;w.py=ny;
  if(t==='~'&&!w.gear.has('c')){w.hp-=2;w.log.unshift('Ice! Without Crampons you slip: -2 HP.')}
  if((t==='^'||t==='%')&&!w.gear.has('r')){w.hp-=2;w.log.unshift('Scree/rubble! Without Rope: -2 HP.')}
  if(w.hp<=0)w.over='DEAD';
  const it=reg.items.find(i=>i.x===nx&&i.y===ny);
  if(it){reg.items=reg.items.filter(i=>i!==it);
   if(it.kind==='+'){w.hp=Math.min(w.maxhp,w.hp+8);w.log.unshift('Trail bread +8 HP.')}
   else{w.gear.add(it.kind);w.log.unshift('GEAR: '+GEAR[it.kind].name+' — '+GEAR[it.kind].use+'.')}}
  if((t==='*'||t==='&')&&w.phase==='out'){reg.g[ny][nx]='.';w.phase='back';changePass(w)}
  if(t==='>'&&w.region<8){w.region++;w.px=2;w.log.unshift('Region '+(w.region+1)+'/9: '+w.regions[w.region].name)}
  else if(t==='<'&&w.region>0){w.region--;w.px=33;w.log.unshift('Region '+(w.region+1)+'/9: '+w.regions[w.region].name)}
  else if(t==='<'&&w.region===0&&w.phase==='back')w.over='WIN';
 }
 w.turn++;foeTurn(w);
}
export function bind(w,draw,restart){
 addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(k==='r'){restart();return}
  const st={'1':'Strike','2':'Guard','3':'Dodge','4':'Bait'}[k];
  if(st){w.stance=st;w.log.unshift('Stance: '+st+'. Now move or bump a foe.');draw();return}
  const m={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],'.':[0,0]}[k];
  if(m){e.preventDefault();act(w,m[0],m[1]);draw()}
 });
 setIntents(w);
}
