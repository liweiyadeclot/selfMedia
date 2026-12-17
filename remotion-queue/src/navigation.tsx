import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {render} from './nav-art';
import data from './nav-data.json';
import second from './nav-v2-data.json';
const Drive=()=>{
 const frame=useCurrentFrame();
 const canvas=useRef<HTMLCanvasElement>(null);
 const v2=useVideoConfig().id==='NavigationV2';
 useLayoutEffect(()=>render(canvas.current,frame,false,v2?second:data),[frame,v2]);
 return <AbsoluteFill style={{backgroundColor:'#15263b'}}>
  <canvas ref={canvas} width={1080} height={1920}/>
  <Audio src={staticFile(v2?'nav-v2-mix.wav':'nav-mix.wav')}/>
 </AbsoluteFill>
};
registerRoot(()=> <>
 <Composition component={Drive} id="Navigation" width={1080} height={1920} fps={30} durationInFrames={data.frames}/>
 <Composition component={Drive} id="NavigationV2" width={1080} height={1920} fps={30} durationInFrames={second.frames}/>
</>);
