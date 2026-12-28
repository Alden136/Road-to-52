const icons={
sound:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
mute:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 10 5 5m0-5-5 5"/>',
settings:'<path d="M10 2h4l.7 2.5 2 .9 2.4-1.1 2 3.5-1.8 2v4.4l1.8 2-2 3.5-2.4-1.1-2 .9L14 22h-4l-.7-2.5-2-.9-2.4 1.1-2-3.5 1.8-2V9.8l-1.8-2 2-3.5 2.4 1.1 2-.9z"/><circle cx="12" cy="12" r="3.3"/>',
shuffle:'<path d="M2 6h3c6 0 8 12 14 12h3m-4-4 4 4-4 4M2 18h3q2 0 4-3M15 8q2-2 4-2h3m-4 4 4-4-4-4"/>',
tap:'<path fill="#fff9e6" stroke-width="1.6" d="M9 20 4 14q-1-3 2-2l3 2V5a1.6 1.6 0 0 1 3.2 0v6q1-3 3-1 2-1 3 1 3-1 3 3l-2 7H10z"/><path stroke-width="1.6" d="m5 3 1 1M3 8h2m11-5-1 1m2 4h2"/>',
auto:'<circle cx="12" cy="14" r="8" fill="#fff9e6"/><path d="M10 2h4m-2 0v4m6 2 2-2M12 9v5l3 1"/>',
factory:'<path d="M2 21V4h4l1 9 7-5v5l8-5v13z" fill="#fff6d9" stroke-width="1.7"/><path d="M6 17h1m4 0h1m4 0h1"/>',
power:'<path stroke-width="1.6" fill="#ffda42" d="M14 1 3 14h8l-1 9L21 9h-8z"/>',
arrow:'<path d="m9 6 6 6-6 6"/>',
lock:'<rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.1"/>',
save:'<path d="m4 12 5 5L20 6"/>'
}
function icon(id){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>'}

// Cache the flow field so animation only needs palette lookups per pixel.
function marble(){
 const canvas=document.querySelector('#marble')
 const ctx=canvas.getContext('2d',{alpha:false})
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const w=canvas.width=innerWidth<780?380:620,h=canvas.height=420
 const frame=ctx.createImageData(w,h),pixels=new Uint32Array(frame.data.buffer)
 const phase=new Int32Array(w*h),ring=new Uint16Array(w*h)
 const shifts=new Int32Array(1024)
 const colors=['171845','4933b6','1765ff','12cef9','8cfbf4','0aaecf','1042ac','21134f',
  '7b1bb5','fc318d','fa3344','ff853d','ffd579','ff513e','ce165c','431775']
 const palette=new Uint32Array(4096),bytes=new Uint8ClampedArray(palette.buffer)
 for(let i=0;i<4096;i++){
  const n=i>>8,t=(i%256)/256
  for(let c=0;c<3;c++){
   const channel=k=>parseInt(colors[k%16].slice(c*2,c*2+2),16)
   bytes[4*i+c]=(channel(n)*(1-t)+channel(n+1)*t)*.89
  }
  bytes[4*i+3]=255
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const p=j*w+i
  let x=(i/w-.46)*3.4,y=(j/h-.48)*2.6
  const radius=Math.hypot(x,y)
  for(let k=1;k<=4;k++){
   x+=.14/k*Math.sin(k*3*y+1.4*k)
   y+=.13/k*Math.cos(k*3*x+k*.72)
  }
  const r=Math.hypot(x,y),a=Math.atan2(y,x)+3.8*Math.exp(-r*r*.9)
  const ripple=.37*Math.sin(4*a+6*r)+.19*Math.sin(7*a-3*r)+.1*Math.cos(10*a+8*r)
  phase[p]=(2*a-1.8*r+ripple)*4096/(2*Math.PI)
  ring[p]=Math.min(1023,Math.floor((r+radius)*195))
 }
 function draw(t){
  if(t>=1)t=0
  for(let i=0;i<shifts.length;i++){
   const r=i/390
   shifts[i]=t*285+280*Math.sin(t*.42+r*3)+100*Math.sin(t*.65-r*5)
  }
  for(let i=0;i<pixels.length;i++)pixels[i]=palette[(phase[i]+shifts[ring[i]])&4095]
  ctx.putImageData(frame,0,0)
 }
 let ticket,last=0,time=0
 function animate(now){
  if(now-last>=32){
   time+=Math.min(80,now-last)/1000
   last=now
   draw(time)
  }
  ticket=requestAnimationFrame(animate)
 }
 function sync(){
  cancelAnimationFrame(ticket)
  if(document.hidden||reduced.matches)return
  last=performance.now()
  ticket=requestAnimationFrame(animate)
 }
 draw(0)
 reduced.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 sync()
}
marble()
const spade='M-2-18h4v3h3v3h3v3h3v3h3v3h3v4h2v8h-2v3h-3v2H6v-2H3v4h2v3h3v2H-8v-2h3v-3h2v-4h-3v2h-8v-2h-3V9h-2V1h2v-4h3v-3h3v-3h3v-3h3v-3h3Z'
// Project the long axis of each card into vertical strips so that its
// inside edge can flex while the outside edge stays on the table.
function createDeck(){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=492
 canvas.style.cssText='width:100%;height:100%;object-fit:contain;pointer-events:none'
 document.querySelector('#art').replaceChildren(canvas)
 const ctx=canvas.getContext('2d')
 const back=document.createElement('canvas')
 back.width=336;back.height=224
 const b=back.getContext('2d')
 b.scale(2,2)
 function box(x,y,w,h,color){b.fillStyle=color;b.fillRect(x,y,w,h)}
 box(0,0,168,112,'#fff7d8')
 box(5,5,158,102,'#112650')
 box(7,7,154,98,'#387cd7')
 box(9,9,150,94,'#16377f')
 for(let x=10;x<160;x+=10)for(let y=11;y<106;y+=10){
  b.fillStyle='#2857b1'
  b.fill(new Path2D(`M${x} ${y}l4 4 -4 4 -4 -4Z`))
  box(x-1,y+3,2,2,'#74cfff')
 }
 for(const [x,y] of [[19,18],[149,18],[19,94],[149,94]]){
  box(x-2,y-6,4,12,'#ffd05b');box(x-6,y-2,12,4,'#ffd05b')
 }
 b.translate(84,56)
 for(const [w,h,color] of [[72,50,'#ffe28c'],[68,47,'#102554'],[62,43,'#568fff'],[59,41,'#132e70']]){
  b.fillStyle=color
  b.fill(new Path2D(`M0 -${h} L${w} 0 0 ${h} -${w} 0Z`))
 }
 b.scale(1.43,1.43)
 b.fillStyle='#fff5da';b.fill(new Path2D(spade))
 b.fillStyle='#183b7c';b.fill(new Path2D('M0-11L2-4 8-2 2 0 0 7 -2 0 -8-2 -2-4Z'))
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 const pulse=(x,a,b,c,d)=>ease((x-a)/(b-a))*(1-ease((x-c)/(d-c)))
 function draw(t){
  if(t>=1)t=0
  ctx.setTransform(3,0,0,3,384,246)
  ctx.clearRect(-128,-82,256,164)
  const split=pulse(t,0,.23,.7,.97)
  const open=pulse(t,.02,.24,.25,.54)
  const bridge=pulse(t,.63,.79,.79,.96)
  const scale=1-.36*pulse(t,0,.22,.73,1)
  const tilt=1-split
  ctx.fillStyle='#08112680'
  ctx.beginPath();ctx.ellipse(0,46,82+25*split,12,0,0,Math.PI*2);ctx.fill()
  for(const [x,y,r] of [[-99,-41,7],[94,-58,5],[-108,22,3],[104,29,8],[-79,60,4],[73,52,3]]){
   ctx.save();ctx.translate(x,y);ctx.scale(r/8,r/8)
   ctx.fillStyle=r>4?'#ffda64':'#fffeed'
   ctx.fill(new Path2D('M-1-8h2v5h2v2h4v2H3v2H1v5h-2V3h-2V1h-4v-2h4v-2h2Z'))
   ctx.restore()
  }
  ctx.translate(0,15+split*4)
  ctx.scale(scale,scale)
  ctx.transform(1,-.16*tilt,.24*tilt,.77,0,0)
  ctx.lineJoin='round'
  // Split into two contiguous packets, then release alternating cards.
  for(let layer=0;layer<52;layer++){
   const interleave=t>=.23
   const side=interleave?(layer%2?1:-1):(layer>=26?1:-1)
   const i=interleave?Math.floor(layer/2):layer%26
   const release=ease((t-.25-i*.014-(side>0?.007:0))/.085)
   const amount=interleave?release:ease(t/.23)
   const height=interleave?i+(layer-i)*amount:layer+(i-layer)*amount
   const lift=side>0?14*pulse(t,0,.09,.09,.23):0
   const flex=42*(interleave?1-release:open)
   const x=side*(split*69+open*17)
   const y=-height*.73-lift
   const bend=u=>-flex*((1-side*u)/2)**3-bridge*29*(1-((84*u+x)/(84+Math.abs(x)))**2)
   const strips=flex||bridge?16:1
   const point=(u,v)=>[x+u*84,y+v+bend(u)]
   ctx.beginPath()
   ctx.moveTo(...point(-1,-54))
   for(let k=1;k<=strips;k++)ctx.lineTo(...point(2*k/strips-1,-54))
   ctx.lineTo(...point(1,54))
   for(let k=strips-1;k>=0;k--)ctx.lineTo(...point(2*k/strips-1,54))
   ctx.closePath()
   ctx.lineWidth=layer===0?5:layer%5===0?1.3:.35
   ctx.strokeStyle=layer%5===0?'#101b36':'#9999a8';ctx.stroke()
   ctx.fillStyle=layer%5===0?'#a5a4bb':layer%2?'#fff4d9':'#ddd8cc'
   ctx.fill()
   if(i!==25&&!(interleave&&release>0&&release<1))continue
   for(let k=0;k<strips;k++){
    const u=2*k/strips-1,w=168/strips,h=bend(u)
    ctx.save()
    ctx.transform(1,(bend(u+2/strips)-h)/w,0,1,x+84*u,y-54+h)
    ctx.drawImage(back,k*336/strips,0,336/strips,224,0,0,w+.25,108)
    ctx.restore()
   }
  }
 }
 let active=false,queued=false
 function shuffleDeck(manual=true){
  if(motion.matches||document.hidden)return
  if(active){if(manual)queued=true;return}
  active=true
  const start=performance.now()
  function frame(now){
   const t=motion.matches?1:Math.min(1,(now-start)/(manual?580:720))
   draw(t)
   if(t<1)requestAnimationFrame(frame)
   else{
    active=false
    if(queued){queued=false;shuffleDeck()}
   }
  }
  requestAnimationFrame(frame)
 }
 draw(0)
 return shuffleDeck
}
const animateDeck=createDeck()
