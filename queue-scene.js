const C=document.querySelector('canvas'),c=C.getContext('2d',{alpha:false});
const ink='#15263b',white='#fffbee',coral='#ff523b',sky='#498bfd',mint='#60d2ac',gold='#ffce41',floor='#a7dbc5',shade='#81bba7';
const colors=[sky,coral,gold],names=['左','你','右'];
const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
function frame(x,y,w,h,f,b=6){box(x,y,w,h,ink);box(x+b,y+b,w-2*b,h-2*b,f)}
function text(s,x,y,size,f=ink,max=930,align='center'){
 if(window.firstPerson && typeof s==='string' && y<1553) s=s.replaceAll('你','我');
 c.textBaseline='middle';c.textAlign=align;c.fillStyle=f;c.font='900 '+size+'px "Arial","Microsoft YaHei"';
 c.fillText(s,x,y,max)
}
function group(x,y,z,draw){c.save();c.translate(x,y);c.scale(z,z);draw();c.restore()}
function line(x,y,x2,y2,f=ink,w=6){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
function star(x,y,r,f){box(x-3,y-r,6,r*2,f);box(x-r,y-3,r*2,6,f);box(x-7,y-7,14,14,f)}
function stripes(x,y,w,h){
 for(let i=0;i<w;i+=6)if(i%19<12)box(x+i,y,3+(i%5),h,ink);
}
function heading(a,b,y=232){
 text(a,540,y,87,ink,932);
 text(b,543,y+118+6,108,ink,945);text(b,540,y+118,108,coral,945)
}
function logo(t,dark){
 let fg=dark?white:ink;
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(i===2||j===2||i===j||i+j===4)box(64+i*9,73+j*9,9,9,coral);
 text('代码观察人类',131,96,37,fg,410,'left');
 text('排队实验   02',1004,96,31,fg,365,'right');
 box(64,139,946,4,fg);box(64,137,946*t,8,coral)
}
function sprite(id,tm,walk=false,head=false){
 const type=id%6,hair=[ink,'#723c35','#5f312e',ink,'#56352c','#392e4a'][type],skin=['#ffc990','#ffe1ae','#e89d73','#ffd39b','#facd99','#ffbda3'][type];
 let shirt=[sky,coral,gold,mint,'#b197e7','#ff9665'][type];
 const q=(x,y,w,h,color=ink)=>box(x,y,w,h,color);
 let foot=walk?Math.round(Math.sin(tm*17)):0;
 if(!head){
   q(-8,9,7,6+foot);q(1,9,7,6-foot);
   q(-7,13+foot,5,1,white);q(2,13-foot,5,1,white);
   q(-8,2,16,9);q(-10,3,20,6);q(-8,4,16,5,shirt);q(-6,8,12,2,shirt);
   q(-9,6,2,2,skin);q(7,6,2,2,skin);
   q(-5,4,1,5,white);q(4,4,1,5,white);
   q(-2,5,4,2,white);
 }
 c.save();c.translate(0,Math.round(.63*Math.sin(tm*3+id))+Math.abs(foot));
 q(-9,-9,18,11);q(-7,-11,14,15);q(-10,-5,20,5);
 q(-9,-4,18,3,skin);q(-7,-7,14,8,skin);q(-6,1,12,2,skin);
 q(-8,-9,16,3,hair);q(-6,-10,12,1,hair);
 q(-8,-7,2,4,hair);q(6,-7,2,4,hair);
 if(type===1){
   q(-8,-13,15,7);q(-5,-14,9,2);q(-7,-12,13,5,coral);q(-5,-13,9,1,coral);
   q(-9,-8,20,3);q(-8,-7,18,1,coral);q(-2,-11,3,3,white);q(-1,-10,1,1,coral)
 }else if(type===0){
   q(-10,-8,3,6);q(7,-8,3,6);q(-8,-12,15,6);q(-6,-14,10,3);
   q(-7,-11,13,3,sky);q(-5,-13,8,2,sky);q(-8,-8,16,2,'#94d6ff');
 }else if(type===2){
   q(-6,-14,9,5);q(-5,-13,7,3,hair);q(-5,-10,7,1,gold);q(-8,-9,4,5,hair);q(4,-9,4,5,hair);
 }else{
   q(-8,-10,16,3,hair);q(-7,-8,4,4,hair);q(-4,-8,6,3,hair);
   if(type===3){q(-6,-11,8,2);q(-3,-12,2,2)}
   if(type===4){q(-10,-7,3,9);q(7,-7,3,9)}
 }
 let blink=(tm+id*1.06)%3.5<.13;
 for(const x of [-4,3]){q(x,-3,1,blink?1:2);q(x-1,0,3,1,'#e88563')}
 q(-1,1,2,1);
 if(type===5||type===0){q(-6,-4,5,1);q(1,-4,5,1);q(-6,-1,5,1);q(1,-1,5,1);q(-6,-3,1,2);q(5,-3,1,2);q(-2,-3,1,2);q(1,-3,1,2);q(-1,-3,2,1)}
 c.restore()
}
function market(y){
 box(0,y,1080,1100,floor);
 for(let i=-1;i<=8;i++)for(let j=0;j<10;j++)if((i+j)%2===0)box(i*135,y+j*114,135,114,'#b8e4d1');
 for(let x of [374,706])for(let j=0;j<10;j++)box(x-4,y+205+j*78,8,45,'#fffbee99');
 for(let side of [0,1]){let x=side?1050:-56;frame(x,y+232,86,770,ink,5);
 for(let j=0;j<16;j++){box(x+6,y+241+j*47,74,34,white);for(let g=0;g<3;g++)box(x+10+g*22,y+244+j*47,17,26,[mint,coral,gold,sky][(j+g)%4])}}
}
function register(x,y,id,label){
 group(x,y,1,()=>{
   box(-126,19,285,126,shade);frame(-144,-3,288,123,'#53747c',7);
   frame(-144,-32,288,101,white,7);
   frame(-126,-18,98,70,ink,4);for(let i=0;i<4;i++)box(-115,-10+i*16,78,5,'#50636b');
   box(-60,76,120,26,'#b4c6c6');box(-50,80,100,7,ink);
   frame(-7,-70,132,97,ink);box(4,-58,110,70,colors[id]);
   text(label,59,-22,47,id===2?ink:white,104);
   box(20,30,83,17,ink);box(30,33,47,6,white);
   box(-102,-38,33,41,coral);box(-95,-31,20,9,white);box(-65,-17,23,29,gold);
   box(-119,84,20,10,gold)
 })
}
function laneScene(i,u,t){
 const headingText=[['三条队一样长，','为啥隔壁快？'],['至少一边比你快','有多大概率？'],['同时开始结账','每队前面 3 人'],['左边先轮到','你还在等。'],['你开始结账时','右边还在等。'],['隔壁先到，','你就垫底了？']][i];
 box(0,0,1080,1920,white);logo(t/totalTime,false);heading(...headingText,233);
 let phase= i<2?0:i===2?.001+u*2.3:i===3?2.301+u*.9:i===4?3.201+u*.95:4.151+u*.4;
 const times=[[.63,1.32,2.46],[.98,1.97,3.52],[1.1,2.25,4.45]];
 market(467);box(0,467,1080,9,ink);
 for(let j=0;j<18;j++){box(j*60,476,60,41,j%2?ink:gold);box(j*60,517,60,9,shade)}
 for(let j=0;j<3;j++){
  const x=208+332*j,ts=times[j];
  let steps=ts.reduce((s,v)=>s+ease((phase-v+.15)/.30),0);
  register(x,620,j,phase>ts[2]+.07?'✓':String(j+1).padStart(2,'0'));
  for(let a=0;a<4;a++){
    let pos=a-steps;
    if(pos<=-1)continue;
    let y=827+pos*172,hero=a===3;
    let scale=hero?5.5:4.42;
    let walk=steps%1!==0;
    let disappear=clamp(1+pos);
    group(x+Math.min(pos,0)*70,y,scale*disappear,()=>{
     box(-10,13,21,3,'#49867988');sprite(hero?j:3+(a+j)%3,t+j+a*.3,walk)
    });
    if(hero){
     let done=phase>ts[2]+.07;
     let name=done?['第 1','第 2','第 3'][j]:names[j];
     let w=done?184:120;frame(x-w/2,y+100,w,72,colors[j],5);text(name,x,y+134,42,j===2?ink:white);
     if(j===1&&!done){group(x+92,y-70+8*Math.sin(t*5),1,()=>{box(-10,-32,20,39,coral);for(let b=0;b<6;b++)box(-32+5*b,5+b*5,64-10*b,6,coral)})}
     if(done){star(x-102,y-28,17+3*Math.sin(7*t),ink);star(x+108,y-64,20,white)}
    }
  }
 }
  if(i===1){
    let options=['1/3','1/2','2/3'];
    options.forEach((s,k)=>group(208+332*k,575,ease(u*7-k*.5),()=>{
      frame(-85,-47,170,94,white,6);text(s,0,0,54)
    }))
  }
  if(i===5){let z=ease(u*4);group(540,1356,z,()=>{c.rotate(-.05);frame(-327,-79,654,158,gold,8);text('你排在第 2 名',0,0,72)})}
}
const orders=[[1,0,2],[1,2,0],[0,1,2],[2,1,0],[0,2,1],[2,0,1]];
function receipt(i,u,t){
 box(0,0,1080,1920,ink);logo(t/totalTime,true);
 let titles=['三队，谁先轮到？','一共 6 种顺序','你第一个到','隔壁有人先到','隔壁有人先到','你最后一个到'];
 let counts=['','6 / 6','2 / 6','4 / 6','2 / 3','1 / 3'];
 text(titles[i-6],540,250,79,white);
 if(i===6){text('每队都可能是第一名',540,387,51,gold)}else{
 let end=counts[i-6];text(end,540,405,142*(1+.07*Math.sin(clamp(u*4)*Math.PI)),gold);
 }
 let origin=538+(i===6?920*(1-ease(5*u)):0);
 group(540,origin,1,()=>{
  box(-434,0,868,978,white);for(let x=-434;x<432;x+=28)box(x,-8,14,9,white);
  for(let x=-434;x<432;x+=28)box(x,976,14,10,white);
  const X=[-176,36,248];
  ['第一','第二','第三'].forEach((s,j)=>text(s,X[j],60,41));
  for(let j=0;j<6;j++){
    let y=175+j*128+Math.floor(j/2)*22;
    let active=i<=7||i===8&&j<2||(i===9||i===10)&&j>=2||i===11&&j>=4;
    let pop=clamp(u*6-j*.28);
    if(active&&i>7)box(-411,y-61,822*ease(pop),121,'#ffe28b');
    c.save();if(!active)c.globalAlpha=.34;
    text('0'+(j+1),-355,y,37,ink);
    orders[j].forEach((id,p)=>{
     let x=X[p];const z=i===7?(.85+.15*ease(u*6-j*.6)):1;
     if(id===1){box(x-92,y-49,182,99,coral);box(x-92,y+47,182,5,ink)}
     group(x-29,y+20,4*z,()=>sprite(id,t,false,true));text(names[id],x+43,y,36,id===1?white:ink);
    });
    c.restore();
    if(j===1||j===3)for(let a=-408;a<408;a+=20)box(a,y+75,11,3,ink);
  }
  stripes(-391,927,215,27);text('三队等机会 · 无并列',383,940,29,ink,545,'right')
 })
}
function recap(t){
 box(0,0,1080,1920,ink);logo(t/totalTime,true);
 text('看见隔壁快',540,285,87,white);
 text('≠ 你排得最慢',540,413,98,gold);
 for(const k of [0,1]){
   const y=570+445*k;
   box(67,y,946,408,white);
   text(k?'你排最后':'至少一边先到',122,y+86,57,ink,495,'left');
   text(k?'1/3':'2/3',947,y+85,105,coral,615,'right');
   for(let j=0;j<6;j++){
     const on=j>=(k?4:2),x=98+j*149;
     box(x,y+186,134,166,on?gold:'#e1e3df');
     group(x+67,y+270,4.4,()=>sprite(1,t+j*.1,false,true));
     text(['第 1','第 2','第 3'][Math.floor(j/2)],x+67,y+314,36,ink);
   }
 }
 text('六种顺序中，你的名次',540,1490,36,white)
}
function render(i,u,t){
 const [line,sub1,sub2]=story[i];
 if(i<6)laneScene(i,u,t);else if(i===11)recap(t);else receipt(i,u,t);
 box(0,1553,1080,367,ink);box(61,1553,944,4,white);
 text(sub1,528,sub2?1641:1682,54,white,930);
 if(sub2)text(sub2,528,1722,54,gold,930);
 text('CHECKOUT   /   02',61,1831,28,'#c4d3d9',375,'left');
 for(let j=0;j<12;j++)box(627+31*j,1823,22,11,i>=j?gold:'#526071')
}

