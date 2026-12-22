import fs from 'fs';import path from 'path';
const D='dist';const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk(D);const htmls=files.filter(f=>f.endsWith('.html'));
const exists=u=>{u=decodeURIComponent(u.split('#')[0].split('?')[0]);if(!u)return true;const p=path.join(D,u);return fs.existsSync(p)&&(fs.statSync(p).isFile()||fs.existsSync(path.join(p,'index.html')))||fs.existsSync(p+'.html')};
const sm=fs.readFileSync(D+'/sitemap.xml','utf8');const locs=[...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const bad=[];
for(const l of locs){const u=new URL(l).pathname;if(!exists(u))bad.push(['SITEMAP-MISSING',l]);}
const set=new Set(locs.map(l=>new URL(l).pathname.replace(/\/$/,'')));
const dup=locs.length-new Set(locs).size;
const notIdx=[];
for(const h of htmls){const rel='/'+path.relative(D,h).replace(/\\/g,'/').replace(/index\.html$/,'').replace(/\.html$/,'').replace(/\/$/,'');
 const s=fs.readFileSync(h,'utf8');
 if(/noindex/.test(s))continue;
 if(!set.has(rel)&&rel!==''&&!['/404'].includes(rel))notIdx.push(rel);
 for(const m of s.matchAll(/(?:href|src)="(\/[^"\/][^"]*)"/g)){if(!exists(m[1]))bad.push([rel||'/',m[1]]);}
}
const uniq=[...new Map(bad.map(b=>[b.join('|'),b])).values()];
console.log('sitemap urls',locs.length,'dups',dup);console.log('html not in sitemap',notIdx);console.log('broken',uniq.length);uniq.slice(0,60).forEach(b=>console.log(b.join('  ->  ')));
