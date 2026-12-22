'use strict';
// Emoji Lab's active recipes, grouped by tray. Each token is a pair and its result.
const labPages = [
  '⭐🔥☄ 👽🚀🛸 👽🌏🪐 🧑🚀🧑‍🚀 🌏🔥☀ 👽🧑🐄 ⭐⭐🌟 🌏⭐🌙 🚀🪐🛰 🔥🚀💥 ☀☀🕳 🐄⭐🌌 🌏💧🌎',
  '🌱💧🌷 🌱🌧🌷 🌷☀🌻 🌷❤🌹 🌷💧🪷 🌳🌷🌸 🌷❄🥀 🌱☀🌳 🌱🌱🌳 🌳🔥🪵 🥀💧🌷',
  '🌱💧🌷 🌱☀🌳 🐛🍃🦋 🐝🌷🍯 🥚☀🐣 🌷☀🌻 🌻🐝🍯 🐣🐛🐥 🥚🔥🍳 🍎🔥🥧',
  '🐟🐚🐠 🐚🐚🪸 🐚🐛🐌 🐚🍞🥐 🐠🐚🐙 🐠🐠🦈 🦈🐟🦈 🦈🐠🦈',
  '', '', // Face recipes are generated below for each theme.
  '🍞🍞🥖 🍞🧈🥐 🍞🍳🥪 🍞🥩🍔 🍞🧀🍕 🍞🍎🥧 🍞🍫🍩 🍞🔥💥'
];
const labRules=labPages.flatMap((list,page)=>list.split(' ').filter(Boolean).map(token=>{
  const [actor,ingredient,...product]=[...token];
  return {actor,ingredient,result:product.join(''),page,effect:'fusion',duration:520,name:'实验室合成'};
}));
const labGroups=[
  {name:'太空',icon:'🪐',trays:['⭐👽🚀🌏🔥🧑☀🐄🌙💧🛰'],pages:[0]},
  {name:'植物',icon:'🌷',starter:'🌷',trays:['🌱🌷🌳💧🌧☀❄❤🔥🐟'],pages:[1]},
  {name:'生态',icon:'🐝',trays:['🌱💧☀🐝🐛🍃🥚🍎🔥'],pages:[2]},
  {name:'深海',icon:'🐳',trays:['💧🐟🐡🐳🐚☀🐛🍞⚡'],pages:[3]},
  {name:'情绪',icon:'😤',trays:['🙂😠💢😢💧❤🍎🔥😀','🙂🍄❄☀🌙⚡🍯🌹🎈','🙂😠😢😀🔥🧊❤🍎💢'],pages:[4,5]},
  {name:'面包',icon:'🍞',trays:['🍞🧈🍳🥩🧀🍎🍫🔥'],pages:[6]}
];
const emotionGroup=labGroups.findIndex(group=>group.pages.includes(5));
const labFaces=new Set();
function addFaceRecipes(page,initial,items){
  const faces=new Set([...initial]);
  // Include every reachable intermediate, even if it has no tray button.
  for(const actor of faces){
    labFaces.add(actor);
    for(const ingredient of items){
      const result=modules['reactions/ReactionRules'].faceStep(actor,ingredient);
      if(!result)continue;
      faces.add(result);
      labRules.push({actor,ingredient,result,page,effect:'fusion',duration:520,name:actor+'遇到'+ingredient});
    }
  }
}
addFaceRecipes(4,'🙂😠😢😀','💢❤💧🍎🔥🍄❄☀🌙⚡🍯🌹🎈🧊');
for(const rule of labRules){
  rule.group=labGroups.findIndex(group=>group.pages.includes(rule.page));
}
labRules.push({actor:'🐌',ingredient:'⚡',group:3,effect:'dash',duration:2400,name:'闪电蜗牛'});
labRules.push({actor:'🐟',ingredient:'🌿',group:1,result:'🐟',effect:'kelpMeal',name:'鱼吃水草长大'});
for(const rule of labRules){
  if(rule.actor==='🌱' && ['💧','🌧'].includes(rule.ingredient))rule.aquatic='🌿';
}
const labSymbols=new Set(['◀','▶',...labGroups.flatMap(g=>[g.icon,...g.trays.join('')]),
  ...labRules.flatMap(r=>[r.actor,r.ingredient,r.result||r.actor])]);


