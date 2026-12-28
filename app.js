// The three production lines retain their cumulative levels across models.
// This keeps existing saves and their production intact.
const stages=[0,3,9,18,29,41,53,70]
const lines=[
 ['Auto Dealer','Pit Boss','Casino Crew','Dealer Guild','Clone Army','Hive Mind','Time Legion'],
 ['Shuffle Bot','Servo Arm','Card Cyclone','Nano Swarm','Laser Loom','Quantum Core','Void Engine'],
 ['Deck Factory','Shuffle Mill','Card City','Orbital Yard','Dyson Forge','Galaxy Press','Multiverse']
]
const boosts=[
 ['Grip Tape',4,100,'+25% decks per tap'],
 ['Double Cut',6,1500,'Every 10th tap shuffles 3×'],
 ['Night Shift',8,25000,'+25% offline production'],
 ['Fast Track',11,1e6,'+20% dealer line output'],
 ['Overclock',16,1e11,'+20% bot line output'],
 ['Assembly Line',23,1e20,'+20% factory line output'],
 ['Echo Tap',32,1e32,'Add 10% of one second of auto output to each tap'],
 ['Royal Flush',42,1e47,'+10% to all shuffles']
]
function stage(n){return stages.slice(1,-1).filter(x=>n>=x).length}
function machine(i,n){return i?lines[i-1][stage(n)]:'Deck Rack'}
function cap(i,n){return i?stages[stage(n)+1]:70}
function owned(s){
 return Number(s.lv[0]>0)+s.lv.slice(1).reduce((sum,n)=>sum+stages.filter(x=>x<n).length,0)
}
// Each completed model continues to supply its share of the line.
function modelOutput(line,j,level){
 return Math.max(0,output(line,Math.min(stages[j+1],level))-output(line,stages[j]))
}
// 10,000 units per deck represent every stack of fractional boosts exactly.
const units=10000n
function exactOutput(i,n){
 return n?[3n,2n,44n,930n][i]*10n**BigInt(n-1):i?0n:1n
}
function production(state,lv=state.lv){
 const b=state.boosts
 const multiplier=units*(4n+BigInt(state.stars))*(b[7]?11n:10n)/40n
 // Model contributions telescope to each line's cumulative output.
 const auto=lv.slice(1).reduce((sum,n,j)=>
  sum+exactOutput(j+1,n)*multiplier*(b[j+3]?6n:5n)/5n,0n)
 const tap=exactOutput(0,lv[0])*multiplier*(b[0]?5n:4n)/4n+(b[6]?auto/10n:0n)
 return [tap,auto]
}
function credit(amount,source){
 const scaled=amount+s[source]
 const whole=scaled/units
 s[source]=scaled%units
 play(s,whole)
 return whole
}
function upgradeCost(i,n){
 const base=cost(i,n)
 return BigInt(n<5?base:Math.ceil(base*1.30))
}
function restore(state){
 for(const field of ['balance','total','tapFraction','autoFraction'])state[field]=BigInt(state[field]??0)
 state.boosts??=Array(boosts.length).fill(false)
 state.stars??=0
 // Old saves record cumulative levels but no unlock order.
 state.shopOrder??=[]
 for(let j=0;j<stages.length-1;j++){
  for(let line=1;line<=lines.length;line++){
   const name=lines[line-1][j]
   if(state.lv[line]>=stages[j]&&!state.shopOrder.includes(name))state.shopOrder.push(name)
  }
 }
 return state
}
const $=id=>document.getElementById(id)
const key='road52.v3',legacyKey='dejadeck2',dialog=document.querySelector('dialog')
let s,max=false,audio,notice,carry=0
let active=false,snapshot,release,pending=false,storageOK=true
const paused=document.createElement('dialog')
paused.innerHTML='<h2>Game paused</h2><p>Another tab is playing this save. Switch here to continue from its latest progress.</p><button class="action">Play here</button>'
document.body.append(paused)
paused.oncancel=e=>e.preventDefault()
const transferKey=key+'.transfer'
function readSave(){
 try{return localStorage.getItem(key)}
 catch{storageOK=false;return null}
}
function save(){
 if(!active)return
 // Guard the fallback path on browsers without Web Locks, too.
 if(readSave()!==snapshot){pause();return}
 s.clock=carry
 const data=JSON.stringify(s,(_,value)=>typeof value==='bigint'?String(value):value)
 try{
  localStorage.setItem(key,data)
  snapshot=data
 }catch{$('save').textContent='Saving unavailable'}
}
function pause(){
 active=false
 if(release){release();release=null}
 if(dialog.open)dialog.close()
 if(!paused.open)paused.showModal()
}
function suspend(){
 if(active){tick();save()}
 active=false
 if(release){release();release=null}
}
function resume(){
 const data=readSave()
 if(!s||data!==snapshot){
  if(dialog.open)dialog.close()
  const old=!data&&storageOK?localStorage.getItem(legacyKey):null
  try{
   s=restore(JSON.parse(data||old||'null')||fresh())
  }catch{
   // Keep any unreadable save intact for recovery.
   pause()
   paused.innerHTML='<h2>Save unavailable</h2><p>The saved game could not be read. Your original save has been left intact.</p>'
   return
  }
  carry=s.clock||0
  snapshot=data
 }
 active=true
 if(paused.open)paused.close()
 tick(true);paint();save()
 if(s.won&&!dialog.open)win()
}
function claim(){
 if(active||pending||document.hidden)return
 if(!navigator.locks||!window.isSecureContext){resume();return}
 pending=true
 const wait=setTimeout(()=>{if(pending&&!document.hidden&&!paused.open)paused.showModal()},150)
 navigator.locks.request(key,async()=>{
  clearTimeout(wait);pending=false
  if(document.hidden)return
  const held=new Promise(resolve=>{release=resolve})
  resume()
  await held
 }).catch(()=>{
  clearTimeout(wait);pending=false
  if(!active&&!document.hidden)resume()
 })
}
paused.querySelector('button').onclick=()=>{
 try{localStorage.setItem(transferKey,Date.now().toString())}catch{}
 claim()
}
window.addEventListener('storage',e=>{
 if(active&&e.key===transferKey){suspend();pause()}
 if(active&&e.key===key&&readSave()!==snapshot)pause()
})
const fmt=value=>{const n=Number(value);return n>=1e12?n.toExponential(2).replace('e+','e'):n<10000?n.toLocaleString('en-US'):new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:2}).format(n)}
const rateText=value=>fmt(Number(value)/Number(units))
function toast(msg){$('toast').textContent=msg;clearTimeout(notice);notice=setTimeout(()=>$('toast').textContent='',2400)}
// Different card groupings give successive taps distinct rhythms.
const riffles=[
 [0,12,23,33,41,49],
 [0,9,18,51,64,78],
 [0,21,39,54,66,76,84,91],
 [0,7,15,24,35,49,68]
]
let lastPattern=-1,activeRiffle
function makeRiffle(){
 const pattern=Math.floor(Math.random()*(riffles.length-(lastPattern<0?0:1)))
 lastPattern=lastPattern>=0&&pattern>=lastPattern?pattern+1:pattern
 const times=riffles[lastPattern].map(ms=>ms*2.25),rate=audio.sampleRate
 const buffer=audio.createBuffer(1,Math.ceil(rate*(times.at(-1)+70)/1000),rate)
 const samples=buffer.getChannelData(0)
 const softness=.22+Math.random()*.15
 function brush(ms,level,decay){
  const offset=Math.floor(ms*rate/1000)
  let soft=0
  for(let i=0;i<decay*5*rate&&offset+i<samples.length;i++){
   const t=i/rate
   soft+=softness*(Math.random()*2-1-soft)
   samples[offset+i]+=level*soft*Math.min(1,t*900)*Math.exp(-t/decay)
  }
 }
 brush(0,.085,.022)
 for(const ms of times)brush(ms+Math.random()*3,.105+.06*Math.random(),.008+.006*Math.random())
 brush(times.at(-1)+10,.09,.012)
 return buffer
}
function stopRiffle(){
 if(!activeRiffle)return
 const {source,gain}=activeRiffle
 gain.gain.setTargetAtTime(0,audio.currentTime,.006)
 source.stop(audio.currentTime+.03)
 activeRiffle=null
}
function shuffleSound(){
 if(s.muted||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 const riffleBuffer=makeRiffle()
 stopRiffle()
 const source=audio.createBufferSource(),gain=audio.createGain()
 source.buffer=riffleBuffer
 source.playbackRate.value=.91+.18*Math.random()
 source.connect(gain).connect(audio.destination)
 activeRiffle={source,gain}
 source.onended=()=>{if(activeRiffle?.source===source)activeRiffle=null}
 source.start()
}
function fx(freq){
 if(s.muted||!window.AudioContext)return
 audio??=new AudioContext()
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*1.55,t+.065)
 g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.001,t+.12)
 o.connect(g).connect(audio.destination);o.start();o.stop(t+.13)
}
const models=new Map([['Deck Rack',{line:0,j:0,start:0,end:70}]])
lines.forEach((list,i)=>list.forEach((name,j)=>{
 models.set(name,{line:i+1,j,start:stages[j],end:stages[j+1]})
}))
// Each sprite uses a 20-unit grid. Layers are ivory, gold, coral and ink.
const sprites={
 'Deck Rack':['M3 4h8v12H3z M8 2h9v13H8z','M2 12h16v6H2z','M12 5l2 2-2 2-2-2z','M5 14h10v2H5z'],
 'Auto Dealer':['M2 7h16v9H2z M5 2h10v7H5z','M6 12h8v6H6z','M9 4h2v3H9z','M4 10h12v2H4z'],
 'Pit Boss':['M4 14h12v3H4z','M2 5l5 4 3-6 3 6 5-4-2 9H4z','M9 10h2v3H9z'],
 'Casino Crew':['M2 10h16v6H2z M3 5h4v4H3z M13 5h4v4h-4z','M6 11h8v7H6z M7 3h6v7H7z',null,'M9 12h2v3H9z'],
 'Dealer Guild':['M3 3h14v9l-7 6-7-6z','M10 5l2 3 3 1-3 2v3l-2-2-2 2v-3L5 9l3-1z'],
 'Clone Army':['M2 5h12v9H2z M6 8V5h2V3h8v2h2v11h-3v2H9v-2H6z','M10 12h4v3h-4z',null,'M7 7h10v3H7z M11 10h2v3h-2z'],
 'Hive Mind':['M3 6l3-5h6l3 5-3 5H6z','M1 13l3-5h6l3 5-3 5H4z M10 13l3-5h4l2 5-2 5h-4z',null,'M5 12h3v2H5z'],
 'Time Legion':['M4 3h12v4l-4 3 4 3v4H4v-4l4-3-4-3z','M3 1h14v3H3z M3 16h14v3H3z','M7 6h6l-3 3z M6 15l4-3 4 3z'],
 'Shuffle Bot':['M2 6h16v9h-2v2H4v-2H2z','M8 1h4v4H8z','M6 13h8v2H6z','M5 8h3v3H5z M12 8h3v3h-3z M9 4h2v3H9z'],
 'Servo Arm':['M2 15h10v3H2z M12 4h6v6h-2V7h-2v3h-2z','M5 15l3-5-5-4 3-4h7v4H8l5 4-4 5z','M4 3h4v4H4z'],
 'Card Cyclone':['M1 3h18l-4 5H5z M5 10h10l-3 3H8z M8 15h5l-4 4z','M6 4h8v2H6z'],
 'Nano Swarm':['M2 2h6v6H2z M12 12h6v6h-6z','M12 2h5v5h-5z M3 13h4v4H3z','M8 8h4v4H8z', 'M1 10h2v2H1z M17 8h2v2h-2z'],
 'Laser Loom':['M2 2h5v16H2z M14 2h4v16h-4z','M3 4h3v3H3z M3 13h3v3H3z','M7 5l7 8v3L7 8z M7 13l7-8v3l-7 8z'],
 'Quantum Core':['M2 7l5-5h6l5 5v6l-5 5H7l-5-5z','M10 5l5 5-5 5-5-5z','M9 8h2v4H9z','M1 2h3v3H1z M16 15h3v3h-3z'],
 'Void Engine':['M2 6l5-4h6l5 4v8l-5 4H7l-5-4z','M1 13l18-9v3L1 16z',null,'M5 8l3-3h4l3 3v4l-3 3H8l-3-3z'],
 'Deck Factory':['M2 3h4v7l6-4v4l6-4v12H2z','M5 12h3v3H5z M12 12h3v3h-3z','M2 2h4v3H2z'],
 'Shuffle Mill':['M7 10h6l2 8H5z','M9 9L3 6l3-4 4 6 4-6 4 3-6 5 5 3-3 4-4-5-5 5-3-4z','M8 8h4v4H8z'],
 'Card City':['M1 8h6v10H1z M13 6h6v12h-6z','M6 3h8v15H6z',null,'M9 1h2v3H9z M9 5h2v3H9z M9 10h2v3H9z M3 10h2v3H3z M15 9h2v3h-2z'],
 'Orbital Yard':['M2 6h16v8H2z M7 4h6v12H7z','M1 5h5v10H1z M14 5h5v10h-5z','M9 7h2v6H9z','M9 1h2v3H9z M9 16h2v3H9z'],
 'Dyson Forge':['M1 8h18l-4 5h-3v2h3v3H5v-3h3v-2H5z','M6 8V5l3-4 1 4 3-3 2 6z','M9 8l2-3 1 3z'],
 'Galaxy Press':['M3 2h14v4H3z M2 15h16v3H2z','M8 6h4v2h3v3H5V8h3z','M6 12h8v2H6z','M1 9h2v3H1z M17 9h2v3h-2z'],
 'Multiverse':['M2 6l8-5 8 5-8 5z','M2 6l8 5v8l-8-5z','M18 6l-8 5v8l8-5z','M9 5h3v2H9z M5 11h2v3H5z M14 11h2v3h-2z']
}
function machineTile(name){
 const inks=['#fff8df','#ffcc46','#fc485c','#152332']
 const shapes=sprites[name].map((path,i)=>path?
  `<path d="${path}" fill="${inks[i]}" stroke-width="${[1.65,1.35,.6,0][i]}"/>`:'').join('')
 return `<span class="tile" data-family="${models.get(name).line}" aria-hidden="true"><svg viewBox="0 0 20 20" stroke="#152332" stroke-linejoin="round" shape-rendering="crispEdges">${shapes}</svg></span>`
}
function addRow(name){
 const {line}=models.get(name)
 const button=document.createElement('button')
 button.className='buy'
 button.dataset.line=line
 button.dataset.model=name
 button.innerHTML=`${machineTile(name)}<span><span class="meta"><span class="name">${name}</span><span class="level"></span></span><span class="desc"></span></span><span class="price"></span>`
 button.onclick=()=>{if(machine(line,s.lv[line])===name)buyMachine(line)}
 $('shop').append(button)
}
let displayedOrder
function paintShop(tap,auto){
 // Preserve button identity during purchases, including the row just maxed.
 if(displayedOrder!==s.shopOrder){
  $('shop').replaceChildren()
  addRow('Deck Rack')
  displayedOrder=s.shopOrder
 }
 while($('shop').childElementCount<=s.shopOrder.length){
  addRow(s.shopOrder[$('shop').childElementCount-1])
 }
 for(const b of $('shop').children){
  const {line,j,start,end}=models.get(b.dataset.model)
  const level=Math.min(end,s.lv[line])
  const done=level===end,isNew=start>0&&level===start
  const label=b.querySelector('.level')
  put(label,isNew?'NEW':'Lv. '+(level-start)+'/'+(end-start))
  label.classList.toggle('new',isNew)
  b.disabled=done
  const unit=line?' / sec':' / tap'
  if(done){
   const base=line?modelOutput(line,j,end):output(0,end)
   put(b.querySelector('.desc'),'Base '+fmt(base)+unit)
   put(b.lastElementChild,'MAX')
   b.classList.remove('ready')
   continue
  }
  const [price,n]=quote(line)
  const lv=s.lv.slice()
  lv[line]=n
  const gain=production(s,lv)[line?1:0]-(line?auto:tap)
  put(b.querySelector('.desc'),'+'+rateText(gain)+' decks'+unit)
  put(b.lastElementChild,icon('shuffle')+fmt(price))
  b.classList.toggle('ready',price<=s.balance&&!s.won)
 }
}
$('slots').innerHTML='<b></b>'.repeat(52)
$('inspect').innerHTML=icon('arrow')
$('settings').innerHTML=icon('settings')
$('shuffle').insertAdjacentHTML('afterbegin',icon('shuffle'))
$('help').insertAdjacentHTML('afterbegin',icon('help'))
$('save').insertAdjacentHTML('afterbegin',icon('save'))
$('shop').insertAdjacentHTML('beforebegin','<nav id="shopNav"><button id="machines"></button><button id="perks"></button></nav>')
function refreshMenu(){
 const count=owned(s),bought=s.boosts.filter(Boolean).length
 const available=boosts.some(([,goal,price],i)=>!s.boosts[i]&&s.best>=goal&&s.balance>=price)
 put($('machines'),'Machines <span>'+count+'/22</span>')
 put($('perks'),'Boosts <span>'+bought+'/8</span>')
 $('perks').classList.toggle('available',available&&!s.won)
 if(!dialog.open)return
 if($('boostList')){
  put($('funds'),fmt(s.balance)+' shuffles available')
  boosts.forEach(([,goal,price],i)=>{
   const btn=$('perk'+i)
   const short=s.best>=goal&&!s.boosts[i]&&s.balance<price
   btn.disabled=s.best<goal||s.boosts[i]||s.won||short
   const hint=$('need'+i)
   hint.hidden=!short
   if(short)put(hint,'Need '+fmt(BigInt(price)-s.balance)+' more')
   btn.classList.toggle('available',!btn.disabled&&price<=s.balance)
   put(btn,s.boosts[i]?'<span class="owned">Owned</span>':s.best<goal?'Match '+goal:fmt(price))
  })
 }
 if($('catalog'))renderCatalog()
}
function openBoosts(){
 show('Boosts',`<p class="hint">Reach each Best Match milestone, then spend shuffles for a boost that lasts this run. Gold means affordable.</p><div id="funds" class="sectionTitle"></div>
 <div id="boostList">${boosts.map(([name,goal,price,desc],i)=>`<div class="entry"><div>${name}<small>${desc}</small><small class="shortfall" id="need${i}" hidden></small></div><button id="perk${i}" aria-label="Buy ${name}"></button></div>`).join('')}</div>`)
 boosts.forEach(([name,goal,price],i)=>{
  $('perk'+i).onclick=()=>{
   tick()
   if(s.won||s.boosts[i]||s.best<goal||s.balance<price)return
   s.balance-=BigInt(price);s.boosts[i]=true;fx(650);paint();save()
  }
 })
 refreshMenu()
}
function renderCatalog(){
 const row=(name,line,j)=>{
  const start=line?stages[j]:0,end=line?stages[j+1]:70
  const n=s.lv[line],levels=end-start
  const status=n>=end?'<span class="owned">Maxed</span>':n<start?'<small>Locked</small>':
   '<button data-line="'+line+'" class="'+(quote(line)[0]<=s.balance?'available':'')+'">'+fmt(quote(line)[0])+'</button>'
  const income=line?modelOutput(line,j,Math.max(start+1,n)):output(0,Math.max(1,n))
  const details=n<start?'Max out '+lines[line-1][j-1]:n>=end?'All '+levels+' levels owned':'Level '+(n-start)+' / '+levels
  return '<div class="entry">'+machineTile(name)+'<div>'+name+'<small>'+details+'<br>'+(n<=start?'Starts at ':'Base ')+fmt(income)+(line?' / sec':' / tap')+'</small></div>'+status+'</div>'
 }
 let html='<p class="hint">Buy a machine or level it up here. Maxing a model unlocks the next one in its line. Your previous machines keep working.</p><div class="sectionTitle">Manual</div>'+row('Deck Rack',0,0)
 lines.forEach((line,i)=>{
  html+='<div class="sectionTitle">'+['Dealers','Bots','Factories'][i]+'</div>'+line.map((name,j)=>row(name,i+1,j)).join('')
 })
 put($('catalog'),html)
}
$('machines').onclick=()=>{
 show('Machines','<div id="catalog"></div>')
 renderCatalog()
 $('catalog').onclick=e=>{
  const btn=e.target.closest('[data-line]')
  if(btn)buyMachine(Number(btn.dataset.line))
 }
}
$('perks').onclick=openBoosts

