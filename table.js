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

// Draw the marbling once at pixel-art resolution.
function marble(){
 const canvas=document.querySelector('#marble')
 const w=canvas.width=660,h=canvas.height=510
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h)
 const palette=['121f25','162c37','174c74','097aca','52b4f4','086ab7','183448','15232a','352630','aa3538','f45147','ff9d88','ed5049','6c3033','18262c'].map(c=>c.match(/../g).map(x=>parseInt(x,16)))
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  let x=(i/w-.44)*3.6,y=(j/h-.47)*2.65
  const r=Math.hypot(x,y),a=2.9*Math.exp(-r*r*.85)
  let u=x*Math.cos(a)-y*Math.sin(a),v=x*Math.sin(a)+y*Math.cos(a)
  for(let k=1;k<=5;k++){
   u+=.33/k*Math.sin(k*3*v+1.4*k)
   v+=.26/k*Math.cos(k*3*u+k*.72)
  }
  const wave=2.1*u+1.2*v+1.7*Math.sin(2*v+u)+.42*Math.cos(5*u-3*v)
  const t=(7+4.3*Math.sin(wave)+1.5*Math.sin(2.5*wave)+1.1*Math.sin(5*wave))
  const n=Math.floor(t),f=t-n
  const light=.76+.1*Math.cos(13*wave)-.12*r+.04*Math.random()
  for(let c=0;c<3;c++)img.data[4*(j*w+i)+c]=light*((1-f)*palette[n][c]+f*palette[n+1][c])
  img.data[4*(j*w+i)+3]=255
 }
 ctx.putImageData(img,0,0)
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
