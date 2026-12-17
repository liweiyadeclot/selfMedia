function finale(i,u,t){
 const exit=i===14?ease((u-.52)*2.15):0;
 const walk=i===14?ease((u-.5)*2.25):0;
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
     sprite(id,t+id,j?(waiting>0&&waiting<1):walk>0&&walk<1)
   });
   if(j===0&&exit<.38){frame(x-100,y+173,200,84,coral);text('你',x,y+214,55,white)}
   if(j===1&&i===12){
     const wobble=Math.sin(6*t)*10;group(x,y-237+wobble,1,()=>{frame(-79,-48,158,96,gold);text('她',0,0,55)})
   }
 }
 if(i===13||i===14&&u<.5){
  const a=i===13?ease(u*6):1-ease(u*2);
  group(712,860,a,()=>{
   frame(-315,-101,619,204,white,8);
   for(let h=0;h<7;h++)box(105+h*3,94+h*7,55-7*h,8,ink);
   text('怎么又是',0,-42,53);text('隔壁快呀？',0,38,65,coral)
  })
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
function filmV3(i,u,t){
 const {cues,frames}=edit[i],elapsed=u*frames/30;
 if(i>=12)finale(i,u,t);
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
 const tail=i===14?ease((u-.51)*2.2):0;
 c.save();c.globalAlpha=1-tail;
 box(0,1553,1080,367,ink);box(61,1553,944,4,white);
 const idx=cues.length>1&&elapsed>=cues[1][1]-.035?1:0;
 const caption=cues[idx][0].replace(/[。，]$/,'');
 text(caption,526,1666,caption.length>13?55:62,i===3||i===13||idx?gold:white,912);
 text('CHECKOUT   /   02',61,1826,28,'#c4d3d9',375,'left');
 for(let j=0;j<edit.length;j++)box(551+30*j,1818,21,11,i>=j?gold:'#526071');
 c.restore();
 if(i===14){c.save();c.globalAlpha=ease((u-.883)/.114);box(0,0,1080,1920,'#080e18');c.restore()}
}