function quote(i){
 let n=s.lv[i],price=0n,limit=cap(i,n)
 if(n<limit){
 price=upgradeCost(i,n++)
 while(max&&n<limit&&price+upgradeCost(i,n)<=s.balance)price+=upgradeCost(i,n++)
 }
 return [price,n]
}
function put(el,html){if(el.lastHTML!==html){el.innerHTML=html;el.lastHTML=html}}
// Track personal bests, so prestige preserves both badges and partial progress.
const suits=[
 ['♥','Taps','taps','manual taps',[
  [1,'First Shuffle','taps','manual tap'],[52,'Full Deck'],[250,'Quick Draw'],[1000,'Fast Fingers'],[5000,'Sleight of Hand'],[10000,'Card Mechanic']]],
 ['♦','Output','rate','decks per second',[
  [1,'Hands Free','rate','deck per second'],[1000,'In High Gear'],[1e6,'Millionaire'],[1e12,'Hyperdrive'],[1e30,'Beyond Orbit'],[1e60,'Infinite Motion']]],
 ['♣','Shop',null,null,[
  [1,'Open for Business','machines','machine owned'],[1,'Ace Up Your Sleeve','boosts','boost owned'],
  [7,'Lucky Seven','machines','machines owned'],[4,'Four of a Kind','boosts','boosts owned'],
  [22,'Full Workshop','machines','machines owned'],[8,'All In','boosts','boosts owned']]],
 ['♠','Matches','match','matching positions',[
  [5,'High Five'],[13,'One Suit'],[26,'Halfway Home'],[39,'Three Quarters'],[50,'Two to Go'],[52,'Perfect Order']]]
]
const badges=suits.flatMap(([suit,group,key,unit,goals],tab)=>
 goals.map(([goal,name,metric=key,label=unit],i)=>({suit,tab,goal,name,metric,label,rank:['A','2','3','J','Q','K'][i]})))
