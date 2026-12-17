const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
const page=await browser.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
for(let width of [1366,390]){
  await page.setViewportSize({width,height:width===390?844:900});
  for(let i=0;i<3;i++){
    await page.locator('nav button').nth(i).click();
    assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    const snap=()=>page.evaluate(()=>document.querySelector('canvas').toDataURL().slice(-7000));
    const before=await snap();
    if(!i){
      await page.fill('#birth','2000-08-01');
      const dl=page.waitForEvent('download');
      await page.click('#go');
      assert((await dl).suggestedFilename().endsWith('.png'))
    }else{
      await page.click('#go');await page.waitForTimeout(1450);await page.click('#go');
    }
    assert.notEqual(await snap(),before);
    assert(await page.evaluate(()=>Array.from(document.images).every(x=>x.naturalWidth>0)));
    await page.screenshot({path:'work/view'+width+'-'+i+'.png',fullPage:true});
    await page.click('#reset');
  }
}
assert.deepEqual(errors,[]);console.log('Desktop, mobile, canvas, icons, controls, export passed');
}finally{await browser.close()}
})()
