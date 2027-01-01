// Run with node tools/directory.cjs after editing the directory or guide copy.
const fs = require('node:fs');
const origin = 'https://epicpodcast.show';
const source = fs.readFileSync('directory/index.html','utf8');
const cards = new Map([...source.replaceAll('<article hidden>', '<article>').matchAll(/<article>([\s\S]*?)<h2>(.*?)<\/h2>([\s\S]*?)<\/article>/g)].map(m=>[m[2],m[0]]));
const categories = require('./categories.json');
const guides = [
  ['vc-podcasts', 'Venture capital podcasts', 'VC podcasts', 'vc', '/venture-capital/', 'Booking a guest for a VC podcast'],
  ['startup-podcasts', 'Startup and founder podcasts', 'Founder podcasts', 'founder', '/founders/', 'Pitching a founder appearance'],
  ['tech-podcasts', 'Tech podcasts', 'Tech podcasts', 'tech', '/process/', 'Producing a technical interview'],
  ['investor-podcasts', 'Investor podcasts', 'Investor podcasts', 'investor', '/process/', 'Planning an investor podcast']
];
for (const name of cards.keys()) {
  if (!categories[name]?.length || !require('./channels.json')[name]) throw Error('Missing category or channel: '+name);
}
const featured = {
  founder: ['Founders', 'Lenny’s Podcast', 'Masters of Scale'],
  vc: ['a16z Podcast', '20VC', 'EUVC', 'Kleiner Perkins · Grit', 'The Full Ratchet', 'South Park Commons'],
  tech: ['Hard Fork', 'No Priors', 'Sources with Alex Heath'],
  investor: ['Invest Like the Best', 'Acquired', 'Business Breakdowns']
};
const choices = [['','All shows'],['latest/','Latest'],['most-viewed/','Most viewed · 7 days'],['month/','Most viewed · 30 days'],...guides.map(([slug,,label])=>[slug+'/',label])];
const trigger = `<button type="button" class="filter-toggle" aria-expanded="false" aria-controls="filter-options">Filters<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></button>`;
const nav = `<div id="filter-options" inert><nav aria-label="Podcast filters">${choices.map(([path,label])=>'<a href="/directory/'+path+'">'+label+'</a>').join('')}</nav></div>`;
for(const [slug,title,label,tag,href,cta] of guides){
  const path = 'directory/'+slug+'/';
  const matching = Object.keys(categories).filter(name=>categories[name].includes(tag));
  const items = [...new Set([...featured[tag], ...matching])].filter(name=>matching.includes(name));
  const list = items.map(name=>{
    if(!cards.has(name)) throw Error('Missing show: '+name);
    return cards.get(name);
  });
  const answer = 'Browse '+title.toLowerCase()+' including '+items.slice(0,3).join(', ')+'. Watch interviews and search by show or guest.';
  const data = {'@context':'https://schema.org','@type':'CollectionPage',url:origin+'/'+path,name:title,
    mainEntity:{'@type':'ItemList',itemListElement:list.map((card,i)=>({'@type':'ListItem',position:i+1,name:items[i],url:card.match(/href="([^"]+)"/)[1]}))}};
  const html = source.slice(0,source.indexOf('<main'))
    .replace('<title>Tech, Startup and VC Podcast Directory | Epic Podcast</title>','<title>'+title+' | Epic Podcast Directory</title>')
    .replace(/<meta name="description"[^>]+>/,'<meta name="description" content="'+answer+'">')
    .replace(origin+'/directory/',origin+'/'+path)
    .replace('</head>','<script type="application/ld+json">'+JSON.stringify(data)+'</script></head>');
  fs.mkdirSync(path,{recursive:true});
  fs.writeFileSync(path+'index.html',html+`<main class="wrap library category">
  <h1>${title}</h1>
  <div class="library-tools">${trigger}
    ${source.match(/<label class="library-search">[\s\S]*?<\/label>/)[0]}
  </div>
  ${nav}
  <script src="/assets/filters.js?v=37" defer></script>
  <div class="show-grid">${list.join('\n')}</div>
  <p id="no-shows" hidden role="status">No matching shows.</p>
  <script src="/assets/category.js" defer></script>
  <nav class="guide-links"><a href="${href}">${cta}</a></nav>
</main>\n`+source.slice(source.indexOf('<footer')));
}
if(cards.size!==Object.keys(require('./channels.json')).length) throw Error('Check directory roster');
fs.writeFileSync('directory/index.html',source
  .replace(/<!-- filters -->|<button type="button" class="filter-toggle".*?<\/button>/,trigger)
  .replace(/<!-- options -->|<div id="filter-options".*?<\/div>/,nav));
const pages=['','careers/','careers/video-editor/','careers/project-manager/','process/','clipping/','distribution/','founders/','venture-capital/','case-studies/','case-studies/euvc/','about/','connect/','directory/','directory/latest/','directory/most-viewed/','directory/month/',...guides.map(([slug])=>'directory/'+slug+'/')];
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>'  <url><loc>'+origin+'/'+p+'</loc></url>').join('\n')+'\n</urlset>\n');
