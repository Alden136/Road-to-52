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
const heart='M-17-10h3v-3h10v3h3v3h2v-3h3v-3h10v3h3V1h-3v3h-3v3h-3v3H5v3H2v3h-4v-3h-3v-3h-3V7h-3V4h-3V1h-3Z'
const diamond='M-2-17h4v4h3v4h3v4h3v3h3v4h-3v3H8v4H5v4H2v4h-4v-4h-3V9h-3V5h-3V2h-3v-4h3v-3h3v-4h3v-4h3Z'
const outline='M-32-105h64v2h3v3h2V-6h-2v3h-3v2h-64v-2h-3v-3h-2v-94h2v-3h3Z'
function card(angle,rank,suit){
 const corner=`<text y="-88" text-anchor="middle" font-size="21">${rank}</text><path transform="translate(0 -81) scale(.28)" d="${suit}"/>`
 const offset=angle>0?27:-27
 return `<g transform="translate(128 132) rotate(${angle}) translate(0 ${angle?3:0})"><g class="piece">
 <path d="${outline}" fill="#101b26" stroke="#111d29" stroke-width="3" transform="translate(0 4)"/>
 <path d="${outline}" fill="#c5bfb0" stroke="#182639" stroke-width="2"/>
 <path d="${outline}" fill="#fff8e5" transform="translate(0 -2)"/>
 ${rank?`<g fill="${angle?'#ee334e':'#1d2639'}">
 <g transform="translate(${offset} 0)">${corner}</g><g transform="rotate(180 0 -54) translate(${offset} 0)">${corner}</g>
 <path d="${suit}" transform="translate(0 -55) scale(${angle ? .81 : 1.22})"/>
 ${angle?'':'<path fill="#fff6cc" d="M-1-67h2v7h3v3h6v2H4v3H1v7h-2v-7h-3v-3h-6v-2h6v-3h3Z"/>'}</g>`:
 '<rect x="-33" y="-103" width="66" height="97" rx="2" fill="url(#weave)" stroke="#283670" stroke-width="2"/>'}
 </g></g>`
}
const glint='<path d="M-1-8h2v5h2v2h4v2H3v2H1v5h-2V3h-2V1h-4v-2h4v-2h2Z"/>'
document.querySelector('#art').innerHTML=`<svg viewBox="0 0 256 164" aria-hidden="true">
<defs><pattern id="weave" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#17409a"/><path d="M0 5 5 0l5 5-5 5Z" stroke="#60c1ff" fill="none"/><rect x="4" y="4" width="2" height="2" fill="#ffedb9"/></pattern></defs>
<g shape-rendering="crispEdges">
${card(-46)}${card(46)}${card(-24,'Q',diamond)}${card(24,'K',heart)}${card(0,'A',spade)}
${[[31,47,1],[58,19,.52],[194,25,.93],[225,49,.55],[37,128,.68],[215,118,1],[199,141,.4],[17,111,.34]].map(([x,y,k],i)=>`<g fill="${i%2?'#fffceb':'#ffcf52'}" transform="translate(${x} ${y}) scale(${k})">${glint}</g>`).join('')}
</g></svg>`
