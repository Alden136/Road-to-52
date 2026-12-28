const $=id=>document.getElementById(id)
const key='dejadeck2',dialog=document.querySelector('dialog')
let s=fresh(),max=false,audio,notice,carry=0
try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
function save(){
 try{localStorage.setItem(key,JSON.stringify(s))}catch{$('save').textContent='Saving unavailable'}
}
const fmt=n=>n>=1e12?n.toExponential(2).replace('e+','e'):n<10000?n.toLocaleString('en-US'):new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:2}).format(n)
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
const names=['Deck Rack','Auto Dealer','Shuffle Bot','Deck Factory']
$('shop').innerHTML=names.map((name,i)=>`<button class="buy"><span class="tile">${icon(['tap','auto','power','factory'][i])}</span><span><span class="meta"><span class="name">${name}</span><span class="level"></span></span><span class="desc"></span></span><span class="price"></span></button>`).join('')
$('slots').innerHTML='<b></b>'.repeat(52)
$('inspect').innerHTML=icon('arrow')
$('settings').innerHTML=icon('settings')
$('shuffle').insertAdjacentHTML('afterbegin',icon('shuffle'))
$('help').insertAdjacentHTML('afterbegin',icon('help'))
$('save').insertAdjacentHTML('afterbegin',icon('save'))
const buttons=[...$('shop').children]
function quote(i){
 let n=s.lv[i],price=0
 if(n<70){
 price=cost(i,n++)
 while(max&&n<70&&price+cost(i,n)<=s.balance)price+=cost(i,n++)
 }
 return [price,n]
}
function put(el,html){if(el.lastHTML!==html){el.innerHTML=html;el.lastHTML=html}}
function paint(){
 const [tap,auto]=rates(s.lv)
 put($('sound'),icon(s.muted?'mute':'sound'))
 put($('balance'),fmt(s.balance))
 put($('tapRate'),icon('tap')+fmt(tap)+(tap===1?' deck / tap':' decks / tap'))
 put($('autoRate'),icon('auto')+fmt(auto)+' decks / sec')
 const best=s.best
 put($('score'),best+' / 52')
 if($('slots').last!==s.deck){
 ;[...$('slots').children].forEach((b,i)=>b.classList.toggle('on',s.deck[i]===s.target[i]))
 $('slots').last=s.deck
 }
 put($('next'),icon('shuffle')+'Total decks shuffled')
 put($('remaining'),fmt(s.total))
 $('fill').style.width=100*best/52+'%'
 buttons.forEach((b,i)=>{
 let [price,n]=quote(i)
  put(b.querySelector('.level'),'Lv. '+s.lv[i])
 put(b.querySelector('.desc'),price?'+'+fmt(output(i,n)-output(i,s.lv[i]))+' decks / '+(i?'sec':'tap'):'Fully upgraded')
  put(b.lastElementChild,price?icon('shuffle')+fmt(price):'MAX')
 b.classList.toggle('ready',price>0&&price<=s.balance&&!s.won)
 })
}
function tick(){
 let now=Date.now(),dt=Math.max(0,(now-s.last)/1000)
 s.last=now
 if(s.won||!s.total)return
 const auto=rates(s.lv)[1],before=s.total,k=s.best
 carry+=dt
 const rounds=Math.floor(carry)
 carry-=rounds
 play(s,rounds*auto)
 s.elapsed+=dt
 if(auto&&rounds&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  $('autoRate').animate([{color:'#ffdd50'},{color:'#fffbef'}],500)
  document.querySelectorAll('.piece').forEach((el,i)=>{
   if(i<4)el.animate([{translate:'0'},{translate:(i%2?7:-7)+'px -3px'},{translate:'0'}],320)
  })
 }
 if(s.won)win()
 else if(dt>30&&auto)toast('Welcome back! +'+fmt(rounds*auto)+' decks')
 else if(s.best>k)toast('New best! '+s.best+' of 52')
  if(s.total!==before)paint()
}
buttons.forEach((b,i)=>b.onclick=()=>{
 tick()
 if(s.won)return win()
 const [price,n]=quote(i)
 if(!price)return
 if(price>s.balance)return toast(fmt(price-s.balance)+' more shuffles needed')
 s.balance-=price;s.lv[i]=n;toast(names[i]+' · '+fmt(output(i,n))+' decks / '+(i?'sec':'tap'));fx(570);paint();save()
})
$('bulk').onclick=()=>{max=!max;$('bulk').textContent=max?'Buy max':'Buy ×1';paint()}
$('sound').onclick=()=>{s.muted=!s.muted;if(s.muted)stopRiffle();fx(380);paint();save()}
function shuffle(){
 tick()
 if(s.won)return win()
 let gain=rates(s.lv)[0],k=s.best
 play(s,gain);s.taps++;paint();save();shuffleSound()
 if(s.won)return win()
 if(s.best>k)toast('New best! '+s.best+' of 52')
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 document.querySelectorAll('.piece').forEach((el,i)=>{
 const sign=i%2?1:-1
 el.animate([{transform:'none'},{transform:'translate('+sign*(i===4?17:34)+'px,-14px) rotate('+sign*6+'deg)'},{transform:'none'}],{duration:270})
 })
 let pop=document.createElement('span'),r=$('art').getBoundingClientRect()
 pop.className='pop';pop.textContent='+'+fmt(gain)
 pop.style.left=r.left+r.width*(.27+Math.random()*.46)+'px';pop.style.top=r.top+r.height*.42+'px'
 document.body.append(pop)
 pop.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -110px'}],650).onfinish=()=>pop.remove()
}
$('art').onclick=$('shuffle').onclick=shuffle
function show(title,body){
 $('title').textContent=title;$('content').innerHTML=body;dialog.showModal();dialog.scrollTop=0
}
$('closeDialog').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
$('help').onclick=()=>show('How to play','<p>Find a deck that matches the first random shuffle in all 52 positions. Each deck has a 1 in 52! chance, about 1 in 8.07 × 10⁶⁷.</p><p>Tap Shuffle to earn one shuffle per deck. Buy a Deck Rack to shuffle multiple decks per tap. Auto Dealers, Shuffle Bots and Deck Factories each shuffle independent batches every second, even while away.</p><p>Each machine upgrade multiplies its capacity by ten. Green means affordable. Buy max purchases every level you can afford for the machine you tap.</p><p>Best Match remembers the closest deck. Green marks matching positions. Every new deck starts fresh.</p><p>Large numbers use scientific notation. For example, 2.00e15 means 2 × 10¹⁵. Progress saves in this browser.</p>')
function compare(){
 function grid(deck){return '<div class="grid">'+deck.map((c,i)=>`<b class="${c===s.target[i]?'match':''}" style="color:${c<26?'#cc322c':'#201e1b'}">${'A23456789TJQK'[c%13].replace('T','10')}<br>${'♥♦♠♣'[Math.floor(c/13)]}</b>`).join('')+'</div>'}
 show('Best Match','<p>Original shuffle</p>'+grid(s.target)+(s.deck.length?'<p>Closest deck · '+s.best+' / 52</p>'+grid(s.deck)+'<p>Green cards match the original order. Each new deck gets a fresh attempt.</p>':'<p>Shuffle your first deck to compare.</p>'))
}
$('inspect').onclick=compare
document.querySelector('.progress').onclick=e=>{if(!e.target.closest('button'))compare()}
const stats=()=>'<p>Lifetime shuffles · '+fmt(s.total)+'<br>Manual taps · '+s.taps.toLocaleString()+'<br>Elapsed · '+Math.floor(s.elapsed/3600)+'h '+Math.floor(s.elapsed/60%60)+'m</p>'
function reset(){
 show('Start over?','<p>This erases your run and draws a new original order.</p><button class="action" id="confirm">Erase progress and restart</button>')
 $('confirm').onclick=()=>{s={...fresh(),muted:s.muted};carry=0;paint();save();dialog.close()}
}
$('settings').onclick=()=>{
 show('Settings',stats()+'<button class="action" id="toggle">Sound '+(s.muted?'off':'on')+'</button><button class="action" id="restart">Start over</button>')
 $('toggle').onclick=()=>{$('sound').click();$('settings').click()}
 $('restart').onclick=reset
}
function win(){
 paint();save()
 show('Road to 52!','<p>One of your decks matched all 52 positions! You did it!</p>'+stats()+'<button class="action" id="see">See the match</button><button class="action" id="again">New deck</button>')
 $('see').onclick=compare;$('again').onclick=reset
}
tick();paint();save()
if(s.won&&!dialog.open)win()
setInterval(()=>{if(!document.hidden)tick()},250)
setInterval(()=>{if(!document.hidden)save()},3000)
document.onvisibilitychange=()=>{tick();save()}
window.onpagehide=()=>{tick();save()}
