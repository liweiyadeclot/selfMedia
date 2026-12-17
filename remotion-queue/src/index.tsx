import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Composition, Interactive, interpolate, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import type {Caption} from '@remotion/captions';
import timing from './timing.json';
import sim from './simulation.json';
import {draw} from './queue-art';

const bg='#15263b';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const inSim=(f:number)=>f>=sim.start && f<sim.start+sim.frames;
const hasExperiment=(id:string)=>id==='QueueBestieV7'||id==='QueueBestieV8';
const sourceFrame=(f:number)=>f<sim.start ? f : Math.max(sim.start-1,f-sim.frames);
const v7Scenes=timing.scenes.map(s=>({...s,start:s.start+(s.start>=sim.start?sim.frames:0)}));
v7Scenes.splice(6,0,{...timing.scenes[5],start:sim.start,frames:sim.frames});

function Scene(){
  const ref=useRef<HTMLCanvasElement>(null);
  const frame=useCurrentFrame();
  const {fps,durationInFrames,id}=useVideoConfig();
  const v7=hasExperiment(id);
  useLayoutEffect(()=>{
    const original=v7?sourceFrame(frame):frame;
    const i=timing.scenes.findLastIndex(s=>s.start<=original);
    const shot=timing.scenes[i];
    draw(ref.current!,v7&&inSim(frame)?15:i,(original-shot.start)/shot.frames,frame/fps,durationInFrames/fps,v7,frame-sim.start);
  },[frame,fps,durationInFrames,v7]);
  return <canvas width={1080} height={1920} ref={ref}/>;
}

// Measured attacks in the edited WAV, including the six-frame lead-in.
const complaintStarts=[7665,7805,8235,8340,8420,8555,8700,8855,9065,9255];
const connectedStarts=[...complaintStarts.slice(0,8),8985,9175];
function Words(){
  const frame=useCurrentFrame();
  const {fps,durationInFrames,id}=useVideoConfig();
  const v7=hasExperiment(id);
  const starts=id==='QueueBestieV8'?connectedStarts:complaintStarts;
  const ms=(v7?sourceFrame(frame):frame)*1000/fps;
  const local=frame-sim.start;
  const experiment=v7&&inSim(frame);
  const caption=local<44?'我不服，写了段代码':local<108?'让它替我排一万次队':'垫底的次数，差不多一半？';
  const page=timing.pages.findLast(p=>p.at<=ms+40);
  if(!page)return <AbsoluteFill style={{top:1553,height:367,backgroundColor:bg}}/>;
  const words:Caption[]=(id==='QueueBestieV6'||v7) && page.scene===3
    ? page.words.map((w,j)=>({...w,startMs:starts[j],endMs:starts[j+1]??w.endMs}))
    : page.words;
  const visible=words.filter(w=>!/[，。]$/.test(w.text)||w!==words[words.length-1]);
  return <AbsoluteFill style={{top:1553,height:367,backgroundColor:bg,opacity:interpolate(frame,[durationInFrames-79,durationInFrames-55],[1,0],clamp),fontFamily:'Microsoft YaHei, sans-serif'}}>
    <div style={{display:'flex',position:'absolute',top:36,left:50,right:85,height:126,alignItems:'center',justifyContent:'center',fontSize:Math.min(67,Math.floor(907/visible.length)),fontWeight:900,whiteSpace:'nowrap'}}>
      {experiment?<span style={{color:'#ffce41'}}>{caption}</span>:visible.map((word,j)=><span key={word.startMs+'_'+j} style={{color:word.startMs<=ms+18?'#ffce41':'#fffbee',
        translate:'0 '+interpolate(ms-word.startMs,[-40,38,167],[0,-5,0],clamp)+'px'}}>{word.text}</span>)}
    </div>
    <div style={{position:'absolute',top:209,left:86,display:'flex',gap:8}}>
      {(v7?v7Scenes:timing.scenes).map((s,j)=><div key={j} style={{backgroundColor:'#3d5464',height:10,width:v7?48:51}}>
        <div style={{backgroundColor:frame>=s.start&&frame<s.start+s.frames?'#ffce41':'#60d2ac',height:10,width:interpolate(frame,[s.start,s.start+s.frames],[0,v7?48:51],clamp)}}/>
      </div>)}
    </div>
  </AbsoluteFill>;
}
const Art=Interactive.create({Component:Scene,layout:'absolute-fill'});
const Subtitles=Interactive.create({Component:Words,layout:'absolute-fill'});
const Film=()=>{
 const {id}=useVideoConfig();
 const suffix=hasExperiment(id)?'-v7':'';
 const voice=id==='QueueBestieV8'?'bestie-v8.wav':id==='QueueBestieV6'?'bestie-v6.wav':'bestie'+suffix+'.wav';
 return <AbsoluteFill style={{backgroundColor:bg}}>
  <Art name="像素超市与小票"/>
  <Subtitles name="MiniMax 逐字字幕"/>
  <Audio name="温暖闺蜜" src={staticFile(voice)} volume={1}/>
  <Audio name="配乐" src={staticFile('music'+suffix+'.wav')} volume={0.99}/>
  <Audio name="脚步与小票" src={staticFile('foley'+suffix+'.wav')} volume={1}/>
</AbsoluteFill>;
};
const Root=()=> <>{['QueueBestie','QueueBestieV6','QueueBestieV7','QueueBestieV8'].map(id=>
  <Composition key={id} id={id} component={Film} fps={30} width={1080} height={1920} durationInFrames={timing.frames+(hasExperiment(id)?sim.frames:0)}/>
)}</>;
registerRoot(Root);

