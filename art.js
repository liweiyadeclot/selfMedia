"use strict";
const black='#15191b',red='#e84128',blue='#1258b8',paper='#fafaf6',ash='#d1d5d4',gray='#555e60',mint='#07a281';
const fmt=n=>n.toLocaleString('en-US');
function pen(canvas,h=1440,bg=paper){
 const c=canvas.getContext('2d');c.setTransform(canvas.width/1080,0,0,canvas.height/h,0,0);
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function txt(s,x,y,size,col=black,b=700,align='left',limit=940){
  c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.font=b+' '+size+'px Arial,"Microsoft YaHei",sans-serif';
  c.fillText(s,x,y,limit)
 }
 function mark(n,title,idx){
  for(let k=0;k<12;k++){c.save();c.translate(91,89);c.rotate(Math.PI*k/6);box(8,-3,22,6,red);c.restore()}
  txt('代码观察人类',140,89,32);txt('实验 00'+n+'    /    '+title,1010,89,30,black,600,'right');
  box(70,145,940,3,black);box(70,h-128,940,2,black);
  txt('CODE   ×   HUMAN',70,h-73,26);txt(idx,1010,h-73,28,black,600,'right');
 }
 box(0,0,1080,h,bg);return {c,box,dot,txt,mark}
}
function life(canvas,page=0,age=20,years=80,sleep=8,hours=1,color=red){
 const {txt,box,dot,mark}=pen(canvas);
 const total=years*52,used=Math.min(total,Math.floor(age*52)),future=total-used;
 const label=page===0?'我的周历':'0'+page+'   /   06';
 mark(1,'人生周历',label);
 function head(a,b){txt(a,64,258,90);txt(b,64,373,96,color)}
 function foot(a,b){txt(a,70,1159,46);txt(b,70,1244,33,gray,400)}
 function grid(f,offset=500){
  const dx=940/years,dy=10.9;
  for(let i=0;i<years;i++){
   let left=70+i*dx;
   if(i%10===0)txt(i+'岁',left,offset-38,21,gray,500);
   for(let j=0;j<52;j++)box(left,offset+j*dy,dx-2.15,dy-2.15,f(i*52+j));
  }
 }
 if(page<=1){
  if(page)head('如果把你的一生','压成一张图。');
  else head(years+' 年，'+fmt(total)+' 格','我走过了 '+fmt(used)+' 格');
  grid(i=>i<used?color:ash,507);
  if(page)foot('一格约一周。你能找到 20 岁吗？','按每年 52 格、80 年估算。橙色是前 20 年。');
  else foot('每一列，是一年的 52 格。','按生日折算，每格约一周。参考年限仅用于绘图。')
 }else if(page===2){
  head('20 岁那天，','走过了四分之一。');
  txt('1,040',57,655,276,black);txt('格',911,730,60);
  box(70,866,940,89,ash);box(70,866,235,89,color);
  txt('已经走过 25%',70,1014,34,color);txt('其余 3,120 格',1010,1014,34,gray,500,'right');
  foot('看上去很长的 20 年，只有 20 列。','80 年只是一把尺子，和个人寿命无关。')
 }else if(page===3){
  head('每天睡 '+sleep+' 小时，','合起来有多长？');
  grid(i=>i<Math.round(total*sleep/24)?blue:ash);
  foot('把所有睡眠拼起来，约 '+(years*sleep/24).toFixed(1)+' 年。','蓝色是累计时长。睡觉也是好好生活的一部分。')
 }else if(page===4){
  head('一个工作日，','24 小时怎么分？');
  let entries=[['睡觉',8,blue],['工作',8,black],['通勤',1.5,red],['其余时间',6.5,mint]],left=70;
  for(const [i,[name,v,col]] of entries.entries()){
   const w=940*v/24;box(left,516,w-3,128,col);left+=w;
   const y=740+101*i;dot(86,y,14,col);txt(name,130,y,42);txt(v+' 小时',1000,y,46,col,700,'right');box(70,y+50,940,1,ash);
  }
  txt('这是一个假设的工作日。你的时间花在哪儿？',70,1226,38)
 }else if(page===5){
  head('每年回家两次，','30 年有几次团聚？');
  for(let i=0;i<60;i++)dot(112+i%10*95,563+Math.floor(i/10)*91,29,i<2?black:red);
  foot('60 次。前两个点就是一整年。','假设未来 30 年每年见两次，每个点代表一次。')
 }else{
  head('每天留给自己','半小时，会怎样？');
  txt('182.5',52,663,281,black);txt('小时',863,740,55);
  for(let i=0;i<365;i++)box(70+(i%73)*12.9,864+Math.floor(i/73)*29,9,22,i%7<5?red:black);
  txt('一年 365 天，每一小格都是半小时。',70,1056,36,gray,500);
  foot('你会拿这半小时做什么？','想生成自己的周历吗？想在图上标记哪一天？')
 }
}
function lanes(p,frame,y,width=925){
 const {box,txt,dot}=p,m=frame.tills.length;
 const person=(x,y,id,r)=>{
   const col=[blue,mint,red,black][id%4];
   dot(x,y-r*.55,r*.39,col);box(x-r*.45,y,r*.9,r*.8,col)
 };
 for(let k=0;k<m;k++){
  let pos=y+k*86;
  box(84,pos-30,66,60,black);txt(k+1,117,pos,28,paper,700,'center');
  if(frame.tills[k]>=0)person(196,pos,frame.tills[k],28)
 }
 frame.lines.forEach((q,k)=>{
  const pos=y+(frame.lines.length===1?(m-1)/2:k)*86;
  box(246,pos+38,width-175,2,ash);
  const d=Math.min(53,(width-185)/Math.max(1,q.length));
  q.forEach((id,j)=>person(253+(j+.5)*d,pos,id,Math.min(d*.69,28)));
 });
}
function bars(p,state,y,height,sorted=false){
 const {txt,box}=p,upper=Math.max(250,Math.ceil(state.hi/50)*50);
 for(let v=0;v<=upper;v+=50){
  const yy=y+height-v*height/upper;
  box(130,yy,871,2,v===100?gray:ash);txt(v,112,yy,28,gray,500,'right')
 }
 (sorted?state.sorted:state.a).forEach((v,j)=>{
  const h=v*height/upper;box(132+j*8.7,y+height-h,6.95,h,v===100?black:v<100?blue:red)
 })
}

