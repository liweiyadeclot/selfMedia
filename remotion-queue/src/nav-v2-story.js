export function secondStory({c,F,i,s,t,d,u,cut,cover,city,sprite,b,g,ink,white,coral,sky,mint,gold,ease,clamp,navy,slate,cream,blue,txt,heavy,panel,star,clip,circle,line,title,car,smallCar,grid}){
 const {scenes,table,best,signal}=cut;
 const cue=(id,p=0)=>scenes[id].pages[p].at[0];
 const tween=(from,to)=>ease((F-from)/(to-from));
 const red='#ff8068';
 function street(){
   const end=i>=13;
   const zoom=end?.95:1-.5*tween(cue(1),cue(1,1)+6);
   const speed=end?0:Math.round(49*ease(t/2.9));
   clip(0,114,270,268,()=>g(-88-speed,114,1.77,city));
   b(0,303,270,79,'#42506b');b(0,304,270,3,ink);
   for(let j=-1;j<10;j++)b(j*38-(end?0:(Math.round(Math.min(1,t/2.7)*266)%38)),355,23,3,'#a1b4c8');
   b(0,373,270,9,ink);b(0,370,270,3,'#e0b28d');
   for(let j=-1;j<12;j++)b(j*25,375,14,4,'#5d7592');
   const glance=tween(cue(13,1)-4,cue(13,1)+12);
   const look=end?.96-1.96*glance:.2-1.2*tween(cue(1)+3,cue(1)+14)+2*tween(cue(1,1)+3,cue(1,1)+13)-tween(cue(2),cue(2)+13);
   const blink=signal.some(at=>F>=at&&F<7+at);
   g(135,323,zoom,()=>{
     if(!end&&i!==0){
       car(-181,0,2.45,0,.85);car(181,0,2.45,2,-.85);
       car(-362,0,2.45,4);car(362,0,2.45,3)
     }
     car(0,0,2.55,1,look,i===0);
     if(blink){
       b(-74,1,12,7,gold);star(-69,4,8,gold);
       b(-11,-69,18,5,gold);
       for(let q=0;q<6;q++)b(-17+q,-67-q,2,1+2*q,gold)
     }
   });
   if(i===0){
     title('导航说，走这条近路','能省 10 分钟');
     panel(55,151,160,37,ink,cream);txt('↑   过桥   ·   最快',135,169,14,mint)
   }else if(!end){
     if(i===1)title('等一下……','怎么都在这儿？');
     else title('原来这条近路','是群发的！');
     for(let j=-1;j<=1;j++){
       const ready=j===0?cue(1,1):cue(2,1)-13+(j+1)*4;
       const k=tween(ready,ready+7);
       if(!k)continue;
       g(135+j*88,210+2*Math.sin(t*4+j),k,()=>{
         panel(-39,-17,78,34,cream);txt('↑ 过桥',0,0,14,ink);b(-4,15,8,4,ink);b(-2,19,4,3,ink)
       })
     }
   }else{
     title(i===13?'我被分到了外环':'前方路口','你会拐过去吗？');
     for(let j=0;j<2;j++){
       const x=13+124*j,focus=j?1-glance:glance;
       b(x+57,205,5,43,slate);
       panel(x,143,117,62,j?'#214774':'#23665d',focus>.5?gold:white);
       txt(j?'外环  ↗':'↖  过桥',x+58,161,13,white);
       txt(j?'20 分钟':'15 分钟',x+58,187,17+focus*2,focus>.5?gold:white);
     }
     if(i===14&&F<signal[0])txt('…',186,248,25,ink)
   }
 }
 function scenery(){
   clip(0,114,270,270,()=>{
     b(0,114,270,270,'#97d0b4');
     for(let j=0;j<67;j++){
       const x=(j*43)%280-8, y=(j*101)%254+121;
       if(j%3===0){circle(x,y,6,'#5aa581');circle(x-1,y-2,5,'#63b995');b(x-1,y+2,2,6,'#448672')}
       else{b(x,y,13,14,'#77ae9d');b(x,y-2,12,12,j%2?'#d0d3b2':'#ffddaf');b(x-1,y-3,14,5,j%2?'#6098bd':'#cf7770');b(x+4,y+4,4,6,'#79a2a4')}
     }
     b(0,216,187,58,'#52abce');b(0,218,185,54,'#71cae3');
     for(let j=0;j<25;j++)b((19*j+Math.floor(t*7))%167,221+(j*7)%46,5+j%11,1,'#b9e5e8')
   });
 }
 const startX=120,baseY=338,topY=164;
 function route(j,tone){
   const x=j?226:44;
   for(const [w,col] of [[29,ink],[25,cream],[21,'#455977'],[8,tone]]){
     c.save();c.lineJoin='round';c.lineCap='round';c.strokeStyle=col;c.lineWidth=w;
     c.beginPath();c.moveTo(startX,baseY);c.lineTo(x,baseY);c.lineTo(x,topY);c.lineTo(startX,topY);c.stroke();c.restore()
   }
   if(!j)for(const y of [213,273])for(const x of [25,58]){b(x,y,5,8,ink);b(x+1,y,3,4,white)}
 }
 function travel(j,p,id,scale=1,ghost=false){
   const x=j?226:44,sgn=j?1:-1;
   const span=Math.abs(x-startX),distance=baseY-topY;
   const pos=clamp(p)*(span*2+distance);
   let a=x,y=baseY,h=0;
   if(pos<span){a=startX+sgn*pos;h=sgn}
   else if(pos<span+distance)y-=pos-span;
   else{a=x-sgn*(pos-span-distance);y=topY;h=-sgn}
   c.save();
   if(ghost)c.globalAlpha=.58;
   smallCar(Math.round(a),Math.round(y),id,h*Math.PI/2,scale);
   c.restore()
 }
 function board(n,focus,empty=false){
   for(let j=0;j<2;j++){
     const x=j?141:9,col=j?blue:n>50?red:mint;
     const label=j?'外环 20 分钟':(empty?'空桥 ':'过桥 ')+table[n].bridge/60+' 分钟';
     panel(x,117,120,31,ink,focus===j?gold:ink);
     txt(label,x+60,133,14,focus===j?gold:col,113);
   }
 }
 function marks(){
   for(let j=0;j<2;j++){
     const y=j?baseY:topY;
     circle(startX,y,13,ink);circle(startX,y,10,j?gold:coral);
     txt(j?'起':'终',startX,y,12,j?ink:white)
   }
 }
 function sign(a,z,col=gold){
   panel(70,207,130,75,ink);
   txt(a,135,229,13.5,white,120);txt(z,135,259,19,col,119)
 }
 function footLabel(label){b(0,359,270,24,navy);txt(label,135,371,10.4,white,256)}
 function comparison(){
   title('同样开了 20 分钟','如果走外环，早到 10 分钟');
   const m=20*tween(cue(9),cue(9,1)+27);
   for(let j=0;j<2;j++){
     const y=114+j*122;
     const part=m/(j?20:30);
     clip(0,y,270,120,()=>{
       g(-75,y-49,1.12,city);
       b(0,y+70,270,50,'#454a69');
       for(let q=0;q<11;q++)b(q*27,y+111,14,2,cream);
       b(0,y,270,31,navy);
       txt(j?'如果走外环':'实际走桥',14,y+16,13,j?blue:mint,125,'left');
       txt(j?(m===20?'已到达':'还要 '+Math.ceil(20-m)+' 分钟'):'还要 '+Math.ceil(30-m)+' 分钟',254,y+16,14,gold,116,'right');
       for(let q=0;q<6;q++)for(let k=0;k<2;k++)b(227+6*k,y+70+q*6,6,6,(k+q)%2?white:ink);
       b(233,y+41,2,30,ink);b(233,y+41,22,13,coral);txt('终',244,y+48,9);
       if(!j)for(let q=-2;q<=1;q++)if(q)car(28+179*part+q*53,y+88,.77,q===1?2:0,0,m<20);
       c.save();if(j)c.globalAlpha=.65;
       car(28+179*part,y+88,.82,1,j?0:1,m<20);c.restore()
     })
   }
   footLabel('已行驶 '+Math.floor(m)+' 分钟  ·  半透明车辆为假设对照')
 }
 function map(){
   const rewind=i===10, split=i===11;
   const reset=tween(cue(10)+2,cue(10,1)-16);
   const load=tween(cue(8)+11,cue(8,2)+16);
   const n=rewind&&reset<1?Math.round(20*(1-reset))*5:split||rewind?best.n:i===8?5*Math.round(20*load):0;
   const delay=table[n].bridge/60;
   const pass=cue(11,1)+14,finish=cue(11,3)+12;
   const minutes=split?(F<pass?15*tween(cue(11)-8,pass):15+5*tween(cue(11,2)-5,finish)):0;
   const selected=i===4?(F<cue(4,1)?-1:F<cue(4,3)?1:0):i===11?(F<cue(11,2)?0:1):0;
   const heads={
    4:['同一个目的地','两条路怎么选？'],
    5:['导航推荐','过桥能省 10 分钟'],
    6:['另外 99 个人','也都选了过桥！'],
    7:['10 分钟的前提','桥上还没车'],
    8:['第一轮 · 都走桥',n+' 辆车  ·  '+delay+' 分钟'],
    10:reset<1?['倒回出发前','再跑一次']:['第二轮 · 分开走','25 辆过桥，75 辆走外环'],
    11:['第二轮 · 已过 '+Math.floor(minutes)+' 分钟','到达终点   '+(minutes>=20?100:minutes>=15?25:0)+' / 100']
   };
   title(...heads[i],i===8&&delay>20?red:gold);
   scenery();
   route(0,n>50?coral:mint);route(1,blue);
   marks();
   board(n,i===10?-1:selected,n===0&&i!==10);
   if(i===4||i===5){
     const idx=selected===1?1:0;
     const p=idx===1?tween(cue(4,1),cue(4,3)):tween(cue(4,3),cue(5));
     if(selected>=0&&i===4)travel(idx,.1+p*.8,idx?0:1,1.6);
     if(i===5){
       travel(0,.06+.33*tween(cue(5,1),cue(6)),1,1.8);
       sign('我选','过桥！')
     }else{
       sign('出发前','你选哪条？')
     }
   }else if(i===6){
     const a=Math.round(99*tween(cue(6)+4,cue(6)+47));
     panel(70,183,128,139,ink);
     for(let j=0;j<a;j++)smallCar(84+j%10*11.2,197+12.4*Math.floor(j/10),[0,2,3,4,5][j%5],0,.88);
     travel(0,.40+.05*u,1,1.5)
   }else if(i===7){
     sign('出发前','0 辆车');
     for(let j=0;j<3;j++)star(47+(j-1)*14,245+14*Math.sin(t*3+j*6),3,white)
   }else if(i===8||rewind){
     if(!rewind||reset<1){
       const count=Math.round(n*.24);
       for(let j=0;j<count;j++){
         const q=.085+j*.034+(.04*(rewind?1-reset:load));
         travel(0,q,j===Math.floor(count/2)?1:[0,3,2,4,5][j%5],.86)
       }
       sign(rewind?'倒带中':'桥上车辆',n+' 辆',n>50?red:gold);
       if(rewind)for(let k=0;k<6;k++)b(0,148+Math.round((F*4+k*34)%204),270,2,'#fffbee60')
     }else{
       const p=tween(cue(10,1),cue(11));
       sign('过桥 25 辆','外环 75 辆',blue);
       travel(0,.05+.075*p,0,1.65);travel(1,.05+.075*p,1,1.65)
     }
   }else if(split){
      const count=minutes>=20?100:minutes>=15?25:0;
      const second=F>=cue(11,2);
      for(let j=0;j<2;j++){
        const p=minutes/(j?20:15);
        if(p<1){
          const scale=(second===!!j)?1.8:1.32;
          travel(j,.066+.89*p,j?1:0,scale);
        }
      }
      sign(second?'红车走外环':'蓝车过桥',count===100?'全到齐了':count===25&&!second?'25 辆到达':second?'还差 75 辆':'跟上蓝车',second?red:blue);
      if(count>0){
         star(101,150,3,gold);
         if(second)star(138,150,3,gold)
      }
   }
   footLabel(i===8||i===7?'桥上每增加 5 辆车，过桥用时增加 1 分钟':i===10&&reset===1||split?'蓝车过桥  ·  红车走外环':'模拟设定 · 同时选路，途中不改道')
 }
 function result(){
   title('等到 100 辆车全到齐','分开走，早了 10 分钟');
   for(let j=0;j<2;j++){
     const y=120+115*j;
     const p=j?tween(cue(12,1)-9,cue(12,2)):tween(cue(12)-12,cue(12,1)-12);
     const x=30+p*(j?131:198);
     b(11,y,248,107,'#223c56');
     txt(j?'第二轮  分开走':'第一轮  都走桥',21,y+21,14,white,150,'left');
     txt(j?'20 分钟':'30 分钟',247,y+21,16,j?mint:red,85,'right');
     b(29,y+76,200,6,slate);b(29,y+76,x-29,6,j?mint:red);
     car(x,y+59,.8,j?0:1,0,p<1);
     for(let k=0;k<=3;k++)txt(k*10,29+66*k,y+94,10,cream);
   }
   footLabel('从同时出发到全部抵达  ·  单位为分钟')
 }
 if(i<=2||i>=13)street();
 else if(i===3)grid();
 else if(i===9)comparison();
 else if(i===12)result();
 else map()
}
