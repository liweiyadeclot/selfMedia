const fs=require('fs');
const {table}=require('./remotion-queue/src/nav-data.json');
const head=fs.readFileSync('output/profile/preview.png','base64');
const page=`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>都走最快的路，会更快吗？</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101c30;color:#fffbee;font:16px/1.6 "Microsoft YaHei",sans-serif}main{margin:auto;max-width:550px;padding:18px 20px}header{display:flex;justify-content:space-between;color:#74dcb9;font-size:14px}header b{color:#fffbee}h1{margin:8px 0 12px;font-size:clamp(20px,6.1vw,28px)}img{width:100%;height:112px;object-fit:cover;image-rendering:pixelated}section{background:#213852;padding:16px;border-bottom:4px solid #34556d}strong{color:#ffce41;font-size:25px}label,section div{display:flex;justify-content:space-between;align-items:center}input{width:100%;accent-color:#ffce41;cursor:pointer;height:36px;margin:2px 0}nav{display:flex;gap:5px}button{font:inherit;flex:1;background:#243e58;border:1px solid #577188;color:#fffbee;cursor:pointer;font-weight:bold;font-size:14px;padding:9px 0}button[aria-pressed=true]{color:#162a43;background:#ffce41}p{font-size:14px;color:#c5d4e3;margin:12px 0}hr{border:none;height:1px;background:#4d677f;margin:12px 0}canvas{width:100%;display:block;margin-top:12px}small{color:#aabacf}#tip{color:#94efd8;min-height:47px}summary{cursor:pointer}details{font-size:14px}
</style>
<main><header><b>✳ 代码观察人类</b>导航实验</header>
<h1>100 辆车，你让几辆上桥？</h1>
<img alt="像素小城里的红帽观察员" src="data:image/png;base64,${head}">
<section>
<label for="qty">上桥车辆<strong id="cnt"></strong></label>
<input type="range" value="100" id="qty" min="0" max="100">
<nav><button data-n="100">全上桥</button><button data-n="50">对半分</button><button data-n="25">平均最快</button><button data-n="26">多去一辆</button></nav>
<canvas width="880" height="226" aria-label="100 辆车的路线选择"></canvas>
<hr><div>平均用时<strong id="avg" aria-live="polite"></strong></div>
</section>
<p id="tip"></p>
<details><summary>这两条路怎么算？</summary>
<p>100 辆车同时选路，途中不改道。每辆走外环的车用时固定为 20 分钟。桥上有 n 辆车时，每辆的过桥时间为 600 ＋ 12 × n 秒。把 100 辆车的用时相加再除以 100，得到平均用时。</p>
<p>这是为了观察拥堵而设定的模型。真实导航可能预测车流、动态分流和重新规划。</p></details></main>
<script>
const data=${JSON.stringify(table)};
const el=id=>document.getElementById(id),slider=el('qty'),ctx=document.querySelector('canvas').getContext('2d');
const time=sec=>Math.floor(sec/60)+' 分'+(sec%60?' '+Number((sec%60).toFixed(2))+' 秒':'');
function paint(){
 let n=Number(slider.value),r=data[n];
 el('cnt').textContent=n+' 辆';el('avg').textContent=time(r.avg);
 document.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.n)===n));
 ctx.clearRect(0,0,880,226);
 for(let j=0;j<2;j++){
   const y=30+112*j,k=j?100-n:n,col=j?'#81c9ff':'#7ce0bf';
   ctx.fillStyle=col;ctx.font='bold 34px Microsoft YaHei';ctx.textAlign='left';ctx.fillText((j?'外环':'过桥')+'  '+k+' 辆',0,y);
   ctx.textAlign='right';ctx.fillText(k?time(j?r.ring:r.bridge):'空着',876,y);
   for(let a=0;a<100;a++){ctx.fillStyle=a<k?col:'#37526c';ctx.fillRect(a%25*35.2,y+14+Math.floor(a/25)*15,29,11)}
 }
 let inc=Math.round((r.avg-data[25].avg)*100);
 el('tip').textContent=n===26?'第 26 辆车从外环改走桥，自己省下 4 分 48 秒。原来的 25 辆每辆多花 12 秒，合计 5 分钟。全城反而多花了 12 秒。':n===25?'这时全城平均用时最短。可走外环的人看到桥上只要 15 分钟，会不会想改道？试试「多去一辆」。':n===50?'两条路都要 20 分钟，谁单独换路都不会更快。试试继续减少上桥的车。':n===100?'所有人都选了出发前看似最快的桥。现在每辆车要比走外环多花 10 分钟。拖动滑块，看看能省多少时间。':'和平均最快的分法相比，100 辆车的总用时多了 '+time(inc)+'。'
}
slider.oninput=paint;document.querySelectorAll('button').forEach(b=>b.onclick=()=>{slider.value=b.dataset.n;paint()});paint()
</script></html>`;
fs.writeFileSync('output/navigation/experiment.html',page);
