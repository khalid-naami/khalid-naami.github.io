import fs from 'fs';import path from 'path';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const sm=fs.readFileSync('dist/sitemap.xml','utf8');const locs=[...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
const titles=new Map();const issues=[];
for(const u of locs){const p=u==='/'?'dist/index.html':path.join('dist',u,'index.html');if(!fs.existsSync(p)){issues.push([u,'no file']);continue}
 const s=fs.readFileSync(p,'utf8');
 const t=(s.match(/<title>(.*?)<\/title>/s)||[])[1];const d=(s.match(/<meta name="description" content="([^"]*)"/)||[])[1];
 const c=(s.match(/<link rel="canonical" href="([^"]*)"/)||[])[1];
 if(!t)issues.push([u,'no title']);else{if(t.length>70)issues.push([u,'title long '+t.length]);titles.set(t,(titles.get(t)||[]).concat(u))}
 if(!d)issues.push([u,'no description']);else if(d.length<50||d.length>170)issues.push([u,'desc len '+d.length]);
 if(!c)issues.push([u,'no canonical']);else if(new URL(c).pathname.replace(/\/$/,'')!==u.replace(/\/$/,''))issues.push([u,'canonical mismatch '+c]);
 if(!/og:image/.test(s))issues.push([u,'no og:image']);
 if(!/<h1[\s>]/.test(s))issues.push([u,'no h1 in static html']);
 if(/googletagmanager|adsbygoogle|gtag\(/.test(s))issues.push([u,'tracker']);}
for(const [t,us] of titles)if(us.length>1)issues.push([us.join(','),'dup title: '+t]);
console.log(issues.length);issues.forEach(i=>console.log(i.join(' | ')));
