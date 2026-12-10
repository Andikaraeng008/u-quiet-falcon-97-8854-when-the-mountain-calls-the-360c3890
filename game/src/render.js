import {W,H,GEAR} from './config.js';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
export function render(w,el){
 const reg=w.regions[w.region];
 const grid=reg.g.map(r=>[...r]);
 for(const it of reg.items)grid[it.y][it.x]=it.kind;
 for(const f of reg.foes)grid[f.y][f.x]=f.ch;
 grid[w.py][w.px]='@';
 const map=grid.map(r=>esc(r.join(''))).join('\n');
 const near=reg.foes.filter(f=>Math.abs(f.x-w.px)+Math.abs(f.y-w.py)<=(w.gear.has('l')?9:6));
 const intents=near.length?near.map(f=>` ${f.ch} ${f.name} HP${f.hp} → ${f.intent}${f.intent==='LUNGE'?' to ('+f.tx+','+f.ty+')':''}`).join('\n'):' (no foe in sight)';
 const gear=[...w.gear].map(k=>GEAR[k].name).join(', ')||'none yet — find c r l h';
 const phase=w.phase==='out'?'OUTBOUND → Region 9':'RETURN ← Region 1 (pass changed!)';
 el.innerHTML=
`<div class="title">WHEN THE MOUNTAIN CALLS — ASCII ROGUELIKE</div>
<div class="cols"><pre class="map">${map}</pre><pre class="side">Seed ${w.seed} · Region ${w.region+1}/9 ${reg.name}
${phase} · Turn ${w.turn}
HP ${Math.max(0,w.hp)}/${w.maxhp} · Stance: ${w.stance}
QUEST: ${w.quest.name}
${w.quest.goal}
${w.clue}
GEAR: ${gear}
ENEMY INTENT (telegraphed):
${esc(intents)}
CHOICE: [1]Strike dmg5 [2]Guard -3+counter
[3]Dodge avoid hit [4]Bait lure/hook
Move WASD/arrows · bump = attack · . wait
~ ice ^ scree % rubble # rock &gt; east &lt; west</pre></div>
<pre class="log">${esc(w.log.slice(0,4).join('\n'))}</pre>
<div class="foot">Original game, no asset packs. @ = you. Death ends the run.</div>`+
 (w.over?`<div class="over">${w.over==='WIN'?'★ YOU RETURNED — QUEST COMPLETE ★':'☠ DEATH ENDS THE RUN ☠'}<br>Seed ${w.seed} · ${w.quest.name} · Turns ${w.turn} · HP ${Math.max(0,w.hp)}<br>Press R for a new seed.</div>`:'');
}
