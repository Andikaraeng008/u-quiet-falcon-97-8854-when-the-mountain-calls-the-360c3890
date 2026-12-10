import {W,H,REGIONS,REGION_NAMES,QUESTS} from './config.js';
import {rng,ri} from './random.js';
const FOES=[['g','goblin'],['w','wolf'],['s','stone imp'],['y','yeti cub'],['k','kobold']];
export function makeWorld(seed){
 const r=rng(seed*7919+13),quest=QUESTS[seed%3],regions=[];
 const gearAt={1:'c',3:'r',5:'l',6:'h'};
 for(let i=0;i<REGIONS;i++){
  const g=[];
  for(let y=0;y<H;y++){let row='';for(let x=0;x<W;x++)row+=(x===0||y===0||x===W-1||y===H-1)?'#':(r()<.09?'#':'.');g.push(row.split(''))}
  const mid=7;for(let x=1;x<W-1;x++)g[mid][x]='.';
  // hazard band with a gap: gear makes it safe, gap makes it passable
  const hz=i%2?'~':'^',hx=12+ri(r,10),gap=2+ri(r,H-4);
  for(let y=1;y<H-1;y++)if(y!==gap)g[y][hx]=hz;
  g[mid][1]='<';g[mid][W-2]='>';
  const items=[];
  if(gearAt[i])items.push({x:8,y:7,kind:gearAt[i]});
  if(r()<.8)items.push({x:26,y:7,kind:'+'});
  const foes=[];
  const n=i===8?2:2+ri(r,2);
  for(let k=0;k<n;k++){const [ch,name]=FOES[ri(r,FOES.length)];
   foes.push({x:16+ri(r,15),y:2+ri(r,11),ch,name,hp:4+Math.floor(i/2),max:4+Math.floor(i/2),intent:'stalk',tx:0,ty:0});}
  if(i===8){
   if(quest.id==='relic')g[7][W-5]='*';
   if(quest.id==='curse')g[7][W-5]='&';
   if(quest.id==='beast')foes.push({x:W-5,y:7,ch:'B',name:'SUMMIT BEAST',hp:22,max:22,intent:'lunge',tx:0,ty:0,boss:true});
  }
  regions.push({name:REGION_NAMES[i],g,items,foes,changed:false});
 }
 const clue=quest.id==='relic'?'True clue: the relic glints EAST in Region 9; crampons lie in Region 2.'
  :quest.id==='curse'?'True clue: curse bells ring EAST in Region 9; a rope waits in Region 4.'
  :'True clue: beast tracks lead EAST to Region 9; take the hook in Region 7.';
 return {seed,quest,clue,regions,region:0,px:2,py:7,hp:36,maxhp:36,gear:new Set(),turn:0,phase:'out',log:['The mountain calls. Read each intent, choose a stance.'],over:null,stance:'Strike'};
}
export function changePass(w){
 for(const reg of w.regions){reg.changed=true;
  for(let y=1;y<H-1;y++)for(let x=3;x<W-3;x++){
   const c=reg.g[y][x];
   if(c==='.'&&((x*7+y*13+w.seed)%11===0))reg.g[y][x]='%';
   if(c==='~')reg.g[y][x]='^';}
  reg.foes.push({x:24,y:4,ch:'w',name:'storm wolf',hp:9,max:9,intent:'stalk',tx:0,ty:0});
 }
 w.log.unshift('THE PASS HAS CHANGED: rubble %, new hazards, storm wolves. Return WEST to Region 1 <.');
}
