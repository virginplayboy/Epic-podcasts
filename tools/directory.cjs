// Run with node tools/directory.cjs after editing the directory or guide copy.
const fs = require('node:fs');
const origin = 'https://epicpodcast.show';
const source = fs.readFileSync('directory/index.html','utf8');
const cards = new Map([...source.replaceAll('<article hidden>', '<article>').matchAll(/<article>([\s\S]*?)<h2>(.*?)<\/h2>([\s\S]*?)<\/article>/g)].map(m=>[m[2],m[0]]));
const guides = [
  ['vc-podcasts','Venture capital podcasts','VC podcasts',
   'Which VC podcast should I start with?',
   'Start with a16z for a partner Q&A, 20VC for a CEO’s view of a technology bet, or BG2 for a debate about valuation. For a guest pitch, bring a decision you made before the outcome was obvious.',
   '/venture-capital/','Booking a guest for a VC podcast', [
    ['a16z Podcast','Ask two partners which deal split the room. Give each a minute to defend the other side.'],
    ['20VC','Make the open versus closed model debate concrete. Which part of your product would you never outsource?'],
    ['BG2 Pod','Put one valuation on screen. What would the company have to earn in five years to justify it?'],
    ['Sourcery','Use the office visit as a prompt. What could a visitor learn here that would never make the pitch deck?'],
    ['The Logan Bartlett Show','Take a familiar founding story and ask an early employee what the press left out.'],
    ['All-In','Try an offsite episode. Give every host one prediction from last year to revisit in front of the others.']
   ]],
  ['tech-podcasts','Tech podcasts','Tech podcasts',
   'How do you make an AI interview useful to a technical audience?',
   'Pair Training Data on scaling laws with Dwarkesh Podcast on breakthroughs. Ask the guest to name a prediction, the experiment that tested it and the result that changed their mind.',
   '/process/','Producing a technical interview',[
    ['Training Data','If compute stopped getting cheaper tomorrow, which experiment would still be worth running?'],
    ['Dwarkesh Podcast','Which result looked like noise at first? Ask for the moment the team realized it mattered.'],
    ['Latent Space','Walk through one task your team handed to an agent. Where does a human still have to intervene?'],
    ['Lightcone','Pitch a product demo with the first failed version left in. What did a real user do that the founders missed?'],
    ['Decoder','Put the strongest criticism of the product to its maker. Which part do they agree with?'],
    ['Silicon Valley Girl','Try a different guest for a technology story. Who taught the founder how to handle their first public failure?']
   ]],
  ['startup-podcasts','Startup and founder podcasts','Founder podcasts',
   'How do founders change the way a team works?',
   'Compare Brian Chesky steering Airbnb through a crisis with Boris Cherny describing how AI changes engineering work. Listen for the first routine each team had to give up.',
   '/founders/','Pitching a founder appearance',[
    ['Masters of Scale','What did you stop spending money on first? Ask what the team fought hardest to keep.'],
    ['Lenny’s Podcast','Which part of shipping software takes longer now that writing code takes less time?'],
    ['This Week in Startups','Bring a live growth problem with two possible fixes. Ask the host what they would test with the next $500.'],
    ['My First Million','Pick one business idea. Where would you look for evidence that people already pay to solve it?'],
    ['The Startup Ideas Podcast','Turn a brainstorm into a follow-up episode. Call the first three prospects and bring back their objections.'],
    ['The Diary of a CEO','Ask a first-time founder which skill they wish they had learned before hiring anyone.']
   ]],
  ['investor-podcasts','Investor podcasts','Investor podcasts',
   'Where can I hear how investors judge a business?',
   'Start with Jensen Huang on Acquired for an operator’s perspective, then Invest Like the Best for a stock picker’s perspective. Write down what made the business unusual and when an investor could first have spotted it.',
   '/process/','Planning an investor podcast',[
    ['Acquired','Which early decision at NVIDIA would have looked like a mistake to an outside investor?'],
    ['Invest Like the Best','Ask the investor to compare an outlier with a company that looked just as promising at the time.'],
    ['Founders','Read a historical decision through today’s lens. Which of Rockefeller’s habits would still give an operator an advantage?'],
    ['The Knowledge Project','When did reasoning from scratch lead you to a different answer than the rest of the market?'],
    ['The Tim Ferriss Show','Give two guests the same investment budget. What would each want to know before spending a dollar?'],
    ['Prof G Markets','Compare two businesses run by the same person. Which one deserved more capital, and which one got it?']
   ]]
];
const choices = [['','All shows'],['latest/','Latest'],['most-viewed/','Most viewed · 7 days'],['month/','Most viewed · 30 days'],...guides.map(([slug,,label])=>[slug+'/',label])];
const nav = `<details class="filters"><summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>Filters</summary><nav aria-label="Podcast filters">${choices.map(([path,label])=>'<a href="/directory/'+path+'">'+label+'</a>').join('')}</nav></details>`;
const used = new Set();
for(const [slug,title,label,question,answer,href,cta,items] of guides){
  const path = 'directory/'+slug+'/';
  const list = items.map(([name,prompt])=>{
    if(!cards.has(name)||used.has(name)) throw Error(name);
    used.add(name);
    return cards.get(name).replace('</article>','  <p>'+prompt+'</p>\n      </article>');
  });
  const data = {'@context':'https://schema.org','@type':'CollectionPage',url:origin+'/'+path,name:title,
    mainEntity:{'@type':'ItemList',itemListElement:list.map((card,i)=>({'@type':'ListItem',position:i+1,name:items[i][0],url:card.match(/href="([^"]+)"/)[1]}))}};
  const html = source.slice(0,source.indexOf('<main'))
    .replace('<title>Tech, Startup and VC Podcast Directory | Epic Podcast</title>','<title>'+title+' | Six listening picks from Epic Podcast</title>')
    .replace(/<meta name="description"[^>]+>/,'<meta name="description" content="'+answer+'">')
    .replace(origin+'/directory/',origin+'/'+path)
    .replace('</head>','<script type="application/ld+json">'+JSON.stringify(data)+'</script></head>');
  fs.mkdirSync(path,{recursive:true});
  fs.writeFileSync(path+'index.html',html+`<main class="wrap library guide">
  <div class="library-tools"><a href="/directory/">Podcast directory</a>${nav}</div>
  <script src="/assets/filters.js" defer></script>
  <h1>${title}</h1>
  <h2>${question}</h2>
  <p>${answer}</p>
  <div class="show-grid">${list.join('\n')}</div>
  <nav class="guide-links"><a href="${href}">${cta}</a></nav>
</main>\n`+source.slice(source.indexOf('<footer')));
}
if(cards.size!==Object.keys(require('./channels.json')).length) throw Error('Check directory roster');
fs.writeFileSync('directory/index.html',source.replace(/<!-- filters -->|<details class="filters">.*?<\/details>/,nav));
const pages=['','careers/','careers/video-editor/','careers/project-manager/','process/','clipping/','distribution/','founders/','venture-capital/','case-studies/','case-studies/euvc/','about/','connect/','directory/','directory/latest/','directory/most-viewed/','directory/month/',...guides.map(([slug])=>'directory/'+slug+'/')];
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>'  <url><loc>'+origin+'/'+p+'</loc></url>').join('\n')+'\n</urlset>\n');
