const fs = require('node:fs')
const astronaut = fs.readFileSync('assets/eva.webp').toString('base64')
for(const light of [false,true]){
  const suffix=light?'-light.svg':'.svg'
  const hero='assets/home-drift'+suffix
  const sky=fs.readFileSync(hero,'utf8').match(/^[\s\S]*?fill="url\(#dust\)"[^>]+>/)[0]
  fs.writeFileSync(hero,sky+`
<image x="777" y="514" width="46" height="69" href="data:image/webp;base64,${astronaut}"/>
</svg>\n`)
  const [base,body,peak]=light?['#b98aff','#7830f7','#5021ac']:['#4305a4','#7520ff','#ecd5ff']
  fs.writeFileSync('assets/studio-orbits'+suffix,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
<defs>
  <radialGradient id="air">
    <stop stop-color="${base}"/>
    <stop offset=".48" stop-color="${base}" stop-opacity=".62"/>
    <stop offset="1" stop-color="${base}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="crest">
    <stop stop-color="${body}" stop-opacity="0"/>
    <stop offset=".24" stop-color="${body}"/>
    <stop offset=".5" stop-color="${peak}"/>
    <stop offset=".76" stop-color="${body}"/>
    <stop offset="1" stop-color="${body}" stop-opacity="0"/>
  </linearGradient>
  <filter id="soft" x="-50%" width="200%" y="-200%" height="500%"><feGaussianBlur stdDeviation="38"/></filter>
</defs>
<ellipse cx="1240" cy="640" rx="650" ry="610" fill="url(#air)"/>
<g fill="none" stroke="url(#crest)" filter="url(#soft)">
  <path d="M730 700 Q1240 38 1750 700" stroke-width="105"/>
  <path d="M875 666 Q1240 348 1605 666" stroke-width="114" opacity=".8"/>
</g>
</svg>\n`)
}