const cup='<svg aria-hidden="true" viewBox="0 0 24 24" fill="#ffcc55" shape-rendering="crispEdges"><path fill-rule="evenodd" d="M5 2h14v2h4v6h-2v2h-4v2h-3v4h4v3H6v-3h4v-4H7v-2H3v-2H1V4h4zm0 4H3v3h2zm14 0v3h2V6z"/><path fill="#fff5d0" d="M8 4h2v6H8z"/></svg>'
const trophy=document.createElement('button')
trophy.id='trophy'
document.querySelector('.progress').append(trophy)
const banner=document.createElement('div')
banner.id='awardBanner'
banner.setAttribute('role','status')
document.body.append(banner)
let suitTab=0,awardTimer
const earned=b=>(s.records?.[b.metric]||0)>=b.goal
function updateAwards(rate){
 const current={taps:s.taps,rate,machines:owned(s),boosts:s.boosts.filter(Boolean).length,match:(s.stars||s.won)?52:s.best}
 const before=badges.filter(earned).length
 s.records??={}
 for(const [key,value] of Object.entries(current))s.records[key]=Math.max(s.records[key]||0,value)
 const unlocked=badges.filter(earned)
 if(unlocked.length>before){
  const latest=unlocked.at(-1)
  suitTab=latest.tab
  s.unseenSuit=suitTab
  banner.innerHTML=cup+(unlocked.length-before>1?(unlocked.length-before)+' achievements unlocked':'Unlocked · '+latest.name)
  clearTimeout(awardTimer)
  awardTimer=setTimeout(()=>banner.replaceChildren(),2600)
 }
 if(dialog.open&&$('awardList'))renderAwards()
 put(trophy,cup+'Achievements <span>'+unlocked.length+' / '+badges.length+'</span>')
 trophy.classList.toggle('unread',s.unseenSuit!=null)
}
function renderAwards(){
 s.unseenSuit=null
 trophy.classList.remove('unread')
 const total=badges.filter(earned).length
 put($('awardSummary'),total+' of '+badges.length+' unlocked')
 suits.forEach(([suit,name],i)=>{
  const tab=$('suit'+i)
  tab.setAttribute('aria-pressed',String(i===suitTab))
  put(tab,'<span>'+suit+'</span>'+name+'<small>'+badges.filter(b=>b.tab===i&&earned(b)).length+'/6</small>')
 })
 const rows=badges.filter(b=>b.tab===suitTab).map(b=>{
  const value=Math.min(s.records[b.metric],b.goal),done=earned(b)
  const amount=fmt(value)+' / '+fmt(b.goal)
  return `<div class="medal ${done?'earned':''}">
   <div class="badgeCard" aria-hidden="true">${b.rank}<span>${b.suit}</span></div>
   <div><div class="medalTitle">${b.name}${done?icon('save'):''}</div>
   <small>${done?fmt(b.goal):amount} ${b.label}${done?' · Earned':''}</small>
   <div class="meter"><div style="width:${100*value/b.goal}%"></div></div></div>
  </div>`
 }).join('')
 put($('awardList'),rows)
}
trophy.onclick=()=>{
 suitTab=s.unseenSuit??suitTab
 banner.replaceChildren()
 show('Achievements','<div id="awardSummary"></div><div id="suits">'+suits.map((_,i)=>'<button id="suit'+i+'"></button>').join('')+'</div><div id="awardList"></div><p class="hint">Each goal uses your best result in a single run. Prestige keeps your records.</p>',renderAwards)
 suits.forEach((_,i)=>$('suit'+i).onclick=()=>{suitTab=i;renderAwards()})
 save()
}

