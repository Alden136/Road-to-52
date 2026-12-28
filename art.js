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
const ink='#201e1b',cream='#fff9e7',red='#f65242'
function card(angle,rank,suit){
 const corner='<text x="-66" y="-164" font-size="30">'+rank+'</text><text x="-66" y="-140" font-family="serif" font-size="27">'+suit+'</text>'
 return `<g transform="translate(240 243) rotate(${angle})"><g class="piece">
 <rect x="-82" y="-201" width="166" height="226" rx="15" fill="${ink}" stroke="${ink}" stroke-width="5"/>
 <rect x="-83" y="-208" width="166" height="226" rx="15" fill="${cream}" stroke="${ink}" stroke-width="4"/>
 ${rank?`<g text-anchor="middle" fill="${angle?red:ink}">${angle>0?'<g transform="translate(132 0)">'+corner+'</g>':corner}<g transform="rotate(180 0 -95)">${corner}</g>${angle?`<text font-size="128" y="-54" font-family="serif">${suit}</text>`:face}</g>`:
 '<rect x="-75" y="-200" width="150" height="210" rx="9" fill="url(#cross)" stroke="#cf352b" stroke-width="2"/>'}
 </g></g>`
}
const face=`<g transform="translate(0 -101)">
<path d="M0-66C-14-41-59-26-59 8A32 32 0 0 0-6 32Q-7 49-24 61H24Q8 50 6 32A32 32 0 0 0 59 8C59-24 17-44 0-66"/>
<g fill="${cream}"><ellipse cx="-14" cy="-11" rx="5" ry="13"/><ellipse cx="14" cy="-11" rx="5" ry="13"/>
<path d="M-25 7Q0 17 25 7Q2 51-25 7"/></g>
<path d="M-12 21Q0 15 12 21Q0 32-12 21" fill="${red}"/>
<g fill="none" stroke="${cream}" stroke-width="3" stroke-linecap="round"><path d="M-31 11q2-6 9-6M31 11q-2-6-9-6"/></g>
<g fill="${red}"><ellipse cx="-37" cy="2" rx="7" ry="4"/><ellipse cx="37" cy="2" rx="7" ry="4"/></g></g>`
const star='<path d="M0-24Q3-3 18 0Q3 3 0 24Q-3 3-18 0Q-3-3 0-24" fill="#ffda43" stroke="#201e1b" stroke-width="2.6"/>'
document.querySelector('#art').innerHTML=`<svg viewBox="0 0 480 322" aria-hidden="true">
<defs><pattern id="cross" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${red}"/><path d="M0 10 10 0l10 10-10 10Z" fill="none" stroke="#ffb486" stroke-width="1.6"/><circle cx="10" cy="10" r="2" fill="${cream}"/></pattern></defs>
<ellipse cx="240" cy="282" rx="167" ry="15" fill="#09372c" opacity=".46"/>
${card(-40)}${card(40)}${card(-21,'K','♥')}${card(21,'Q','♦')}${card(0,'A','♠')}
${[[77,60,1],[44,96,.5],[411,63,.65],[446,105,1],[65,247,.64],[402,259,.88]].map(([x,y,z])=>`<g transform="translate(${x} ${y}) scale(${z})">${star}</g>`).join('')}
<path stroke="${cream}" stroke-width="5" stroke-linecap="round" d="m17 165 21 8m-15 21 12-2m409-13 24-8m-25 26 14 3"/>
</svg>`
