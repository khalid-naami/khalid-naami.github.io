import fs from 'fs';import path from 'path';
const D='dist';
const exists=u=>{u=decodeURIComponent(u.split('#')[0].split('?')[0]).replace(/\/$/,'');if(!u)return true;const p=path.join(D,u);return fs.existsSync(p)&&(fs.statSync(p).isFile()||fs.existsSync(path.join(p,'index.html')))||fs.existsSync(p+'.html')};
const bad=new Map();
const scan=(name,s)=>{for(const m of s.matchAll(/(?:\]\(|href=\\?["'])(\/[^)"'\\\s]*)/g)){const u=m[1];if(u.startsWith('//'))continue;if(!exists(u))bad.set(name+' -> '+u,1)}
 for(const m of s.matchAll(/https?:\/\/(?:www\.)?khalidnaami\.com(\/[^)"'\\\s]*)/g)){if(!exists(m[1]))bad.set(name+' -> ABS '+m[1],1)}};
for(const f of fs.readdirSync('blog'))if(/\.mdx?$/.test(f))scan('blog/'+f,fs.readFileSync('blog/'+f,'utf8'));
for(const f of fs.readdirSync('src/pages'))if(/\.(md|mdx|tsx|jsx)$/.test(f))scan('pages/'+f,fs.readFileSync('src/pages/'+f,'utf8'));
for(const f of fs.readdirSync('src/components',{recursive:true}))if(/\.(tsx|jsx)$/.test(f))scan('comp/'+f,fs.readFileSync('src/components/'+f,'utf8'));
for(const f of ['src/shims/Layout.tsx','static/llms.txt','static/AGENTS.md','static/robots.txt'])scan(f,fs.readFileSync(f,'utf8'));
console.log([...bad.keys()].join('\n')||'none');
