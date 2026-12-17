// Canvas artwork adapted from queue-scene.js and queue-finale.js. Repaint deterministically for each frame.
import sim from './simulation.json';
export function draw(canvas,i,u,t,totalTime,v7=false,local=0){
const c=canvas.getContext('2d',{alpha:false});
c.setTransform(1,0,0,1,0,0);
const ink='#15263b',white='#fffbee',coral='#ff523b',sky='#498bfd',mint='#60d2ac',gold='#ffce41',floor='#a7dbc5',shade='#81bba7';
const colors=[sky,coral,gold],names=['左','我','右'];
const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
function frame(x,y,w,h,f,b=6){box(x,y,w,h,ink);box(x+b,y+b,w-2*b,h-2*b,f)}
function text(s,x,y,size,f=ink,max=930,align='center'){
 if(typeof s==='string' && y<1553) s=s.replaceAll('你','我');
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
function sprite(id,tm,walk=false,head=false,look=0,step=0){
 const type=id%6,hair=[ink,'#723c35','#5f312e',ink,'#56352c','#392e4a'][type],skin=['#ffc990','#ffe1ae','#e89d73','#ffd39b','#facd99','#ffbda3'][type];
 let shirt=[sky,coral,gold,mint,'#b197e7','#ff9665'][type];
 const q=(x,y,w,h,color=ink)=>box(x,y,w,h,color);
 let foot=walk?Math.round(Math.sin(tm*17)):0;
 if(!head){
   q(-8-3*step,9-2*step,7,6+foot);q(1,9,7,6-foot);
   q(-7-3*step,13+foot-2*step,5,1,white);q(2,13-foot,5,1,white);
   q(-8,2,16,9);q(-10,3,20,6);q(-8,4,16,5,shirt);q(-6,8,12,2,shirt);
   q(-9,6,2,2,skin);q(7,6,2,2,skin);
   q(-5,4,1,5,white);q(4,4,1,5,white);
   q(-2,5,4,2,white);
 }
 c.save();c.translate(look*1.5,Math.round(.63*Math.sin(tm*3+id))+Math.abs(foot));
 if(look)c.rotate(.085*look);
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
 for(const x of [-4,3]){q(x+look*1.6,-3,1+Math.abs(look)*.55,blink?1:2);q(x-1+look,0,3,1,'#e88563')}
 q(-1+look,1,2,1+Math.abs(look)*.6);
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
 const headingText=[['三条队一样长，','又选错了？'],['至少一边先到','概率有多大？'],['同时开始结账','每队前面 3 人'],['左边先轮到','你还在等。'],['你开始结账时','右边还在等。'],['隔壁先到，','你就垫底了？']][i];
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
    const acting=v7&&hero&&j===1;
    const step=acting?ease((t-9.04)/.32)*(1-ease((t-9.83)/.34)):0;
    const look=acting?-ease((t-7.6)/.21)+2*ease((t-9.85)/.36)-ease((t-11.6)/.32):0;
    const xx=x+Math.min(pos,0)*70-step*63;
    group(xx,y,scale*disappear,()=>{
     box(-10,13,21,3,'#49867988');sprite(hero?j:3+(a+j)%3,t+j+a*.3,walk,false,look,step)
    });
    if(hero){
     let done=phase>ts[2]+.07;
     let name=done?['第 1','第 2','第 3'][j]:names[j];
     let w=done?184:120;frame(xx-w/2,y+100,w,72,colors[j],5);text(name,xx,y+134,42,j===2?ink:white);
     if(acting&&t>7.63&&t<10.05){
      group(xx+102,y-86+7*Math.sin(t*8),ease((t-7.63)/.16)*(1-ease((t-9.84)/.21)),()=>{
       frame(-42,-45,84,90,gold,6);text('?',0,3,72)
      })
     }else if(j===1&&!done){group(x+92,y-70+8*Math.sin(t*5),1,()=>{box(-10,-32,20,39,coral);for(let b=0;b<6;b++)box(-32+5*b,5+b*5,64-10*b,6,coral)})}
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
 let titles=['三队，谁先轮到？','六种顺序，机会相同','你第一个到','隔壁有人先到','隔壁有人先到','你最后一个到'];
 let counts=['','6 / 6','2 / 6','4 / 6','2 / 3','1 / 3'];
 text(titles[i-6],540,250,79,white);
 if(i===6){text('假设三队独立同分布',540,387,51,gold)}else{
 let end=i===7?'每种 1/6':counts[i-6];text(end,540,405,142*(1+.07*Math.sin(clamp(u*4)*Math.PI)),gold);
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

function finale(i,u,t){
 const exit=i===14?ease((t-totalTime+2.45)/1.25):0;
 const walk=i===14?ease((t-totalTime+2.58)/1.32):0;
 const zoom=i===12?ease(u):1;
 box(0,0,1080,1920,white);logo(t/totalTime,false);
 if(i===12)heading('换个角度，','看右边这位。');
 if(i===13)heading('她看见的隔壁','又是谁？');
 if(i===14)heading('原来，你也是','别人的隔壁。');
 market(460);box(0,458,1080,9,ink);
 for(let j=0;j<18;j++)box(j*60,467,60,36,j%2?ink:gold);
 const left=312-70*zoom;
 for(let j=0;j<2;j++){
   const x=j?814:left;
   const id=j+1;
   register(x,633,id,j?'03':'02');
   const waiting=j?ease((t-(totalTime-2.4))/.76):0;
   const y=j?1202-251*waiting:924+40*Math.sin(walk*Math.PI)+walk*48;
   const xx=x-(j?0:walk*470);
   group(xx,y,9.6,()=>{
     box(-9,14,19,2,'#43886b85');
     const look=v7?(j?-1:1)*ease((t-totalTime+(j?13.2:11.85))/.4)*(1-ease((t-totalTime+3.22)/.42)):0;
     sprite(id,t+id,j?(waiting>0&&waiting<1):walk>0&&walk<1,false,look)
   });
   if(j===0&&exit<.38){frame(x-100,y+173,200,84,coral);text('你',x,y+214,55,white)}
   if(j===1&&i===12){
     const wobble=Math.sin(6*t)*10;group(x,y-237+wobble,1,()=>{frame(-79,-48,158,96,gold);text('她',0,0,55)})
   }
 }
 if(i===13||i===14&&u<.17){
  const a=i===13?ease(u*6):1-ease(u*6);
  group(712,860,a,()=>{
   frame(-315,-101,619,204,white,8);
   for(let h=0;h<7;h++)box(105+h*3,94+h*7,55-7*h,8,ink);
   text('怎么又是',0,-42,53);text('隔壁快呀？',0,38,65,coral)
  })
 }
 if(v7&&i===14&&u>.15&&u<.49){
   const z=ease((u-.15)*11)*(1-ease((u-.39)*10));
   for(let j=0;j<3;j++)group(474+58*j,1002+j*23,z,()=>frame(-13,-13,26,26,white,5))
 }
 if(i===14&&exit>0){
  c.save();c.globalAlpha=exit;
  box(0,0,1080,1920,ink);
  group(540,847,1,()=>{for(let j=0;j<3;j++)group(162*(j-1),0,6,()=>sprite(j,t+j,false,true))});
  text('代码观察人类',540,1012,83,white);
  text('排队实验   02',540,1147,41,gold);
  c.restore()
 }
}
function simulation(){
 const [n,ahead,last]=sim.counters[local];
 const fmt=n=>n.toLocaleString('en-US');
 const done=local>=108;
 box(0,0,1080,1920,ink);logo(t/totalTime,true);
 text('用代码模拟排队',540,233,74,white);
 const bounce=1+.07*Math.sin(Math.PI*clamp((local-108)/10));
 group(540,378,bounce,()=>{
   c.font='900 154px "Arial","Microsoft YaHei"';
   const width=Math.min(620,c.measureText(fmt(n)).width);
   text(fmt(n),-44,0,154,gold,620);
   text('次',width/2+15,20,58,white)
 });
 const k=Math.min(6,Math.floor(local/16));
 const batch=sim.samples[k];
 const phase=clamp((local-k*16)/12);
 c.save();c.beginPath();c.rect(0,480,1080,642);c.clip();
 market(480);
 for(let j=0;j<18;j++)box(j*60,480,60,30,j%2?ink:gold);
 for(let j=0;j<3;j++){
   const x=208+j*332;
   const ts=batch[j];
   const cleared=ts.reduce((sum,v)=>sum+ease((phase-v+.14)/.14),0);
   const rank=1+batch.filter(row=>row[2]<ts[2]).length;
   group(x,589,.88,()=>register(0,0,j,cleared===3?'✓':String(j+1).padStart(2,'0')));
   for(let a=0;a<4;a++){
     const pos=a-cleared;
     if(pos<=-1)continue;
     const hero=a===3;
     const y=760+pos*97;
     const size=hero?3.95:3.04;
     group(x+Math.min(0,pos)*80,y,size*clamp(1+pos),()=>{
      box(-10,13,21,3,'#49867988');
      sprite(hero?j:3+(a+j+k)%3,t*2+a+j,cleared%1!==0)
     })
   }
   if(done){
     group(x,914,ease((local-107-j)/6),()=>{
       frame(-109,-47,218,94,colors[j],6);text(names[j]+' · 第'+rank,0,0,43,j===2?ink:white)
     });
   }
 }
 if(done){
   for(let j=0;j<3;j++)star(448+92*j,733+Math.sin(j*3+t*6)*6,15,gold);
   text('最后一轮的名次',540,1043,42,ink)
 }
 c.restore();
 for(let k=0;k<2;k++){
   const y=1215+k*179;
   const num=k?last:ahead;
   text(k?'我排最后':'至少一边比我快',76,y,54,white,503,'left');
   text(fmt(num)+' 次',1002,y,76,k?mint:gold,411,'right');
   box(78,y+62,924,31,'#385168');
   box(78,y+62,924*num/10000,31,k?mint:gold);
 }
}
function picture(){

 if(i===15)simulation();
 else if(i>=12)finale(i,u,t);
 else if(i<6)laneScene(i,u,t);
 else if(i===11)recap(t);
 else receipt(i,u,t);
 if(i===3){
  group(546,1318,ease(u*5),()=>{
    frame(-248,-77,496,155,white);
    text('又是隔壁快！',0,0,62,coral);
    for(let n=0;n<6;n++)box(-31+n*5,-79-n*7,60-n*10,7,ink)
  })
 }

}
picture();
if(i===14){
  c.save();c.globalAlpha=ease((t-totalTime+.46)/.44);
  box(0,0,1080,1920,'#080e18');c.restore()
}
}