function paint(){
 const [tap,auto]=production(s)
 put($('sound'),icon(s.muted?'mute':'sound'))
 put($('balance'),fmt(s.balance))
 put($('tapRate'),icon('tap')+rateText(tap)+(tap===units?' deck / tap':' decks / tap'))
 put($('autoRate'),icon('auto')+rateText(auto)+' decks / sec')
 const best=s.best
 put($('score'),best+' / 52')
 if($('slots').last!==s.deck){
 ;[...$('slots').children].forEach((b,i)=>b.classList.toggle('on',s.deck[i]===s.target[i]))
 $('slots').last=s.deck
 }
 put($('next'),icon('shuffle')+'Total decks shuffled')
 put($('remaining'),fmt(s.total))
 $('fill').style.width=100*best/52+'%'
 updateAwards(Number(auto)/Number(units))
 paintShop(tap,auto)
 refreshMenu()
}
function tick(away=false){
 let now=Date.now(),dt=Math.max(0,(now-s.last)/1000)
 s.last=now
 if(s.won||!s.total)return
 const auto=production(s)[1],k=s.best
 carry+=dt
 const rounds=Math.floor(carry)
 carry-=rounds
 const amount=BigInt(rounds)*auto
 const batch=credit(away&&s.boosts[2]?amount*5n/4n:amount,'autoFraction')
 s.elapsed+=dt
 if(s.won)win()
 else if(dt>30&&auto)toast('Welcome back! +'+fmt(batch)+' decks')
 else if(s.best>k)announce(k)
 if(batch)paint()
}
function buyMachine(i){
 tick()
 if(s.won)return win()
 const [price,n]=quote(i)
 if(!price)return
 if(price>s.balance)return toast(fmt(price-s.balance)+' more shuffles needed')
 const name=machine(i,s.lv[i])
 s.balance-=price;s.lv[i]=n
 const unlocked=machine(i,n)
 if(name!==unlocked)s.shopOrder.push(unlocked)
 toast(name!==unlocked?'Unlocked '+unlocked+'!':name+' upgraded')
 fx(570);paint();save()
 if(name!==unlocked&&!dialog.open){
  $('shop').lastElementChild.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
}
$('bulk').onclick=()=>{max=!max;$('bulk').textContent=max?'Buy max':'Buy ×1';paint()}
$('sound').onclick=()=>{s.muted=!s.muted;if(s.muted)stopRiffle();fx(380);paint();save()}
function announce(previous){
 const unlocked=boosts.filter(([,goal])=>previous<goal&&goal<=s.best)
 toast(unlocked.length?'Boost unlocked · '+unlocked.at(-1)[0]:'New best! '+s.best+' of 52')
}
function shuffle(){
 tick()
 if(s.won)return win()
 const triple=s.boosts[1]&&(s.taps+1)%10===0
 const k=s.best,gain=credit(production(s)[0]*(triple?3n:1n),'tapFraction')
 s.taps++;paint();save();shuffleSound()
 if(s.won)return win()
 if(s.best>k)announce(k)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 animateDeck()
 let pop=document.createElement('span'),r=$('art').getBoundingClientRect()
 pop.className='pop';pop.textContent=(triple?'3× ':'')+'+'+fmt(gain)
 pop.style.left=r.left+r.width*(.27+Math.random()*.46)+'px';pop.style.top=r.top+r.height*.42+'px'
 document.body.append(pop)
 pop.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -110px'}],650).onfinish=()=>pop.remove()
}
for(const control of [$('art'),$('shuffle')]){
 // Only new contacts count. Cancel the compatibility click on touchscreens.
 control.addEventListener('touchstart',event=>{
  event.preventDefault()
  if(!active||document.hidden||dialog.open)return
  for(const touch of event.changedTouches){
   if(!control.contains(touch.target))continue
   shuffle()
   if(s.won)break
  }
 },{passive:false})
 // Some mobile browsers only unlock Web Audio on release.
 control.addEventListener('touchend',()=>{
  if(audio?.state==='suspended'&&!s.muted)audio.resume()
 },{passive:true})
 control.onclick=event=>{
  if(event.pointerType!=='touch'||event.detail===0)shuffle()
 }
}
function show(title,body,prepare){
 $('title').textContent=title
 $('content').innerHTML=body
 prepare?.()
 dialog.showModal()
 dialog.scrollTop=0
}
$('closeDialog').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
$('help').onclick=()=>show('How to play','<p>Find a deck that matches the first random shuffle in all 52 positions. Each deck has a 1 in 52! chance, about 1 in 8.07 × 10⁶⁷.</p><p>Tap Shuffle or the deck with one or more fingers. Each finger counts as a separate tap. Earn one shuffle per deck. Buy a Deck Rack to shuffle multiple decks per tap. Auto Dealers, Shuffle Bots and Deck Factories each shuffle independent batches every second, even while away.</p><p>Max a machine to add the next one to the bottom of the shop. Maxed machines keep producing. Gold prices are affordable. Buy max stops at the end of the current model. Open Machines to browse all 22 purchases.</p><p>Visit Boosts for eight upgrades unlocked by Best Match milestones. After a perfect match, optional Prestige starts a new deck with a permanent +25% bonus per win.</p><p>Best Match remembers the closest deck. Green marks matching positions. Every new deck starts fresh.</p><p>Large numbers use scientific notation. For example, 2.00e15 means 2 × 10¹⁵. Fractional bonuses carry over until you earn a full deck. Progress saves in this browser.</p>')
function compare(){
 function grid(deck){return '<div class="grid">'+deck.map((c,i)=>`<b class="${c===s.target[i]?'match':''}" style="color:${c<26?'#cc322c':'#201e1b'}">${'A23456789TJQK'[c%13].replace('T','10')}<br>${'♥♦♠♣'[Math.floor(c/13)]}</b>`).join('')+'</div>'}
 show('Best Match','<p>Original shuffle</p>'+grid(s.target)+(s.deck.length?'<p>Closest deck · '+s.best+' / 52</p>'+grid(s.deck)+'<p>Green cards match the original order. Each new deck gets a fresh attempt.</p>':'<p>Shuffle your first deck to compare.</p>'))
}
$('inspect').onclick=compare
document.querySelector('.progress').onclick=e=>{if(!e.target.closest('button'))compare()}
const stats=()=>'<p>Prestige stars · '+s.stars+' (+'+s.stars*25+'%)<br>Run shuffles · '+fmt(s.total)+'<br>Manual taps · '+s.taps.toLocaleString()+'<br>Elapsed · '+Math.floor(s.elapsed/3600)+'h '+Math.floor(s.elapsed/60%60)+'m</p>'
function reset(){
 show('Start over?','<p>This erases your run, achievements, boosts and prestige stars and draws a new order.</p><button class="action" id="confirm">Erase progress and restart</button>')
 $('confirm').onclick=()=>{s=restore({...fresh(),muted:s.muted});banner.replaceChildren();suitTab=0;carry=0;paint();save();dialog.close()}
}
$('settings').onclick=()=>{
 show('Settings',stats()+'<button class="action" id="toggle">Sound '+(s.muted?'off':'on')+'</button><button class="action" id="restart">Start over</button>')
 $('toggle').onclick=()=>{$('sound').click();$('settings').click()}
 $('restart').onclick=reset
}
function win(){
 paint();save()
 show('Road to 52!','<p>One of your decks matched all 52 positions! You did it!</p>'+stats()+'<button class="action" id="see">See the match</button><button class="action" id="prestige">Prestige · +25% production</button><button class="action" id="again">Start over</button>')
 $('prestige').onclick=()=>{
  show('Prestige?', '<p>Start a new deck with '+(s.stars+1)+' stars and +'+((s.stars+1)*25)+'% to taps and auto production. Your machines, boosts, balance and match record reset. You keep all achievement progress.</p><button id="accept" class="action">Prestige and restart</button>')
  $('accept').onclick=()=>{
   if(!s.won)return
   s=restore({...fresh(),stars:s.stars+1,muted:s.muted,records:s.records,unseenSuit:s.unseenSuit})
   carry=0;paint();save();dialog.close()
  }
 }
 $('see').onclick=compare;$('again').onclick=reset
}
claim()
setInterval(()=>{if(active&&!document.hidden)tick()},250)
setInterval(()=>{if(active&&!document.hidden)save()},3000)
document.onvisibilitychange=()=>document.hidden?suspend():claim()
window.onpagehide=suspend
window.onpageshow=claim
document.addEventListener('click',e=>{
 if(!active&&!paused.contains(e.target))e.stopImmediatePropagation()
},true)
