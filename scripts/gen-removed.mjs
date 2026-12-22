import {execSync} from 'child_process';import fs from 'fs';
const out=execSync('git log --diff-filter=D --name-only --pretty=format:@@%H -- blog',{maxBuffer:1e8}).toString();
const slugs=new Set();let h;
for(const l of out.split(/\r?\n/)){if(l.startsWith('@@')){h=l.slice(2);continue}if(!/^blog\/.*\.mdx?$/.test(l))continue;
 let s;try{s=execSync(`git show ${h}^:${l}`,{maxBuffer:1e8,stdio:['ignore','pipe','ignore']}).toString()}catch{s=''}
 const m=s.match(/^slug:\s*['"]?([^'"\r\n]+)['"]?\s*$/m);
 let slug=m?m[1].trim().replace(/^\/?(blog\/)?/,''):l.replace(/^blog\//,'').replace(/^\d{4}-\d{2}-\d{2}-/,'').replace(/\.mdx?$/,'');
 slugs.add(slug);
 const d=l.match(/blog\/(\d{4})-(\d{2})-(\d{2})-(.*)\.mdx?$/);if(d&&!m)slugs.add(`${d[1]}/${d[2]}/${d[3]}/${d[4]}`);}
const cur=new Set(fs.readdirSync('blog').filter(f=>/\.mdx?$/.test(f)).map(f=>f.replace(/^\d{4}-\d{2}-\d{2}-/,'').replace(/\.mdx?$/,'')));
const r=[...slugs].filter(s=>!cur.has(s)).sort();
fs.writeFileSync('scripts/removed-posts.json',JSON.stringify(r,null,1));console.log(r.length);
