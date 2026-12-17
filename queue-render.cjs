const fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{once}=require('events');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const ff=process.env.FFMPEG||path.join(process.env.TEMP,'code-human-render/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe');
const v4=process.argv.includes('--v4'),v3=v4||process.argv.includes('--v3'),work='work/queue-'+(v4?'v4':v3?'v3':'v2');
const story=require('./queue-story.json'),edit=v3?require('./'+work+'/edit.json'):null;
const frames=v3?edit.map(e=>e.frames):require('./work/queue-v2/frames.json');
const target=v4?'output/queue-v4':v3?'output/queue-v3':'output/queue-v2';fs.mkdirSync(target,{recursive:true});
async function run(){
 const b=await chromium.launch({channel:'chrome'});
 try{
 const page=await b.newPage();
 await page.setContent('<canvas width="1080" height="1920"></canvas>');
 await page.evaluate(({story,frames})=>Object.assign(window,{story,totalTime:frames.reduce((a,b)=>a+b)/30}),{story,frames});
 await page.addScriptTag({path:'queue-scene.js'});
 if(v4)await page.evaluate(()=>{window.firstPerson=true;names[1]='我'});
 if(v3){
   await page.evaluate(e=>window.edit=e,edit);
   await page.addScriptTag({path:'queue-finale.js'});
   await page.evaluate(()=>{window.render=filmV3});
 }
 async function shot(i,u,t,fmt='jpeg'){
  return Buffer.from(await page.evaluate(([i,u,t,fmt])=>{render(i,u,t);return C.toDataURL('image/'+fmt,.96).split(',')[1]},[i,u,t,fmt]),'base64')
 }
 let time=0;
 for(let i=0;i<frames.length;i++){
   const u=i===14?.36:.74;fs.writeFileSync(work+'/key'+i+'.jpg',await shot(i,u,(time+u*frames[i])/30));
   time+=frames[i];
 }
 fs.writeFileSync(target+'/cover.png',await shot(0,.6,1.6,'png'));
 if(process.argv.includes('--proof'))return;
 const enc=spawn(ff,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-i',work+'/story.wav','-c:v','libx264','-threads','4','-preset','veryfast','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-crf','16','-c:a','aac','-b:a',v3?'224k':'160k','-movflags','+faststart',target+'/queue.mp4'],{stdio:['pipe','inherit','inherit']});
 let done=once(enc,'exit'),tick=0;
 try{
 for(let i=0;i<frames.length;i++){
  for(let j=0;j<frames[i];j++,tick++){
    if(!enc.stdin.write(await shot(i,j/frames[i],tick/30)))await once(enc.stdin,'drain')
  }
 }
 }finally{enc.stdin.end()}
 if((await done)[0])throw Error('video encoding failed');
 console.log('Rendered frames:',tick)
 }finally{await b.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
