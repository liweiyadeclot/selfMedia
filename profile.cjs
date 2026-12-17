const fs=require('fs'),path=require('path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const art=fs.readFileSync(path.join(__dirname,'remotion-queue/src/queue-art.js'),'utf8');
const brush=art.slice(art.indexOf('const ink='),art.indexOf('function market('));
const out=path.join(__dirname,'output/profile');
fs.mkdirSync(out,{recursive:true});

function paint(){
 const cv=document.createElement('canvas');
 cv.width=336;cv.height=168;
 const c=cv.getContext('2d');
 const {ink,white,coral,sky,mint,gold,box:b,group,sprite}=window.brush(c);
 let seed=3488;
 const rand=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
 function disk(x,y,r,f){
   for(let i=-r;i<=r;i++){let a=Math.round(Math.sqrt(r*r-i*i));b(x-a,y+i,a*2+1,1,f)}
 }
 function shine(x,y,r=3,f=white){
   b(x-r,y,2*r+1,1,f);b(x,y-r,1,r*2+1,f);
   if(r>3)b(x-1,y-1,3,3,f)
 }
 function lens(x,y,r){
   for(let d=r-6;d<r+5;d++)disk(x+d,y+d,5,ink);
   for(let d=r-6;d<r+5;d++)disk(x+d,y+d,3,coral);
   for(let d=r-7;d<r+4;d++)b(x+d+1,y+d-2,2,2,'#ff9778');
   disk(x,y,r,ink);disk(x,y,r-2,'#d78527');disk(x,y-1,r-3,gold);
   disk(x,y,r-5,ink);disk(x,y,r-7,'#6ed1d6');disk(x,y+1,r-8,'#a1f5df');
   for(let i=-15;i<2;i++)for(let j=-15;j<15;j++){
     if(i*i+j*j<(r-8)**2&&[8,9,12,13,14,15].includes(-i-j))b(x+i,y+j,1,1,'#d8ffec')
   }
   shine(x-r+6,y-12,4);
 }
 const palette=['#17284b','#223865','#304b7d','#485a92','#65689e','#886fa4','#ad79a1','#d9889e','#f99a92','#ffb083','#ffca89','#ffdc9b'];
 palette.forEach((v,i)=>b(0,i*7,336,168-i*7,v));
 for(let j=0;j<430;j++)b(rand(336),rand(11)*7+6,rand(6)+1,1,'#ffded91a');
 for(let j=0;j<88;j++)b(rand(336),rand(50),1,1,'#ffeac9a8');
 for(const [x,y] of [[22,21],[153,32],[258,24],[314,43],[77,36],[120,15]])shine(x,y,2);
 disk(96,70,32,'#ffcb8c');disk(96,70,29,'#ffedaf');disk(96,70,26,'#fff9cb');
 function cloud(x,y,w,h,tint){
   for(let i=0;i<8;i++){
     const a=rand(w-9),d=rand(h)+1;
     b(x+a,y-d,rand(w-a)+4,d,tint);
   }
   b(x,y,w,2,tint);b(x+6,y+2,w-9,1,'#ffdfaf');
   b(x-8,y+4,14,1,tint);
 }
 cloud(-9,48,68,8,'#fdac9c');cloud(113,53,57,7,'#ffb899');
 cloud(271,42,81,9,'#f79b98');cloud(45,64,46,4,'#ffc78b');
 for(let layer=0;layer<3;layer++){
  const hue=['#cb7e88','#866089','#484875'][layer];
  for(let x=-4;x<337;){
    const w=rand(12)+7,y=65+layer*10+rand(19)-Math.floor(Math.abs(x-160)/12);
    b(x,y,w,116-y,hue);b(x+2,y-3,w-5,4,hue);
    b(x+w-2,y+1,2,110-y,'#f388741f');
    if(rand(3)===0){b(x+4,y-10,1,9,hue);b(x+4,y-10,1,1,white)}
    for(let a=x+2;a<x+w-2;a+=4)for(let j=y+2;j<105;j+=5)
      if(rand(3)===1)b(a,j,2,2,rand(2)?'#ffcb89':'#ffe3a5');
    x+=w+rand(3);
  }
 }
 const bush=(x,y,s)=>{
  for(let j=0;j<s;j++){
    const xx=x+rand(35),yy=y+rand(12),r=3+rand(5);
    disk(xx,yy-1,r,'#558d88');disk(xx,yy+1,r,'#245668');
    disk(xx-1,yy+4,r,'#183a52')
  }
 };
 for(const x of [-5,27,48,249,275,304])bush(x,87,18);
 b(0,99,336,13,'#4a4c75');
 for(let x=0;x<336;x+=12)b(x,91,2,16,ink);
 b(0,90,336,2,ink);b(0,90,336,1,'#ffd09a');b(0,100,336,2,ink);
 for(const x of [20,123,284,328]){
   b(x,61,2,49,ink);b(x-1,60,6,2,ink);b(x-4,51,11,10,ink);
   b(x-3,53,9,6,gold);b(x-2,53,7,4,white);
   b(x-6,50,15,2,ink);b(x-3,48,9,2,ink);b(x,46,3,3,ink);
   b(x-1,99,4,9,ink)
 }
 b(0,106,336,62,ink);b(0,107,336,2,'#eea279');b(0,109,336,10,'#996984');
 for(let x=0;x<336;x+=22)b(x,110,1,9,ink);
 for(let i=0;i<70;i++)b(rand(336),109+rand(9),rand(5)+1,1,'#ffbc9344');
 b(0,120,336,3,'#3d4665');
 for(let i=0;i<160;i++)b(rand(336),rand(25)+124,rand(7)+1,1,'#344766');
 for(let i=0;i<15;i++)b(i*25,134,12,2,'#796880');
 for(let i=0;i<52;i++)disk(rand(336),164+rand(7),rand(11)+4,'#0c1d32');
 for(const [x,id] of [[160,0],[247,2]]){
   b(x-12,108,25,2,'#593756');group(x,93,1,()=>sprite(id,.6,true))
 }
 lens(201,78,27);group(201,81,1,()=>sprite(1,.5));
 shine(231,60,4);shine(172,88,3,gold);shine(216,47,2);
 function exportImage(canvas,w,h,y=0,sh=canvas.height,smooth=false){
   const im=document.createElement('canvas');im.width=w;im.height=h;
   const ctx=im.getContext('2d');ctx.imageSmoothingEnabled=smooth;
   ctx.drawImage(canvas,0,y,canvas.width,sh,0,0,w,h);return im.toDataURL().split(',')[1]
 }
 const result={'douyin':exportImage(cv,2016,1008),'wide':exportImage(cv,2016,792,18,132),
   'preview':exportImage(cv,672,336),'phone':exportImage(cv,390,152,18,132,true)};
 cv.width=64;cv.height=64;
 b(0,0,64,64,gold);disk(32,32,29,'#ffe282');
 group(31,40,2,()=>sprite(1,.5));
 lens(42,36,10);shine(48,25,3);shine(12,17,2);
 result.avatar=exportImage(cv,1024,1024);result.icon=exportImage(cv,128,128);
 return result;
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage();
  await page.addScriptTag({content:'window.brush=(c)=>{'+brush+'return {ink,white,coral,sky,mint,gold,box,group,sprite}}'});
  const files=await page.evaluate(paint);
  for(const [name,data] of Object.entries(files))fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data,'base64'));
 }finally{await browser.close()}
})();
