const fs=require('fs'),{execFileSync,spawn}=require('child_process'),{once}=require('events'),path=require('path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const ff=process.env.FFMPEG||path.join(process.env.TEMP,'code-human-render/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe');
const scripts=require('./video.js'),url=require('url').pathToFileURL(path.resolve('index.html')).href;
for(const dir of ['output','work'])fs.mkdirSync(dir,{recursive:true});
function voice(){
 fs.writeFileSync('work/lines.json',JSON.stringify(scripts.flatMap((ss,k)=>ss.map((s,j)=>({id:'s'+k+j,line:s[3]})))));
 const fw=path.join(process.env.WINDIR,'Microsoft.NET/Framework64/v4.0.30319');
 const folder=path.join(process.env.WINDIR,'Microsoft.NET/assembly/GAC_MSIL/System.Speech');
 const speech=process.env.SPEECH_DLL||path.join(folder,fs.readdirSync(folder)[0],'System.Speech.dll');
 execFileSync(path.join(fw,'csc.exe'),['/nologo','/out:work/Speech.exe','/r:System.Web.Extensions.dll','/r:'+speech,'Speech.cs'],{stdio:'inherit'});
 execFileSync(path.resolve('work/Speech.exe'),[],{stdio:'inherit'});
}
const fps=20;
function audio(k){
 const pieces=[],frames=[];
 for(const [i] of scripts[k].entries()){
   const b=fs.readFileSync('work/s'+k+i+'.wav'),ch=b.readUInt16LE(22),sr=b.readUInt32LE(24),bytes=b.readUInt16LE(34)/8;
   if(ch!==1||bytes!==2)throw Error('voice encoding');
   const j=b.indexOf(Buffer.from('data'),32),l=b.readUInt32LE(j+4),data=b.subarray(j+8,j+8+l);
   const n=Math.max(k?106:92,Math.ceil((data.length/2/sr+.56)*fps));frames.push(n);
   let clip=Buffer.alloc(Math.round(n*sr/fps)*2);
   data.copy(clip,Math.floor(.22*sr)*2);
   for(let t=0;t<clip.length/2;t++){
     const beat=.6,ph=t/sr%beat,f=[261.63,329.63,392,493.88,523.25,392,329.63,293.66][(i+Math.floor(t/sr/beat))%8];
     const tone=(Math.sin(2*Math.PI*f*ph)+.25*Math.sin(4*Math.PI*f*ph))*Math.exp(-7*ph)*Math.min(1,ph*70)*Math.min(1,(clip.length/2-t)/400);
     clip.writeInt16LE(Math.min(32767,Math.max(-32768,clip.readInt16LE(2*t)+tone*780)),t*2)
   }
   pieces.push(clip);audio.sr=sr;
 }
 fs.writeFileSync('work/v'+k+'.pcm',Buffer.concat(pieces));console.log(k,frames,frames.reduce((a,b)=>a+b)/fps+'s');return frames
}
async function encode(page,k){
 const frames=audio(k);
 await page.evaluate(k=>{window.film=movie(k);canvas.width=900;canvas.height=1600},k);
 const enc=spawn(ff,['-loglevel','error','-y','-f','image2pipe','-framerate',''+fps,'-vcodec','mjpeg','-i','pipe:0','-f','s16le','-ar',''+audio.sr,'-ac','1','-i','work/v'+k+'.pcm','-c:v','libx264','-threads','4','-preset','veryfast','-pix_fmt','yuv420p','-crf','17','-c:a','aac','-b:a','112k','-af','loudnorm=I=-16:TP=-1.5:LRA=8','-ar','44100','-movflags','+faststart','output/00'+(k+2)+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'exit');
 try{
  for(let i=0;i<frames.length;i++){
    for(let j=0;j<frames[i];j++){
      let jpg=await page.evaluate(([i,u])=>{film(canvas,i,u);return canvas.toDataURL('image/jpeg',.95).split(',')[1]},[i,j/frames[i]]);
      const data=Buffer.from(jpg,'base64');
      if(j===Math.floor(frames[i]*.8))fs.writeFileSync('work/shot'+k+i+'.jpg',data);
      if(!enc.stdin.write(data))await once(enc.stdin,'drain')
    }
  }
 }finally{enc.stdin.end()}
 if((await done)[0])throw Error('ffmpeg');
}
async function main(){
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:936}});
 page.on('pageerror',e=>console.error(e));
 await page.goto(url);await page.addScriptTag({path:'video.js'});
 await page.screenshot({path:'work/site.png',fullPage:true});
 for(let i=1;i<=6;i++){
  const png=await page.evaluate(i=>{life(canvas,i);return canvas.toDataURL().split(',')[1]},i);
  fs.writeFileSync('output/001-'+i+'.png',Buffer.from(png,'base64'))
 }
 if(process.argv.includes('--cards'))return;
 voice();for(let k=0;k<2;k++)await encode(page,k);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
