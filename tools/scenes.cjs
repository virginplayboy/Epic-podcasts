const fs = require('node:fs')
const astronaut = fs.readFileSync('assets/eva.webp').toString('base64')
for(const light of [false,true]){
  const suffix=light?'-light.svg':'.svg'
  const hero='assets/home-drift'+suffix
  const sky=fs.readFileSync(hero,'utf8').match(/^[\s\S]*?fill="url\(#dust\)"[^>]+>/)[0].replaceAll(" 604 "," 560 ").replaceAll("Q800 511","Q800 577")
  fs.writeFileSync(hero,sky+`
<image transform="rotate(45 800 548.5)" x="754" y="479.5" width="92" height="138" href="data:image/webp;base64,${astronaut}"/>
</svg>\n`)
}
