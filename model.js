"use strict";
function random(seed){
  let state=seed>>>0;
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
}
function ageOn(birth,today){
  const b=new Date(birth+'T00:00:00Z'),t=new Date(today+'T00:00:00Z');
  if(!Number.isFinite(+b)||+b>+t)return NaN;
  const birthday=y=>Date.UTC(y,b.getUTCMonth(),b.getUTCDate());
  let y=t.getUTCFullYear();
  if(+t<birthday(y))y--;
  return y-b.getUTCFullYear()+(t-birthday(y))/(birthday(y+1)-birthday(y));
}
const modes=['各排一队','共排一队','允许换队'];
function customers(seed,count,interval){
  const rnd=random(seed);
  return Array.from({length:count},(_,i)=>({id:i,at:i*interval,work:2+Math.floor(rnd()*12)}));
}
// All times are integer seconds. Finish service before assigning arrivals at the same second.
function queue(list,m,mode,record=false){
  const lines=Array.from({length:mode===1?1:m},()=>[]);
  const tills=Array(m).fill(null),waits=[],frames=[];
  let moves=0,time=0,i=0,done=0;
  const lengths=()=>lines.map((q,k)=>q.length+(tills[k]?1:0));
  const serve=()=>tills.forEach((x,k)=>{
    const q=lines[mode===1?0:k];
    if(!x&&q.length){const p=q.shift();waits[p.id]=time-p.at;tills[k]={id:p.id,end:time+p.work}}
  });
  while(done<list.length){
    tills.forEach((x,k)=>{if(x&&x.end<=time){tills[k]=null;done++}});
    serve();
    while(i<list.length && list[i].at===time){
      const lens=lengths();
      lines[mode===1?0:lens.indexOf(Math.min(...lens))].push(list[i++]);
      serve();
    }
    if(mode===2){
      const lens=lengths(),max=Math.max(...lens),min=Math.min(...lens);
      if(max-min>=2){
        lines[lens.indexOf(min)].push(lines[lens.indexOf(max)].pop());
        moves++;serve()
      }
    }
    if(record)frames.push({lines:lines.map(q=>q.map(p=>p.id)),tills:tills.map(x=>x?.id??-1),done});
    time++;
  }
  return {mean:waits.reduce((a,b)=>a+b,0)/waits.length,max:Math.max(...waits),moves,frames,waits};
}
function runs(n=1000,m=3,count=60,interval=2){
  const result=modes.map(()=>({mean:0,max:0,moves:0}));
  for(let i=0;i<n;i++){
    const c=customers(33000+i,count,interval);
    result.forEach((o,k)=>{
      const run=queue(c,m,k);
      for(const key of Object.keys(o))o[key]+=run[key]/n;
    });
  }
  return result;
}
function metrics(a){
  const sorted=a.slice().sort((x,y)=>x-y);
  const sum=sorted.reduce((s,x)=>s+x,0);
  return {a,sorted,sum,hi:sorted.at(-1),lo:sorted[0],gini:sorted.reduce((s,x,i)=>s+(2*i+1-a.length)*x,0)/(a.length*sum)};
}
function wallet(seed){
  const rnd=random(seed),a=Array(100).fill(100);
  let step=0,paid=0;
  return target=>{
    if(target<step)throw Error('rewind');
    while(step<target){
      const from=Math.floor(rnd()*100);
      let to=Math.floor(rnd()*99); if(to>=from)to++;
      if(a[from]>0){a[from]--;a[to]++;paid++}
      step++;
    }
    return {...metrics(a.slice()),step,paid};
  };
}
function moneyRuns(n=100){
  const results=[100,1000,10000,100000].map(step=>({step,hi:0,lo:0,gini:0}));
  for(let seed=1;seed<=n;seed++){
    const w=wallet(seed);
    for(const obj of results){
      const a=w(obj.step);
      for(const k of ['hi','lo','gini'])obj[k]+=a[k]/n;
    }
  }
  return results;
}
if(typeof module!=='undefined')module.exports={modes,customers,queue,runs,wallet,moneyRuns,ageOn};

