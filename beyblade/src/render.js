// render.js <outDir> [workers]  |  render.js --sheet <out.png> t1 t2 ...  (contact sheet for checking)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const a=process.argv.slice(2),b=await chromium.launch(),url='file://'+path.join(__dirname,'index.html');
const open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto(url);
 await p.evaluate(()=>Promise.all([600,800,900].map(w=>document.fonts.load(w+' 40px Inter'))));return p};
const shot=(p,t,s,q)=>p.evaluate(([t,q])=>{renderAt(t);return document.getElementById('c').toDataURL('image/jpeg',q).split(',')[1]},[t,q]);
if(a[0]==='--sheet'){const p=await open(),ts=a.slice(2).map(Number),im=[];for(const t of ts)im.push([t,await shot(p,t,1,.8)]);
 const q=await b.newPage({viewport:{width:6*330,height:Math.ceil(im.length/6)*600}});await q.setContent('<body style="margin:0;background:#888;display:flex;flex-wrap:wrap">'+im.map(([t,d])=>`<div style="width:330px;height:600px;font:12px sans-serif">${t}<img style="width:324px;display:block" src="data:image/jpeg;base64,${d}"></div>`).join(''));await q.screenshot({path:a[1]});return b.close()}
fs.mkdirSync(a[0],{recursive:true});const W=+(a[1]||4),p0=await open(),total=await p0.evaluate(()=>TL.total),N=Math.round(total*30);let next=0;
await Promise.all([...Array(W)].map(async()=>{const p=await open();while(next<N){const f=next++;fs.writeFileSync(path.join(a[0],`f${String(f).padStart(5,'0')}.jpg`),Buffer.from(await shot(p,f/30,1,.93),'base64'))}}));
console.log('frames',N);await b.close()})();
