const fs=require('fs'),path=require('path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const v2=process.argv.includes('--v2');
const folder=v2?'navigation-v2':'navigation';
const data=require(v2?'./remotion-queue/src/nav-v2-data.json':'./remotion-queue/src/nav-data.json');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage();
 const src=['nav-palette','nav-v2-story','nav-art'].map(s=>fs.readFileSync('remotion-queue/src/'+s+'.js','utf8').replace(/^import .*$/gm,'').replace('export function','function')).join('\n');
 await p.addScriptTag({content:'const timeline='+JSON.stringify(data)+';\n'+src});
 const images=await p.evaluate(()=>{
 const a=document.createElement('canvas');a.width=1080;a.height=1920;
 const sheet=document.createElement('canvas');sheet.width=1350;sheet.height=1440;
 timeline.scenes.forEach((s,i)=>{
 const frame=Math.floor(s.start+((timeline.scenes[i+1]?.start||timeline.frames)-s.start)*(i===14?.3:.71));
 render(a,frame);sheet.getContext('2d').drawImage(a,(i%5)*270,Math.floor(i/5)*480,270,480)
 });
 render(a,timeline.scenes[timeline.signal?2:1].start+50,true);
 return [sheet,a].map(el=>el.toDataURL().split(',')[1])
 });
 ['work/'+folder+'/proof.png','output/'+folder+'/cover.png'].forEach((file,i)=>fs.writeFileSync(file,Buffer.from(images[i],'base64')))
 }finally{await browser.close()}
})();
