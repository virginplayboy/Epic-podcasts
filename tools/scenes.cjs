// Build scalable artwork from the same geometry for both palettes.
const fs = require('node:fs')
const stops = colors => colors.map((color,i) =>
  `<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')
const suit = `
<defs>
<linearGradient id="cloth" x2=".18" y2="1">${stops(['#ffffff','#eef3f3','#99acb4','#395260','#102331','#061321'])}</linearGradient>
<linearGradient id="glass" x2=".8" y2=".6">${stops(['#aabfc9','#12212e','#02050a','#000308','#162534'])}</linearGradient>
<g id="leg">
 <path d="M0 0 Q29-11 64-5L112 2 112 30 54 30Q0 45 0 0" />
 ${Array.from({length:24},(_,i)=>`<path transform="translate(${12+i*4} ${Math.sin(i*1.7)*2})" d="M0 -3q-8 12 -3 30" stroke="#172732" stroke-opacity=".43" stroke-width="2" fill="none"/>`).join('')}
 <path d="M102 1L113-3Q132-29 139-12L127 34 103 30Z"/>
 <path d="M139-12Q148-6 130 35L121 34Z" fill="#071420"/>
</g>
</defs>
<g transform="translate(800 548) scale(-.404 .404) translate(-151 -87)" fill="url(#cloth)" stroke="#102030" stroke-width="1.2">
 <path d="M3 53L51 20 129 142 75 171Z" fill="#132937"/>
 <path d="M3 53L51 20 59 31 12 64Z M15 68L34 56 79 125 58 138Z"/>
 <use href="#leg" transform="translate(150 72) rotate(7)"/>
 <path d="M39 72Q34 52 81 39Q113 28 138 65L169 97 138 143Q73 169 39 72Z"/>
 <use href="#leg" transform="translate(130 104) rotate(13)"/>
 <path d="M30 51Q22 18 52 7Q88-5 100 32L102 58 59 72Z"/>
 <path d="M57 42Q60 12 88 15Q104 26 99 51L72 60Z" fill="url(#glass)" stroke="#56656a" stroke-width="4"/>
 <path d="M64 35Q71 17 87 18" fill="none" stroke="white" stroke-width="2"/>
 <path d="M37 31L53 28 60 48 44 52Z M88 60L120 46 141 71 106 87Z"/>
 <path d="M54 78Q64 108 90 102L151 82" stroke="#0c2131" stroke-width="31" fill="none" stroke-linecap="round"/>
 <path d="M54 75Q64 105 90 99L151 79" stroke="url(#cloth)" stroke-width="26" fill="none" stroke-linecap="round"/>
 ${Array.from({length:13},(_,i)=>`<path transform="translate(${83+i*4} ${87-i*1.25})" d="M0 0q8 3 7 21" fill="none" stroke-opacity=".55"/>`).join('')}
 <path d="M116 96L164 80 161 35 198 17 201 70 163 89Z" fill="url(#glass)"/>
 <path d="M161 35L198 17M116 96L164 80 201 70" stroke="#e3f8ff" fill="none" stroke-width="2"/>
</g>
</svg>\n`
for(const light of [false,true]){
  const suffix=light?'-light.svg':'.svg'
  const hero='assets/home-drift'+suffix
  const sky=fs.readFileSync(hero,'utf8').split('opacity="'+(light?'0.28':'0.45')+'"/>\n')[0]
  if(!sky.endsWith('fill="url(#dust)" ')) throw Error('Unexpected sky markup')
  fs.writeFileSync(hero,sky+'opacity="'+(light?'0.28':'0.45')+'"/>\n'+suit)
  const colors=light?['#5618ca','#7022ef','#933fff','#ae75ff','#d5c0ff']:['#e5cfff','#bf95ff','#914aff','#6116df','#39058b']
  const bands=[0,1,2,3,4].map(i=>{
    const radius=122+i*122
    return `<stop offset="${(radius-(i===4?96:61))/700}" stop-color="${colors[i]}"/><stop offset="${radius/700}" stop-color="${i===4?colors[i]:colors[i+1]}" stop-opacity="${i===4?0:.46}"/>`
  })
  fs.writeFileSync('assets/studio-orbits'+suffix,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
<radialGradient id="rings" gradientUnits="userSpaceOnUse" cx="1420" cy="455" r="700">
${bands.join('\n')}
</radialGradient>
<rect width="1600" height="900" fill="url(#rings)"/>
</svg>\n`)
}
