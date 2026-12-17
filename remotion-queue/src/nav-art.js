import timeline from './nav-data.json';
import {palette} from './nav-palette';
import {secondStory} from './nav-v2-story';

export function render(canvas,F,cover=false,cut=timeline){
 const c=canvas.getContext('2d',{alpha:false});
 c.setTransform(4,0,0,4,0,0);
 const {city,sprite,box:b,group:g,ink,white,coral,sky,mint,gold,ease,clamp}=palette(c);
 const {scenes,frames,table,best}=cut;
 const i=scenes.findLastIndex(s=>s.start<=F),s=scenes[i];
 const t=F/30,d=(F-s.start)/30,u=(F-s.start)/((scenes[i+1]?.start||frames)-s.start);
 const navy='#101d35',slate='#36516a',cream='#fff6df',blue='#81c9ff',sea='#96ebd4';
 const colors=[sky,coral,gold,mint,'#ba99ef','#f7956e'];
 function txt(label,x,y,size,col=white,limit=240,align='center'){
   c.font='900 '+size+'px "Arial","Microsoft YaHei",sans-serif';
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;
   c.fillText(String(label),x,y,limit)
 }
 function heavy(label,x,y,size,col=gold,limit=235){
   txt(label,x+1,y+1.6,size,'#080e20',limit);txt(label,x,y,size,col,limit)
 }
 function panel(x,y,w,h,color,stroke=ink){
  b(x+2,y,w-4,h,stroke);b(x,y+2,w,h-4,stroke);
  b(x+2,y+2,w-4,h-4,color);
 }
 function star(x,y,r,col){
   b(x-r,y,2*r+1,1,col);b(x,y-r,1,2*r+1,col);b(x-1,y-1,3,3,col)
 }
 function clip(x,y,w,h,draw){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();draw();c.restore()}
 function circle(x,y,r,color){for(let a=-r;a<=r;a++){const q=Math.round(Math.sqrt(r*r-a*a));b(x-q,y+a,q*2+1,1,color)}}
 function line(x,y,x1,y1,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 function top(){
   for(let a=0;a<5;a++)for(let j=0;j<5;j++)if(a===2||j===2||a===j||a+j===4)b(15+a*2,18+j*2,2,2,coral)
   txt('代码观察人类',30,23,9.4,white,124,'left');
   txt('导航实验',253,23,8.6,mint,76,'right');
   b(15,34,239,1,'#5a728c');b(15,33.5,239*F/frames,2,coral)
 }
 function title(h,b,col=gold){
   txt(h,135,58,18.8,white,235);heavy(b,135,90,25,col,235)
 }
 function car(x,y,k,id,look=0,moving=false,blinker=false){
   g(Math.round(x),Math.round(y),k,()=>{
     const f=colors[id];
     b(-31,12,63,3,'#101c3288');
     b(-24,-8,41,11,navy);b(-23,-7,39,7,'#435c72');
     b(10,-11,3,11,ink);b(8,-12,4,2,ink);
     b(-12,-7,16,8,ink);b(-10,-6,12,5,f);b(-8,-4,2,3,white);
     g(-4,-7,1,()=>sprite(id,t,false,true,look));
     b(12,-8,3,9,ink);b(14,-7,2,8,'#8cdaf3');b(16,-5,2,6,'#cefffc');b(18,-3,2,4,ink);
     b(-29,-3,46,13,navy);b(-31,0,61,10,navy);b(-29,-1,45,9,f);b(12,1,15,7,f);
     b(-27,0,37,1,white);b(15,2,10,1,white);b(-27,6,53,2,'#12233f33');
     b(-7,2,5,1,ink);b(-29,1,4,3,moving?'#942c32':'#ffaf82');
     b(24,2,4,3,white);b(25,5,4,1,gold);b(26,7,5,2,'#a4bfd2');
     if(blinker){b(21,3,4,3,gold);star(26,4,4,gold)}
     for(let h of [-18,17]){
       circle(h,9,6,navy);circle(h,9,3,'#94a8b6');b(h-1,8,3,3,ink);
       const angle=moving?t*11:1;b(h+Math.round(2*Math.cos(angle)),9+Math.round(2*Math.sin(angle)),1,1,white);
     }
   })
 }
 function smallCar(x,y,id,rot=0,k=1){
   g(x,y,k,()=>{
     c.rotate(rot);b(-4,-6,8,12,navy);b(-5,-4,10,8,navy);b(-3,-5,6,10,colors[id]);b(-3,-3,6,2,'#273c59');
     b(-2,-3,3,1,'#accce0');b(-3,2,6,1,'#3c4962');b(-3,-5,2,1,white);b(1,-5,2,1,white);
     b(-3,4,2,1,'#ff8274');b(1,4,2,1,'#ff8274')
   })
 }
 function street(){
   const close=i>=13;
   const zoom=cover?.52:i===0?1:close?1-.09*ease((d-.1)*2):1-.48*ease(d*1.4);
   const bgSpeed=i===0?Math.round(36*ease(t/2.8)):36;
   clip(0,114,270,268,()=>{g(-120-bgSpeed,114,1.77,city)});
   b(0,303,270,79,'#42506b');b(0,304,270,3,ink);
   for(let j=-1;j<9;j++)b(j*38-(i===0?Math.floor(t*120)%38:0),353,23,3,'#a1b4c8');
   b(0,373,270,9,ink);b(0,370,270,3,'#e0b28d');
   for(let j=-1;j<12;j++)b(j*25,375,14,4,'#5d7592');
   const look=i===1?-ease((d-.28)*4)+2*ease((d-1.29)*4):close?-ease((t-scenes[13].start/30-.57)*2)+1.8*ease((t-scenes[14].start/30-.2)*3):.26;
   g(135,322,zoom,()=>{
     if(i===1){
       car(-181,0,2.45,0,1);car(181,0,2.45,2,-1);
       car(-362,0,2.45,4);car(362,0,2.45,3);
     }
     car(0,0,2.55,1,look,i===0,close&&Math.sin(t*12)>0);
   });
   if(i===0){
     title('导航说走这条','能省 10 分钟');
     panel(56,147,158,37,ink,cream);txt('↑   过桥   ·   最快',135,165,14,mint);
   }else if(i===1){
     title('等一下……','你们也走这儿？');
     for(let j=-1;j<=1;j++){
       g(135+j*88,206+2*Math.sin(t*4+j),ease((d-.33-j*.11)/.35),()=>{
        panel(-40,-17,80,34,cream);txt('过桥 ↑',0,0,14,ink);b(-4,15,8,4,ink);b(-2,19,4,3,ink)
       })
     }
   }else{
     title(i===13?'如果你分到外环':'前方路口','你会选哪条路？');
     for(let j=0;j<2;j++){
       const x=13+124*j;
       panel(x,143,117,62,j?'#214774':'#23665d',white);
       txt(j?'外环  ↗':'↖  过桥',x+58,161,13,white);
       txt(j?'20 分钟':'15 分钟',x+58,187,19,j?white:gold);
       b(x+57,205,4,42,slate)
     }
     if(i===14)txt('…',186,249,22,ink)
   }
 }
 function map(){
   const n=i===6?Math.min(20,5*Math.floor(d*1.48)):0;
   const green=i===4?'#829d99':mint,ring=i===5||i===6?'#859c9e':blue;
   const heads=[['同一起点和终点','两条路怎么选？'],['假设外环够宽','始终 20 分钟'],['过桥是条近路','空桥 10 分钟'],['桥上每多 5 辆车','每辆多花 1 分钟'],['同一刻看导航','都选过桥呢？']];
   title(...heads[i-3]);
   b(0,116,270,265,'#95ceb6');
   for(let j=0;j<46;j++){
     const x=(j*43)%280-8, y=(j*101)%223+130;
     if(j%3===0){circle(x,y,6,'#5aa581');circle(x-1,y-2,5,'#63b995');b(x-1,y+2,2,6,'#448672')}
     else{b(x,y,13,14,'#77ae9d');b(x,y-2,12,12,j%2?'#d0d3b2':'#ffddaf');b(x-1,y-3,14,5,j%2?'#6098bd':'#cf7770');b(x+4,y+4,4,6,'#79a2a4')}
   }
   b(0,218,190,58,'#52abce');b(0,220,187,53,'#71cae3');
   for(let j=0;j<22;j++)b((19*j+Math.floor(t*7))%166,225+(j*7)%43,5+j%11,1,'#b9e5e8');
   const A=[[116,339],[65,339],[65,154],[116,154]],B=[[116,339],[218,339],[218,154],[116,154]];
   for(const [points,color] of [[A,green],[B,ring]]){
     for(const [w,col] of [[25,ink],[21,cream],[17,'#455977'],[8,color]]){
       c.lineJoin='round';c.lineCap='round';c.strokeStyle=col;c.lineWidth=w;c.beginPath();
       points.forEach(([x,y])=>c.lineTo(x,y));c.stroke()
     }
   }
   for(const y of [213,273])for(const x of [49,76]){b(x,y,5,8,ink);b(x+1,y,3,4,white)}
   for(let j=0;j<2;j++){
     circle(116,j?339:154,13,ink);circle(116,j?339:154,10,j?gold:coral);
     txt(j?'起':'终',116,j?339:154,12,j?ink:white)
   }
   for(let j=0;j<2;j++){
     const x=j?150:12;
     if((i===4&&!j)||(i===5&&j)||i===6&&!j)continue;
     panel(x,174,108,37,ink);txt((j?'外环 20':'过桥 '+table[n].bridge/60)+' 分',x+54,192,13.5,j?blue:mint);
   }
   for(let j=0;j<2;j++){
     if(i===6||i===7||i===4&&!j||i===5&&j)continue;
     let length=j?102:51;const r=((t*.37+j*.19)%1)*(length*2+185);
     let x=j?218:65,y=339;
     if(r<length)x=116+(j?1:-1)*r;
     else if(r<length+185)y=339-r+length;
     else {x+=(j?-1:1)*(r-length-185);y=154}
     smallCar(x,y,j?0:1,(j?1:-1)*(r<length?1:r>=length+185?-1:0)*Math.PI/2,1.35);
   }
   if(i===6){
     for(let j=0;j<n;j++)smallCar(61+8*(j%2),300-11*Math.floor(j/2),1,0,.76);
     panel(99,226,158,49,ink);txt(n+' 辆车上桥',178,240,11,mint);txt('用时 '+table[n].bridge/60+' 分钟',178,260,14.5,gold)
   }else if(i===7){
     const fill=ease((u-.23)/.63);
     for(let j=0;j<Math.round(14*fill);j++)smallCar(65,318-j*12,(j+1)%6,0,.85);
     panel(85,226,173,49,ink);txt('出发前统一推荐',171,240,11,white);txt('过桥   ·   10 分钟',171,260,15,gold)
   }
 }

 function grid(){
   const n=Math.round(100*ease(u*1.47));
   title('我用代码造了座城',n+' 辆车同时出发');
   b(12,121,246,221,'#263f58');
   for(let k=0;k<10;k++){
     b(17+24*k,126,20,210,'#324f68');
     for(let j=0;j<10;j++)b(25+24*k,j*21+132,3,6,'#7893a7')
   }
   for(let j=0;j<n;j++)smallCar(27+(j%10)*24,135+Math.floor(j/10)*21-9*ease((u-.83)*6),j%6,0,1.49);
   txt('同时选路，途中不改道',135,364,13,mint);
 }
 function lots(){
   const n=i===8?100:i===9?100-Math.round(10*ease(u*2.5))*5:best.n;
   const r=table[n];
   const heads={8:['100 辆车全上桥','10 分钟 → 30 分钟'],9:['各走一半','两边都是 20 分钟'],11:['只让 25 辆车上桥','过桥只用 15 分钟'],12:['100 辆车平均用时','18 分 45 秒']};
   const progress=i===12?ease((u-.19)/.34):0;
   if(i===12&&u<.54)title('75 辆车走外环','外环用时 20 分钟');
   else title(...heads[i],i===8?'#ff8974':gold);
   for(let j=0;j<2;j++){
     if(progress>=1)break;
     c.save();c.globalAlpha=1-progress;
     const y=119+113*j,m=j?100-n:n,shade=j?blue:mint;
     b(12,y,246,108,'#284158');b(12,y,246,3,shade);
     txt((j?'外环':'过桥')+'  '+m+' 辆',21,y+19,13,shade,123,'left');
     txt(!m?'空着':(j?r.ring:r.bridge)/60+' 分钟',247,y+19,15,white,97,'right');
     for(let p=0;p<100;p++){
       const x=24+11.65*(p%20), yy=y+40+14.3*Math.floor(p/20);
       if(p<m)smallCar(x,yy,((j?n:0)+p)%6,0,.97);
       else b(x-2,yy-1,4,2,'#43617a')
     }
     c.restore();
   }
   if(i===12&&progress>0){
     c.save();c.globalAlpha=progress;
     b(12,119,246,222,'#223850');
     const p=ease((u-.44)/.26);
     for(let j=0;j<2;j++){
       const y=142+62*j;
       txt(j?'外环 75 辆 × 20 分钟':'过桥 25 辆 × 15 分钟',26,y,13,j?blue:mint,218,'left');
       b(26,y+16,218,12,ink);
       b(26,y+16,(j?174.4:43.6)*progress,12,j?blue:mint)
     }
     txt('合计 1,875 分钟 ÷ 100 辆',135,265,14,white);
     b(26,285,218,1,slate);
     if(p>0){
       c.save();c.globalAlpha=p;
       txt('平均每辆省下 75 秒',135,313,18,gold);
       c.restore()
     }
     c.restore();
   }
   txt(i===8?'比走外环多了 10 分钟':i===9?'平均用时随分流变化':i===11?'其余 75 辆车走外环':'与两条路各走 50 辆相比',135,363,12.2,gold);
 }
 function graph(){
   const k=Math.round(100*ease(u*1.67)),reveal=ease((u-.56)*4);
   title('过桥车辆从 0 到 100',k+1+' 种分法');
   const X=v=>42+1.96*v,Y=v=>291-(v/60-18)*10.6;
   b(11,119,248,222,'#223850');
   txt('平均用时（分钟）',24,139,10,white,180,'left');
   for(let v of [20,25,30]){
     txt(v,26,Y(v),9,blue);b(42,Y(v),198,.5,'#57718a')
   }
   for(let v of [0,25,50,75,100])txt(v,X(v),305,9,white);
   txt('上桥车辆数',139,326,10,white);
   for(let j=1;j<=k;j++)line(X(j-1),Y(table[j-1].avg),X(j),Y(table[j].avg),mint,2.2);
   circle(Math.round(X(k)),Math.round(Y(table[k].avg)),4,white);
   if(reveal>0){
     c.save();c.globalAlpha=reveal;
     const x=X(best.n),y=Y(best.avg);circle(x,Math.round(y),5,gold);line(x,y-4,x,239,gold,1.4);
     panel(49,212,96,29,gold);txt('最低点',97,226,13,ink);
     c.restore();
   }
   txt('哪种分法，大家平均最快？',135,364,12,gold)
 }
 b(0,0,270,480,ink);
 top();
 if(cut.signal)secondStory({c,F,i,s,t,d,u,cut,cover,city,sprite,b,g,ink,white,coral,sky,mint,gold,ease,clamp,navy,slate,cream,blue,txt,heavy,panel,star,clip,circle,line,title,car,smallCar,grid});
 else if(i<=1||i>=13)street();
 else if(i===2)grid();
 else if(i<8)map();
 else if(i===10)graph();
 else lots();
 b(0,382,270,98,ink);
 if(cover){
   b(0,36,270,78,ink);
   heavy('都走最快的路',135,60,24,white);heavy('会更快吗？',135,93,27);
   txt('100 辆车的导航实验',135,411,15,mint);return
 }
 const p=s.pages.findLast(q=>q.at[0]<=F+1)||s.pages[0];
 const end=cut.signal?ease((F-frames+53)/20):ease((F-frames+69)/29);
 c.save();c.globalAlpha=1-end;
 const size=Math.min(16.6,226/p.text.length);
 [...p.text].forEach((ch,j)=>txt(ch,131+(j-(p.text.length-1)/2)*size,407-(Math.sin(Math.PI*clamp((F-p.at[j]+1)/6))*1.1),size,F+1>=p.at[j]?gold:white));
 for(let a=0;a<scenes.length;a++)b(21+a*15.1,432,12,2.5,a<i?mint:a===i?gold:slate);
 c.restore();
 if(end>0){
   c.save();c.globalAlpha=end;
   b(0,0,270,480,ink);
   for(let j=0;j<3;j++)car(60+75*j,196,1,j,0,false);
   heavy('代码观察人类',135,245,24,white);
   txt('下个路口见',135,281,14.5,gold);
   for(const [x,y] of [[41,146],[205,158],[98,128],[235,310],[53,289]])star(x,y,3,mint);
   c.restore()
 }
 c.save();c.globalAlpha=ease((F-frames+14)/12);b(0,0,270,480,'#080f1e');c.restore()
}
