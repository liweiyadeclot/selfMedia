const $=s=>document.querySelector(s),canvas=$('canvas'),go=$('#go');
let tab=0,raf=0;
const now=new Date(),date=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
function range(t,id,min,max,val,unit,step=1){return '<label>'+t+'<output id="'+id+'val"></output><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" data-unit="'+unit+'"></label>'}
function choose(t,id,arr){return '<label>'+t+'<select id="'+id+'">'+arr.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')+'</select></label>'}
function button(icon,name){go.innerHTML='<img alt="" src="icons/'+icon+'.svg">'+name}
function init(k){
 tab=k;
 document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
 $('#issue').textContent='实验 00'+(tab+1)+'   /   '+['时间','排队','分配'][tab];
 $('h1').textContent=['如果把你的一生\n压缩成一张图片','为什么总觉得\n隔壁的队伍更快？','100 个人，每天\n随机交换一块钱'][tab];
 $('#params').innerHTML=[
 '<label>出生日期<input type="date" min="1900-01-01" max="'+date+'" value="'+(now.getFullYear()-20)+date.slice(4)+'" id="birth"></label>'+range('参考年限','years',40,120,80,'年')+range('每日睡眠','sleep',4,12,8,'小时',.5)+choose('周历颜色','color',['朱红','海蓝','松绿']),
 choose('排队方式','mode',modes)+range('窗口','m',2,5,3,'个')+range('顾客','num',20,100,60,'人',10)+range('到达间隔','gap',1,5,2,'秒'),
 choose('排列','sort',['按编号','按余额'])+range('抽取轮数','round',1000,100000,100000,'轮',1000)+range('随机种子','seed',1,100,7,'')
 ][tab];
 $('#info').textContent=['生日只在本机计算。每年按 52 格折算，参考年限不代表个人寿命。','每人结账 2 至 13 秒。各排一队时选人数最少的队；允许换队时，每秒若最长和最短相差至少两人，队尾一人转至最短队。','每人起初 100 元。每轮随机抽两人，第一人给第二人 1 元，余额为零时本轮跳过。'][tab];
 $('#params').oninput=preview;preview()
}
const val=id=>+$('#'+id).value;
function preview(){
 cancelAnimationFrame(raf);go.disabled=false;
 document.querySelectorAll('[type=range]').forEach(el=>$('#'+el.id+'val').textContent=fmt(+el.value)+' '+el.dataset.unit);
 if(!tab){
  button('download','下载我的周历');
  const age=ageOn($('#birth').value,date),yrs=val('years');
  if(!$('#birth').validity.valid||!Number.isFinite(age)||age>yrs){
    go.disabled=true;$('#result').textContent='请填写有效生日，并确保参考年限不小于年龄。';canvas.hidden=true;canvas.style.visibility='hidden';return
  }
  canvas.hidden=false;canvas.style.visibility='visible';
  life(canvas,0,age,yrs,val('sleep'),1,[red,blue,mint][val('color')]);
  $('#result').textContent='约走过 '+fmt(Math.floor(age*52))+' 格。按当前作息，每年约有 '+(365*val('sleep')/24).toFixed(1)+' 天在睡眠中度过。';
  go.onclick=()=>{const a=document.createElement('a');a.download='人生周历.png';a.href=canvas.toDataURL();a.click()};
  return
 }
 canvas.style.visibility='visible';canvas.hidden=false;
 const q=tab===1,w=q?null:wallet(val('seed'));
 let r,all;
 if(q){
  const list=customers(33007,val('num'),val('gap'));
  all=modes.map((_,i)=>queue(list,val('m'),i,true));r=all[val('mode')];
 }
 const end=q?r.frames.length-1:val('round');
 let time=0,current=0,playing=false;
 function draw(t){
  const p=pen(canvas),{txt,box}=p;p.mark(tab+1,q?'排队模拟':'随机分配',q?'秒  /  人':'单位  /  元');
  if(q){
    let f=r.frames[t];txt(t+' 秒',70,273,102);txt('完成 '+f.done+' / '+val('num')+' 人',1010,280,46,blue,700,'right');
    txt(modes[val('mode')],70,413,48,red);lanes(p,f,520);
    box(70,925,940,2,black);txt('本组完整模拟',70,975,34);txt('平均等待',668,975,33,gray,500,'right');txt('最长等待',995,975,33,gray,500,'right');
    all.forEach((o,i)=>{let y=1057+i*88,col=val('mode')===i?red:black;txt(modes[i],70,y,42,col);txt(o.mean.toFixed(2)+' 秒',668,y,43,col,700,'right');txt(o.max+' 秒',995,y,43,col,700,'right')})
    $('#result').textContent='这批顾客采用换队规则时，共换队 '+all[2].moves+' 次。';
  }else{
    const a=w(t);txt('第 '+fmt(t)+' 轮',70,284,93);txt('总计 10,000 元',70,394,40);
    bars(p,a,525,467,val('sort'));txt('低于 100 元',70,1090,39,blue);txt('高于 100 元',1010,1090,39,red,600,'right');
    txt('最低 '+a.lo+' 元',70,1210,65);txt('最高 '+a.hi+' 元',1010,1210,65,black,700,'right');
    if(!t||t===end)$('#result').textContent='实际转账 '+fmt(a.paid)+' 次，基尼系数 '+a.gini.toFixed(3)+'。';
  }
 }
 function tick(now){
  if(!playing)return;
  if(!time)time=now;
  current=Math.min(end,current+end*(now-time)/12000);time=now;draw(Math.floor(current));
  if(current<end)raf=requestAnimationFrame(tick);
  else{playing=false;button('rotate-ccw','再跑一次')}
 }
 go.onclick=()=>{
  if(current>=end){preview();go.click();return}
  playing=!playing;time=0;cancelAnimationFrame(raf);
  if(playing){button('pause','暂停');raf=requestAnimationFrame(tick)}
  else button('play','继续')
 };
 button('play','开始模拟');draw(0)
}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>init(i));$('#reset').onclick=()=>init(tab);init(0);