let labPage=0, trayPages=[];
const activeLabs=new Set();
function hasLab(index){return regular && activeLabs.has(index)}
function inLab(){return regular && activeLabs.size>0}
function changeLabTray(index){
  labPage=(index+trayPages.length)%trayPages.length;
  const paged=trayPages.length>1;
  slots=paged ? ['◀',...trayPages[labPage],'▶'] : [...trayPages[0]];
  station.classList.toggle('lab-play',paged);
  refreshSlots.forEach(refresh=>refresh());
  const indicators=document.querySelector('.lab-pages');
  indicators.replaceChildren(...trayPages.map((_,i)=>{
    const dot=document.createElement('i');
    if(i===labPage)dot.className='active';
    return dot;
  }));
}
const labPairs=new Map();
const faceTerminals=new Set();
for(const rule of labRules){
  rule.face=labFaces.has(rule.actor);
  if(rule.actor==='🍞')rule.duration=rule.result==='💥'?520:710;
  if(rule.face && !modules['reactions/ReactionRules'].faceStep(rule.result,rule.ingredient)){
    faceTerminals.add(rule.result+rule.ingredient);
  }
  if(rule.face && ['🧊','❄'].includes(rule.ingredient)){
    rule.effect=rule.result==='🥶'?'freeze':'cool';
    rule.duration=760;
  }
  if(rule.actor==='🥶' && rule.ingredient==='🔥'){
    rule.effect='thaw';
    rule.duration=720;
  }
  for(const key of new Set([rule.actor+rule.ingredient,rule.ingredient+rule.actor])){
    if(!labPairs.has(key)) labPairs.set(key,[]);
    labPairs.get(key).push(rule);
  }
}
function labRecipe(a,b){
  return labPairs.get(a+b)?.find(r=>hasLab(r.group));
}
function labResize(p,r){
  const ratio=r/p.radius;
  Body.scale(p.body,ratio,ratio);
  p.radius=r;
  const {x,y}=p.body.position;
  Body.setPosition(p.body,{x:Math.max(r,Math.min(width-r,x)),y:Math.max(r,Math.min(height-r,y))});
}
function labPush(p,power){
  const {x,y}=p.body.position;
  for(const q of pieces.values()){
    if(q===p||q.body.isStatic) continue;
    const dx=q.body.position.x-x,dy=q.body.position.y-y;
    const d=Math.hypot(dx,dy)||1, force=power*Math.max(0,1-d/260);
    if(force) Body.setVelocity(q.body,{x:dx/d*force,y:dy/d*force-force*.48});
  }
  (reactions.foodBursts??=[]).push({x,y,radius:p.radius,start:physics.timing.timestamp});
}
function tapLabPiece(p){
  if(!p||p.reaction) return;
  if(hasLab(1) && tapGarden(p)) return;
  if(p.kind==='🎈'){
    labPush(p,3);
    world.remove(p);
  } else if(p.kind==='🌷'){
    p.closed=!p.closed;
    p.popElapsed=0;
    if(!p.closed) labPush(p,2);
  }
}
function labContact(a,b,recipe){
  if(!labSymbols.has(a.kind) && !labSymbols.has(b.kind))return false;
  if(a.reaction||b.reaction||a.meal||b.meal) return true;
  if(hasLab(0) && spaceContact(a,b))return true;
  if(recipe) return false;
  // A completed face must not consume lightning or attach to another balloon.
  if(faceTerminals.has(a.kind+b.kind)||faceTerminals.has(b.kind+a.kind))return true;
  const now=physics.timing.timestamp;
  for(const [p,q] of [[a,b],[b,a]]){
    if(!hasLab(3) && p.kind==='⚡' && q.kind!=='⚡' && !q.body.isStatic){
      world.remove(p);q.charge=now+2400;
      Body.setVelocity(q.body,{x:q.body.position.x<width/2?12:-12,y:-11});
      return true;
    }
    if(p.kind==='🌵' && q.kind==='🎈'){tapLabPiece(q);return true}
    if(q.body.isStatic) continue;
    if(p.kind==='🛸' && ['🧑','🧑‍🚀','🐄'].includes(q.kind) && !p.beam){
      p.beam={target:q,start:now};return true;
    }
    if((p.kind==='🌵'||(p.kind==='🍄'&&q.body.position.y<p.body.position.y-12)) && !(q.bounced>now)){
      Body.setVelocity(q.body,{x:(q.body.position.x-p.body.position.x)*.1,y:-13});
      p.popElapsed=0;q.bounced=now+350;return true;
    }
    if(p.kind==='🎈' && !p.load && !['🎈','🌵'].includes(q.kind) && !q.lift){
      p.load=q;q.lift=p;return true;
    }
    if((p.kind==='🐡'||p.kind==='🐙') && !(p.bounced>now)){
      p.bounced=now+2700;
      if(p.kind==='🐡') labPush(p,9);
      else {p.ink=now;Body.setVelocity(p.body,{x:2,y:-7});}
    }
  }
  return true;
}
function finishLabReaction(p,rule){
  p.emotionBurst=false;
  const now=physics.timing.timestamp;
  const {x,y}=p.body.position;
  if(p.kind==='🌌'){
    if(!galaxyActive())reactions.galaxy={x,y,radius:p.radius,start:now};
    world.remove(p);
    return;
  }
  const lucky=[...pieces.values()].find(q=>q!==p && q.kind==='🍀' && !q.reaction && !q.body.isStatic);
  if(lucky){
    world.remove(lucky);
    const twin=world.spawn(Math.min(width-24,x+48),y,p.kind);
    twin.popElapsed=0;Body.setVelocity(twin.body,{x:5,y:-6});
  }
  p.born=now;
  p.altitude=undefined;
  p.closed=false;
  p.popElapsed=55;
  p.orbit=null;
  p.charge=0;
  p.nextFruit=now+3600;
  if(hasLab(1))p.pollen=now;
  const sizes={'😠':27,'😤':34,'😡':43,'🤬':52,'😍':30,'🥰':36,'😭':34,'🪐':35,'🌟':36,'🕳':42,'☄':16,'🛸':36,'🌳':42,'🦈':35,'🐳':37};
  const grow=rule.actor===rule.result && '🐥🐟🐛🍄🐡🦈'.includes(p.kind);
  labResize(p,grow?Math.min(55,p.radius+8):sizes[p.kind]||22);
  if(!p.body.isStatic) Body.setVelocity(p.body,{x:x<width/2?2:-2,y:-5});
  if(p.kind==='☄'){p.hits=0;Body.setVelocity(p.body,{x:x<width/2?10:-10,y:-6})}
  if(p.kind==='💥'){p.exploded=true;labPush(p,15)}
  if(p.kind==='🌙'||p.kind==='🛰'){
    const center=world.spawn(Math.min(width-110,Math.max(110,x)),height*.48,p.kind==='🌙'?'🌏':'🪐');
    if(galaxyActive())p.orbit={center,phase:-Math.PI/2};
  }
}
const labCenters=new Set(['🌏','🌎','🪐','☀','🌟','🌙','sun','moon']);
const orbitBodies=new Set([...labCenters,'⭐','🛰','🧑','🧑‍🚀','🚀','👽','alien']);
function galaxyActive(){
  return !!reactions.galaxy && reactions.galaxy.end===undefined;
}
const galaxyClose=document.querySelector('.galaxy-close');
galaxyClose.addEventListener('click',()=>{
  if(!galaxyActive())return;
  reactions.galaxy.end=physics.timing.timestamp;
  galaxyClose.hidden=true;
  delete reactions.reverseUntil;
  for(const p of pieces.values()){
    if(!p.orbit && p.altitude===undefined)continue;
    p.orbit=null;
    delete p.altitude;
    if(!p.body.isStatic)Body.setVelocity(p.body,Matter.Vector.mult(p.body.velocity,.28));
  }
});
function drawGalaxy(scaleY){
  const g=reactions.galaxy,now=physics.timing.timestamp;
  const duration=reducedMotion.matches?0:1100;
  const age=g?now-g.start:0;
  const hidden=!galaxyActive() || gameScreen.hidden || age<duration*.65;
  if(galaxyClose.hidden!==hidden)galaxyClose.hidden=hidden;
  if(!g || gameScreen.hidden)return;
  const fade=g.end===undefined?1:1-foodEase(now-g.end,0,350);
  if(!fade){delete reactions.galaxy;return}
  const t=duration?foodEase(age,80,duration):1;
  const r=g.radius+(Math.max(width,height/scaleY)*.53-g.radius)*t;
  ctx.save();
  ctx.globalAlpha=fade;
  ctx.translate(g.x+(width/2-g.x)*t,g.y+(height/2-g.y)*t);
  ctx.scale(1,scaleY);
  stamp('🌌',r);
  ctx.restore();
  if(t<.45)return;
  ctx.save();
  ctx.globalAlpha=fade*foodEase(t,.45,1);
  const sky=ctx.createLinearGradient(0,0,width,height);
  sky.addColorStop(0,'#101536ec');
  sky.addColorStop(.52,'#332159bb');
  sky.addColorStop(1,'#111b40ed');
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,width,height);
  const clock=reducedMotion.matches?0:age*.001;
  for(let i=1;i<=105;i++){
    const px=width*((i*.618034)%1),py=height*((i*i*.17321)%1);
    const light=.75+.25*Math.sin(clock*1.6+i*3.7);
    weatherDot(px,py,(i%9===0?1.85:.93)*light,i%4?'#f4ecffbd':'#9ddcffc9');
  }
  ctx.restore();
}
function stepLab(now){
  const list=[...pieces.values()];
  const free=p=>pieces.has(p.body.id)&&!p.reaction&&!p.body.isStatic;
  const galaxy=galaxyActive();
  const pool=reactions.water.mainPool;
  updateLabParticles(pool,now);
  if(hasLab(1)) gardenGestures(now);
  const near=(p,types,limit)=>list.find(q=>q!==p&&types.includes(q.kind)&&pieces.has(q.body.id)&&
    Matter.Vector.magnitude(Matter.Vector.sub(q.body.position,p.body.position))<limit);
  for(const p of list){
    const {body,kind:k,radius:r}=p;
    if(p.infall && (!(p.pulledUntil>now)||body.isStatic)) {
      p.infall=0;Body.setAngularVelocity(body,0);
    }
    if(!free(p)||p.sleepRemaining||p.reaction?.rule.effect==="sleep"){p.orbit=null;p.beam=null;p.altitude=undefined;continue}
    if(hasLab(1) && k==='🌳' && r<40 && !p.grown){
      p.grown=true;labResize(p,42);p.popElapsed=60;
    }
    const {x,y}=body.position;
    const age=now-(p.born??=now);
    const phase=body.id+now*.003;
    const move=(vx,vy)=>Body.setVelocity(body,{x:vx,y:vy});
    if(hasLab(0) && (p.pulledUntil>now || reactions.reverseUntil>now)){
      if(!(p.pulledUntil>now)) move(body.velocity.x,Math.max(-5,body.velocity.y-.6));
      continue;
    }
    if(p.lift && (!pieces.has(p.lift.body.id)||p.lift.kind!=='🎈')) p.lift=null;
    if(k==='🎈'){
      if(p.load && (!free(p.load)||p.load.lift!==p)) {p.load.lift=null;p.load=null}
      move(Math.sin(phase)*.46,y>r+5?-2:-.28);
      if(p.load){
        const q=p.load.body;
        Body.setVelocity(q,{x:(x-q.position.x)*.21,y:(y+r+p.load.radius+6-q.position.y)*.23-.28});
      }
      continue;
    }
    if(p.lift)continue;
    if(p.charge>now && body.speed>0) Body.setSpeed(body,12);
    if(k==='☄'){
      if(x<r+4||x>width-r-4||y<r+4||y>height-r-4){
        if(!(p.bounced>now)){p.hits=(p.hits||0)+1;p.bounced=now+160}
        if(p.hits>=5){labPush(p,4);world.remove(p);continue}
      }
      move(x<r+4?10:x>width-r-4?-10:body.velocity.x,y<r+4?7:y>height-r-4?-7:body.velocity.y-.28);
      Body.setSpeed(body,11);continue;
    }
    if(k==='🕳'){
      if(age>10000){world.remove(p);continue}
      if(galaxy){
        labPush(p,11);world.remove(p);reactions.reverseUntil=now+2600;continue;
      }
      Body.setAngularVelocity(body,.038);
      pullIntoHole(p,list,now);
      continue;
    }
    if(k==='🛸'){
      if(!p.dir||x<r+6||x>width-r-6)p.dir=x<width/2?1:-1;
      move(p.dir*1.6,(90+10*Math.sin(phase)-y)*.07-.28);
      if(p.beam){
        const q=p.beam.target;
        if(!free(q))p.beam=null;
        else if(now-p.beam.start>1150){world.remove(q);p.beam=null}
        else Body.setVelocity(q.body,{x:(x-q.body.position.x)*.12,y:(y-q.body.position.y)*.12});
      }
      continue;
    }
    if(galaxy && orbitBodies.has(k) && orbitStep(p,list,now))continue;
    if(galaxy && labCenters.has(k)){
      const margin=orbitRadius[k]+22;
      const altitude=p.altitude??=Math.max(margin,Math.min(height-margin,y));
      const target=altitude+(reducedMotion.matches?0:5*Math.sin(now*.0016+body.id));
      move(body.velocity.x*.96,(target-y)*.06-.28);
    }
    if(k==='🤬' && age>2000 && !p.emotionBurst){
      p.emotionBurst=true;labPush(p,16);p.popElapsed=0;
    }
    if(k==='🥰' && age>1300 && !p.emotionBurst){
      p.emotionBurst=true;p.popElapsed=0;
      for(let i=-2;i<=2 && pieces.size<55;i++)Body.setVelocity(world.spawn(x,y,'❤').body,{x:i*4,y:-9+Math.abs(i)});
    }
    if(k==='💥' && age>2200 && p.exploded){world.remove(p);continue}
    labWaterMotion(p,now,pool);
    if(hasLab(1)) gardenStep(p,now);
    if(!hasLab(1) && k==='🌳' && y>height-r-5 && now>p.nextFruit && pieces.size<45){
      const fruit=world.spawn(x,y-r-24,Math.random()<.7?'🍎':'🍃');
      Body.setVelocity(fruit.body,{x:Math.random()*9-4.5,y:-7});p.nextFruit=now+5500;
    }
    if(k==='🌻'){
      const sun=near(p,'☀',width);
      if(sun){
        const angle=Math.atan2(sun.body.position.x-x,y-sun.body.position.y);
        const delta=angle-body.angle;
        Body.setAngle(body,body.angle+Math.atan2(Math.sin(delta),Math.cos(delta))*.1);
        Body.setAngularVelocity(body,0);
      }
    }
    if(k==='🐝'||k==='🐛'){
      const target=near(p,k==='🐝'?'🌷🌻':'🍃',width);
      if(target){
        const d=Matter.Vector.sub(target.body.position,body.position);
        move(Math.sign(d.x)*Math.min(3,Math.abs(d.x)*.13),Math.max(-4,Math.min(4,d.y*.09))-.28);
      }else if(k==='🐝')move(1.7*Math.sin(phase),Math.cos(phase)-.28);
    }
    if('🍁🍂🍃'.includes(k)&&!p.wet&&y<height-r-4)move(1.3*Math.sin(phase),1.1);
  }
}
const labSwimmers=new Set([...'🐟🐡🐠🐳🐙🦈']);
const labSinkers=new Set([...'🐚🪸🪨🌳🌲🌴🌵🪾🪴🌿🍄💧🪷']);
function labFloats(kind){
  return !labSwimmers.has(kind)&&!labSinkers.has(kind);
}
function updateLabParticles(pool,now){
  if(drag && preview.hidden && pool.volume>0 && now>=(drag.nextWake||0)){
    const {x,y}=drag.body.position;
    const size=pieces.get(drag.body.id)?.radius||22;
    const speed=Math.hypot(drag.velocity.x,drag.velocity.y);
    if(speed>1 && Math.abs(y-waterline(pool,x,now))<size+6){
      hydro.impacts.push({x,time:now,strength:Math.min(12,speed*.9)});
      drag.nextWake=now+95;
    }
  }
  hydro.spray ??= [];
  hydro.spray=hydro.spray.filter(d=>{
    const t=(now-d.start)/1000;
    d.x=d.x0+Math.sin(t*5+d.x0)*4;
    d.y=d.y0+(d.tear ? 90*t+680*t*t : -d.speed*t);
    const surface=waterline(pool,d.x,now);
    if (d.tear ? d.y<surface : d.y>surface) return t<3;
    if(d.tear){
      hydro.target=Math.min(pool.capacity,hydro.target+690);
      hydro.drainAt=now+60000;
      hydro.impacts.push({time:now,x:d.x,strength:3.5});
    }
    return false;
  });
}
function labWaterMotion(p,now,pool){
  const {body,kind:k,radius:r}=p;
  const {x,y}=body.position;
  const surface=waterline(pool,x,now);
  const depth=height-surface;
  const phase=now*.002+body.id;
  if(k==='😭' && !(p.tear>now)){
    p.tear=now+1050;
    for(const side of [-1,1]) {
      const x0=x+side*r*.48;
      hydro.spray.push({x0,x:x0,y0:y+r*.32,y:y+r*.32,tear:true,start:now});
    }
  }
  if(!pool.volume) { p.wet=false; return; }
  const wet=y+r>=surface;
  if(wet!==!!p.wet && Math.abs(body.velocity.y)>1.5){
    hydro.impacts.push({time:now,x,strength:Math.min(13,Math.abs(body.velocity.y)*1.25)});
  }
  p.wet=wet;
  if(!wet)return;
  if(k==='🥀'){p.kind='🌷';p.popElapsed=0}
  if(k==='🪷'){
    const target=surface-r*.28;
    Body.setVelocity(body,{x:.45*Math.sin(phase),y:Math.max(-3,Math.min(3,(target-y)*.12))-.28});
    Body.setAngle(body,.08*Math.sin(phase));Body.setAngularVelocity(body,0);
  }
  if(!labSwimmers.has(k)||y<surface||depth<2*r)return;
  if(!p.direction||x<r+10||x>width-r-10)p.direction=x<width/2?1:-1;
  const speed={'🐟':1.85,'🐡':.8,'🐠':2.15,'🐳':1.2,'🐙':.58,'🦈':3.2}[k];
  const layer=k==='🐙' ? .8 : k==='🐳' ? .24 : .5;
  const target=surface+r+(depth-2*r)*(layer+Math.min(layer,1-layer)*.83*Math.sin(phase*.71));
  const pulse=k==='🐙'?Math.sin(phase*2)**6:0;
  const vy=Math.max(-2.6,Math.min(2.6,(target-y)*.065-pulse));
  Body.setVelocity(body,{x:p.direction*speed*(1+.22*Math.sin(phase*2)),y:vy-.28});
  Body.setAngle(body,p.direction*vy*.07+.06*Math.sin(phase*3));
  Body.setAngularVelocity(body,0);
  if(!reducedMotion.matches && !(p.breathe>now) && hydro.spray.length<90){
    p.breathe=now+640+Math.random()*970;
    const x0=x+p.direction*.65*r;
    hydro.spray.push({x0,x:x0,y0:y,y,start:now,speed:85+Math.random()*55});
  }
  if(k==='🐳' && y<=surface+2*r && !(p.spout>now)){
    p.spout=now+2900;
    const spray=pool.take(x,Math.min(120,pool.volume));
    hydro.impacts.push({time:now,x,strength:7});
    for(let i=-7;i<=7;i++)reactions.water.launch(pool,x,surface-3,spray/15,i*.025,-.75+Math.abs(i)*.029);
  }
}
function drawLabWater(pool,now){
  ctx.save();
  ctx.clip();
  ctx.strokeStyle='#ffffffa6';ctx.lineWidth=1.6;
  for(let i=0;i<18;i++){
    const x=(width+i*137+14*Math.sin(now*.001+i))%width;
    const y=waterline(pool,x,now)+5+i%3*4;
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+12,y+2,x+20+i%5*4,y-1);ctx.stroke();
  }
  ctx.restore();
}
function drawLab(){
  const now=physics.timing.timestamp;

  for(const d of hydro.spray||[]){
    if(d.tear)weatherDot(d.x,d.y,3.4,'#54b6eb');
    else {
      ctx.save();ctx.strokeStyle='#ffffffbb';ctx.lineWidth=1.3;
      ctx.beginPath();ctx.arc(d.x,d.y,1.8+(now-d.start)*.001,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
  }
  for(const p of pieces.values()){
    const {x,y}=p.body.position;
    ctx.save();
    if(hasLab(0)) paintGravity(p,now);
    if(hasLab(1)) paintGarden(p,now);
    if(p.beam){
      const q=p.beam.target.body.position;
      ctx.fillStyle='#5de5ab73';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(q.x-26,q.y+15);ctx.lineTo(q.x+26,q.y+15);ctx.fill();
    }
    if(p.load){
      const q=p.load.body.position;
      ctx.strokeStyle='#bb977d';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(q.x,q.y);ctx.stroke();
    }
    if(p.kind==='🤬' || p.kind==='🥰'){
      for(let i=0;i<5;i++){
        const a=now*.003+i*Math.PI*.4;
        ctx.save();
        ctx.translate(x+Math.cos(a)*(p.radius+11),y+Math.sin(a)*(p.radius+11));
        stamp(p.kind==='🤬'?'💢':'❤',7+2*Math.sin(a*3));
        ctx.restore();
      }
    }
    if(now-p.ink<1550) weatherDot(x,y,75,'rgba(59,37,87,'+.6*(1-(now-p.ink)/1550)+')');
    if(p.kind==='☄'||p.charge>now){
      for(let i=1;i<8;i++)weatherDot(x-i*p.body.velocity.x*.7,y-i*p.body.velocity.y*.7,10-i,'#ffb34c88');
    }
    ctx.restore();
  }
}

function drawBreadFusion(piece,t){
  const {radius:r,body,reaction:{rule,offset,foodRadius}}=piece;
  const lift=foodEase(t,0,.36),land=foodEase(t,.35,.61);
  const reveal=foodEase(t,.55,.79),bounce=foodEase(t,.59,1);
  const press=Math.sin(Math.PI*foodEase(t,.46,.73));
  ctx.save();
  ctx.translate(0,r*.2*press);
  ctx.rotate(body.angle*(1-lift));
  stamp('🍞',r*(1-.12*press),undefined,1-reveal);
  ctx.restore();
  ctx.save();
  ctx.translate(offset.x*(1-lift),offset.y*(1-lift)-r*(1.35*lift-land));
  ctx.rotate(.25*Math.sin(lift*Math.PI));
  stamp(rule.ingredient,foodRadius*(1-.2*lift-.27*land),undefined,1-reveal);
  ctx.restore();
  const pop=Math.sin(Math.PI*bounce);
  const size=r*(.62+.38*reveal+.38*pop);
  stamp(rule.result,size,size,reveal);
  if(reducedMotion.matches)return;
  for(let i=0;i<10;i++){
    const side=i%2?1:-1;
    const x=side*r*(.4+bounce*(1.1+i%3*.45));
    const y=r*bounce*(2.9*bounce-2.3-i%4*.42);
    weatherDot(x,y,2.8*pop,i%3?'#e3a045':'#f9d58c');
  }
}
function drawLabFusion(piece,t){
  const {body,radius,reaction}=piece;
  const {rule,offset,foodRadius}=reaction;
  if(rule.actor==='🍞')return drawBreadFusion(piece,t);
  const pull=foodEase(t,0,.62), reveal=foodEase(t,.48,.9);
  ctx.save();
  ctx.rotate(body.angle*(1-pull));
  stamp(piece.kind,radius*(1-.22*pull),radius*(1-.22*pull),1-reveal);
  ctx.restore();
  ctx.save();
  ctx.translate(offset.x*(1-pull),offset.y*(1-pull)-20*Math.sin(Math.PI*pull));
  ctx.rotate(.55*Math.sin(Math.PI*pull));
  if(!reaction.fromRain)stamp(rule.ingredient,foodRadius*(1-.65*pull),foodRadius*(1-.65*pull),1-reveal);
  ctx.restore();
  const burst=Math.sin(Math.PI*reveal);
  const size=radius*(.5+.5*reveal+.38*burst);
  stamp(rule.result,size,size,reveal);
  const colors=['#9385de','#88be65','#ffad43','#58bdd7','#fa887f','#ffb937','#e59563','#78abdc'];
  for(let i=0;i<7;i++){
    const angle=i*2*Math.PI/7+t*.6;
    const d=radius*(.8+reveal);
    weatherDot(Math.cos(angle)*d,Math.sin(angle)*d,2.7*burst,colors[rule.page]);
  }
}


// Orbital constraints keep satellites movable, even while their parent is dragged.
const orbitRadius={sun:155,moon:61,'☀':155,'🌏':82,'🌎':82,'🪐':115,'🌙':61,'🌟':108};
const earthKind=k=>k==='🌏'||k==='🌎';
function orbitDistance(c,p){
  if(earthKind(c.kind) && p.kind==='🧑') return c.radius+p.radius+1;
  if(earthKind(c.kind) && p.kind==='🛰') return 58;
  return orbitRadius[c.kind];
}
function bindLabOrbit(p,c){
  const d=Matter.Vector.sub(p.body.position,c.body.position);
  p.orbit={center:c,phase:Math.atan2(d.y,d.x)};
}
function spaceContact(a,b){
  const now=physics.timing.timestamp;
  for(const [p,q] of [[a,b],[b,a]]){
    if(p.kind==='🕳' && q.kind==='🕳'){
      if(q.body.isStatic) continue;
      world.remove(q);labResize(p,Math.min(80,p.radius+13));
      p.born=now;p.eaten=(p.eaten||0)+(q.eaten||0)+1;p.popElapsed=0;return true;
    }
    if(earthKind(p.kind) && q.kind==='☄'){
      labPush(p,13);world.remove(q);p.shock=now;p.orbit=null;
      for(const side of [-1,1]){
        const bit=world.spawn(p.body.position.x+side*32,p.body.position.y,'⭐',13);
        Body.setVelocity(bit.body,{x:side*8,y:-7});
      }
      return true;
    }
    if(!galaxyActive())continue;
    if(((p.kind==='☀'||p.kind==='sun')&&earthKind(q.kind))||(earthKind(p.kind)&&['🌙','moon','🛰','🧑'].includes(q.kind))){
      if(q.orbit?.center!==p)bindLabOrbit(q,p);
      return true;
    }
  }
  return false;
}
function orbitStep(p,list,now){
  const {kind:k,body}=p;
  const {x,y}=body.position;
  if(!p.orbit){
    let best=Infinity,host;
    for(const c of list){
      if(c===p||!labCenters.has(c.kind)||c.reaction||c.pulledUntil>now)continue;
      const specific=((c.kind==='☀'||c.kind==='sun') && earthKind(k))||(earthKind(c.kind)&&['🌙','moon','🛰','🧑'].includes(k));
      if(!specific&&(labCenters.has(k)||c.orbit||sceneRecipe(k,c.kind)||isWaterDrop(k)||k==='💥'))continue;
      const d=Math.hypot(c.body.position.x-x,c.body.position.y-y);
      const gap=Math.abs(d-orbitDistance(c,p));
      if((specific ? d<orbitRadius[c.kind]+42 : gap<14)&&gap<best){
        host=c;best=gap;
      }
    }
    if(host)bindLabOrbit(p,host);
  }
  if(!p.orbit)return false;
  const c=p.orbit.center;
  if(!pieces.has(c.body.id)||!labCenters.has(c.kind)||c.reaction){
    p.orbit=null;return false;
  }
  const r=orbitDistance(c,p);
  const walk=k==='🧑'&&earthKind(c.kind);
  const a=p.orbit.phase+=walk ? .019 : Math.min(.06,3.1/r);
  const cx=c.body.position.x,cy=c.body.position.y;
  const ry=Math.min(r,Math.max(c.radius+p.radius,Math.min(cy,height-cy)-p.radius));
  const dx=cx+r*Math.cos(a)-x,dy=cy+ry*Math.sin(a)-y;
  const follow=Math.min(.23,12/Math.max(1,Math.hypot(dx,dy)));
  Body.setVelocity(body,{x:dx*follow,y:dy*follow-.28});
  Body.setAngularVelocity(body,0);
  Body.setAngle(body,walk?a+Math.PI/2+.07*Math.sin(now*.015):k==='🛰'?a:.09*Math.sin(a));
  return true;
}
function pullIntoHole(p,list,now){
  const {x,y}=p.body.position;
  for(const q of list){
    if(q===p||q.body.isStatic||q.reaction||!pieces.has(q.body.id)||['🌌','🕳'].includes(q.kind))continue;
    const dx=x-q.body.position.x,dy=y-q.body.position.y,d=Math.hypot(dx,dy);
    if(d>210+p.radius*2)continue;
    if(d<p.radius+q.radius+4){
      world.remove(q);
      if((p.eaten=(p.eaten||0)+1)>=5){
        labPush(p,15);world.remove(p);
        for(let i=0;i<9;i++){
          const a=i*Math.PI*2/9;
          const star=world.spawn(x+64*Math.cos(a),y+64*Math.sin(a),'⭐',16);
          star.cooldown=900;star.popElapsed=0;
          Body.setVelocity(star.body,{x:9*Math.cos(a),y:9*Math.sin(a)});
        }
        return;
      }
      continue;
    }
    q.orbit=null;q.pulledUntil=now+50;
    q.infall=Math.min(1,Math.max(.18,(d-p.radius)/110));
    const radial=3+4*(1-d/(210+p.radius*2));
    Body.setVelocity(q.body,{x:(dx*radial-dy*5)/d,y:(dy*radial+dx*5)/d-.28});
    Body.setAngularVelocity(q.body,.13);
  }
}
function paintGravity(p,now){
  const {x,y}=p.body.position;
  if(p.kind==='🌎'){
    weatherDot(x,y,p.radius+4+Math.sin(now*.005)*2,'#62ccff77');
  }
  if(galaxyActive() && p.orbit){
    const c=p.orbit.center;
    const r=orbitDistance(c,p);
    for(let i=1;i<=8;i++){
      const a=p.orbit.phase-i*.048;
      weatherDot(c.body.position.x+r*Math.cos(a),c.body.position.y+r*Math.sin(a),2.2-i*.17,'#b898dfac');
    }
  }
  if(galaxyActive() && labCenters.has(p.kind)){
    const r=orbitRadius[p.kind];
    ctx.setLineDash([3,8]);ctx.strokeStyle='#e4d6ff88';ctx.lineWidth=1.35;
    ctx.beginPath();ctx.ellipse(x,y,r,Math.min(r,Math.max(44,Math.min(y,height-y)-22)),0,0,Math.PI*2);ctx.stroke();
  }
  if(p.kind==='🕳'){
    for(let i=0;i<28;i++){
      const a=now*.002+i*2.4,r=p.radius+8+i*2.1;
      weatherDot(x+Math.cos(a)*r,y+Math.sin(a)*r*.52,1+i%3,'#9380d194');
    }
    for(let i=0;i<(p.eaten||0);i++) {
      const a=now*.001+i*Math.PI*.4;
      ctx.save();ctx.translate(x+(p.radius+9)*Math.cos(a),y+(p.radius+9)*Math.sin(a));
      stamp('⭐',6);ctx.restore();
    }
  }
  if(now-p.shock<380){
    const u=(now-p.shock)/380;
    ctx.globalAlpha=1-u;
    for(let i=0;i<14;i++)weatherDot(x+120*u*Math.cos(i*2.4),y+120*u*Math.sin(i*2.4),3,'#ffa43c');
  }
}

const gardenFlowers=new Set([...'🌷🌻🌹🌸🪷','tulip']);
function tapGarden(p){
  const now=physics.timing.timestamp;
  if(p.kind==='🌧'){
    const {x,y}=p.body.position;
    weatherState().queue.push({kind:'rain_cloud',age:0,x,y,hits:new Set()});
    world.remove(p);return true;
  }

  if(gardenFlowers.has(p.kind)){
    p.closed=!p.closed;p.popElapsed=0;p.pollen=now;
    return true;
  }
  return false;
}
function gardenGestures(now){
  if(!drag||!preview.hidden)return;
  const p=pieces.get(drag.body.id);
  if(!p||p.reaction)return;
  const {y}=p.body.position;
  if(p.rooted&&y<height-p.radius-20){
    p.rooted=false;p.pollen=now;p.popElapsed=0;
    drag.velocity.y-=3;
  }
}
function gardenStep(p,now){
  const {body,kind:k,radius:r}=p;
  const {x,y}=body.position;
  const rain=reactions.weather?.scene;
  if(k==='🌧'){
    Body.setVelocity(body,{x:.35*Math.cos(now*.001),y:(65-y)*.05-.28});
    Body.setAngle(body,0);Body.setAngularVelocity(body,0);
  }
  if(k==='🥀' && rain?.kind==='rain_cloud' && !rain.hits.has(body.id) && rain.age>400+(body.id%7)*140){
    rain.hits.add(body.id);
    p.kind='🌷';p.popElapsed=0;p.pollen=now;labResize(p,22);
  }
  if(['🌳','🌻','🌱','🌷','🌹','seedling','tulip'].includes(k)&&y>height-r-6){
    p.rooted=true;
    if(k!=='🌻'){
      Body.setAngularVelocity(body,0);
      Body.setAngle(body,0);
    }
  }
}
function paintGarden(p,now){
  const age=now-p.pollen;
  if(age<720){
    const {x,y}=p.body.position;
    for(let i=0;i<12;i++){
      const a=i*2.4,d=age*.09;
      weatherDot(x+Math.cos(a)*d,y+Math.sin(a)*d-age*.045,3*(1-age/720),'#ffbf45');
    }
  }
}
