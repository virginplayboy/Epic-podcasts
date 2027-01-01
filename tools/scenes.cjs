const fs = require('node:fs')
const astronaut = fs.readFileSync('assets/eva.webp').toString('base64')
for(const light of [false,true]){
  const suffix=light?'-light.svg':'.svg'
  const hero='assets/home-drift'+suffix
  const sky=fs.readFileSync(hero,'utf8').match(/^[\s\S]*?fill="url\(#dust\)"[^>]+>/)[0]
  fs.writeFileSync(hero,sky+`
<image transform="rotate(18 800 548.5)" x="777" y="514" width="46" height="69" href="data:image/webp;base64,${astronaut}"/>
</svg>\n`)
}
