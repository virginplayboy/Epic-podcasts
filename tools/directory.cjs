// Run with node tools/directory.cjs after editing the directory or guide copy.
const fs = require('node:fs');
const origin = 'https://epicpodcast.show';
const source = fs.readFileSync('directory/index.html','utf8');
const cards = new Map([...source.replaceAll('<article hidden>', '<article>').matchAll(/<article>([\s\S]*?)<h2>(.*?)<\/h2>([\s\S]*?)<\/article>/g)].map(m=>[m[2],m[0]]));
const guides = [
  ['vc-podcasts','Venture capital podcasts','VC podcasts',
   'Start with a16z for a partner Q&A, 20VC for a CEO’s view of a technology bet, or BG2 for a debate about valuation. For a guest pitch, bring a decision you made before the outcome was obvious.',
   '/venture-capital/','Booking a guest for a VC podcast', [
    'a16z Podcast',
    '20VC',
    'BG2 Pod',
    'Sourcery',
    'The Logan Bartlett Show',
    'All-In'
   ]],
  ['tech-podcasts','Tech podcasts','Tech podcasts',
   'Pair Training Data on scaling laws with Dwarkesh Podcast on breakthroughs. Ask the guest to name a prediction, the experiment that tested it and the result that changed their mind.',
   '/process/','Producing a technical interview',[
    'Training Data',
    'Dwarkesh Podcast',
    'Latent Space',
    'Lightcone',
    'Decoder',
    'Silicon Valley Girl'
   ]],
  ['startup-podcasts','Startup and founder podcasts','Founder podcasts',
   'Compare Brian Chesky steering Airbnb through a crisis with Boris Cherny describing how AI changes engineering work. Listen for the first routine each team had to give up.',
   '/founders/','Pitching a founder appearance',[
    'Masters of Scale',
    'Lenny’s Podcast',
    'This Week in Startups',
    'My First Million',
    'The Startup Ideas Podcast',
    'The Diary of a CEO'
   ]],
  ['investor-podcasts','Investor podcasts','Investor podcasts',
   'Start with Jensen Huang on Acquired for an operator’s perspective, then Invest Like the Best for a stock picker’s perspective. Write down what made the business unusual and when an investor could first have spotted it.',
   '/process/','Planning an investor podcast',[
    'Acquired',
    'Invest Like the Best',
    'Founders',
    'The Knowledge Project',
    'The Tim Ferriss Show',
    'Prof G Markets'
   ]]
];
const choices = [['','All shows'],['latest/','Latest'],['most-viewed/','Most viewed · 7 days'],['month/','Most viewed · 30 days'],...guides.map(([slug,,label])=>[slug+'/',label])];
const trigger = `<button type="button" class="filter-toggle" aria-expanded="false" aria-controls="filter-options">Filters<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></button>`;
const nav = `<div id="filter-options" inert><nav aria-label="Podcast filters">${choices.map(([path,label])=>'<a href="/directory/'+path+'">'+label+'</a>').join('')}</nav></div>`;
const used = new Set();
for(const [slug,title,label,answer,href,cta,items] of guides){
  const path = 'directory/'+slug+'/';
  const list = items.map(name=>{
    if(!cards.has(name)||used.has(name)) throw Error(name);
    used.add(name);
    return cards.get(name);
  });
  const data = {'@context':'https://schema.org','@type':'CollectionPage',url:origin+'/'+path,name:title,
    mainEntity:{'@type':'ItemList',itemListElement:list.map((card,i)=>({'@type':'ListItem',position:i+1,name:items[i],url:card.match(/href="([^"]+)"/)[1]}))}};
  const html = source.slice(0,source.indexOf('<main'))
    .replace('<title>Tech, Startup and VC Podcast Directory | Epic Podcast</title>','<title>'+title+' | Six listening picks from Epic Podcast</title>')
    .replace(/<meta name="description"[^>]+>/,'<meta name="description" content="'+answer+'">')
    .replace(origin+'/directory/',origin+'/'+path)
    .replace('</head>','<script type="application/ld+json">'+JSON.stringify(data)+'</script></head>');
  fs.mkdirSync(path,{recursive:true});
  fs.writeFileSync(path+'index.html',html+`<main class="wrap library guide">
  <h1>${title}</h1>
  <div class="library-tools">${trigger}</div>
  ${nav}
  <script src="/assets/filters.js?v=37" defer></script>
  <div class="show-grid">${list.join('\n')}</div>
  <nav class="guide-links"><a href="${href}">${cta}</a></nav>
</main>\n`+source.slice(source.indexOf('<footer')));
}
if(cards.size!==Object.keys(require('./channels.json')).length) throw Error('Check directory roster');
fs.writeFileSync('directory/index.html',source
  .replace(/<!-- filters -->|<button type="button" class="filter-toggle".*?<\/button>/,trigger)
  .replace(/<!-- options -->|<div id="filter-options".*?<\/div>/,nav));
const pages=['','careers/','careers/video-editor/','careers/project-manager/','process/','clipping/','distribution/','founders/','venture-capital/','case-studies/','case-studies/euvc/','about/','connect/','directory/','directory/latest/','directory/most-viewed/','directory/month/',...guides.map(([slug])=>'directory/'+slug+'/')];
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>'  <url><loc>'+origin+'/'+p+'</loc></url>').join('\n')+'\n</urlset>\n');
