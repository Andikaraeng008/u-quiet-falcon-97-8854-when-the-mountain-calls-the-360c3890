import {changePass} from './world.js';
const dist=(a,b,c,d)=>Math.abs(a-c)+Math.abs(b-d);
export function setIntents(w){
 const reg=w.regions[w.region];
 for(const f of reg.foes){
  const d=dist(f.x,f.y,w.px,w.py);
  if(f.blind>0){f.intent='blind';f.blind--}
  else if(d===1)f.intent='STRIKE';
  else if(f.cool>0){f.intent='winded';f.cool--}
  else if((f.x===w.px||f.y===w.py)&&d<=4){f.intent='LUNGE';f.tx=w.px;f.ty=w.py}
  else if(f.hp<=f.max/3&&d<=3)f.intent='GUARD';
  else f.intent='stalk';
 }
}
function hurt(w,n,why){
 if(w.stance==='Guard'){n=Math.max(0,n-3);why+=' (Guard -3)'}
 if(w.stance==='Dodge'&&n>0){w.log.unshift('You DODGE clear of '+why+'.');return}
 w.hp-=n;w.log.unshift(why+' hits you for '+n+'. HP '+Math.max(0,w.hp)+'/'+w.maxhp);
 if(w.hp<=0){w.over='DEAD';w.log.unshift('DEATH ENDS THE RUN in '+w.regions[w.region].name+'.')}
}
export function foeTurn(w){
 const reg=w.regions[w.region];
 for(const f of [...reg.foes]){
  if(w.over)break;
  const d=dist(f.x,f.y,w.px,w.py);
  if(f.intent==='STRIKE'&&d<=1)hurt(w,f.boss?5:2,f.name+' STRIKE');
  else if(f.intent==='LUNGE'){f.cool=2;
   const sx=Math.sign(w.px-f.x),sy=Math.sign(w.py-f.y);
   for(let s=0;s<3;s++){const nx=f.x+sx,ny=f.y+sy;
    if(reg.g[ny]?.[nx]==='#')break;f.x=nx;f.y=ny;
    if(f.x===w.px&&f.y===w.py){hurt(w,f.boss?7:4,f.name+' LUNGE');break}}
   const tile=reg.g[f.y][f.x];
   if(tile==='~'||tile==='^'||tile==='%'){f.hp-=4;w.log.unshift(f.name+' lunges into '+tile+' and takes 4!')}
  }else if(f.intent==='stalk'&&d<=5){
   const opts=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[f.x+dx,f.y+dy])
    .filter(([x,y])=>reg.g[y]?.[x]!=='#'&&!(x===w.px&&y===w.py))
    .sort((a,b)=>dist(a[0],a[1],w.px,w.py)-dist(b[0],b[1],w.px,w.py));
   if(opts[0]&&dist(opts[0][0],opts[0][1],w.px,w.py)<d)[f.x,f.y]=opts[0];
  }
  if(f.hp<=0)kill(w,f);
 }
 setIntents(w);
}
export function kill(w,f){
 const reg=w.regions[w.region];reg.foes=reg.foes.filter(x=>x!==f);
 w.log.unshift('You defeat the '+f.name+'.');
 if(f.boss&&w.phase==='out'){w.phase='back';changePass(w)}
}
export function attack(w,f){
 let dmg=w.stance==='Strike'?6:w.stance==='Guard'?3:2;
 if(f.intent==='GUARD')dmg=Math.max(1,dmg-2);
 if(w.stance==='Bait'&&w.gear.has('h')){f.x=w.px+Math.sign(f.x-w.px);f.y=w.py+Math.sign(f.y-w.py);dmg+=2;w.log.unshift('Hook BAIT drags '+f.name+' off balance!')}
 f.hp-=dmg;w.log.unshift(w.stance+' hits '+f.name+' for '+dmg+' (intent was '+f.intent+').');
 if(w.stance==='Guard'&&w.gear.has('l')){f.blind=1;w.log.unshift('Lantern Guard BLINDS '+f.name+' next turn.')}
 if(f.hp<=0)kill(w,f);
}
