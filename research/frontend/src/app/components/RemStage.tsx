"use client";
import {useEffect,useRef,useState,type ComponentProps} from "react";
import dynamic from "next/dynamic";
import {createRig,type Pose} from "@/lib/expressions";
import type Avatar from "./Avatar";
const Legacy=dynamic(()=>import("./Avatar"),{ssr:false});
type Props=ComponentProps<typeof Avatar> & {preset?:string};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
export default function RemStage(props:Props){
  const canvas=useRef<HTMLCanvasElement>(null),latest=useRef(props);
  const [mode,setMode]=useState<"2D"|"3D">("2D");
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{latest.current=props},[props]);
  useEffect(()=>{
    const el=canvas.current;
    if(!el||mode!=="2D")return;
    const abort=new AbortController(),motion=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0,last=0,t=0,look=0,tilt=0,jaw=0;
    const fail=()=>{if(!abort.signal.aborted){setFailed(true);setMode("3D")}};
    el.addEventListener("webglcontextlost",fail);
    const resize=new ResizeObserver(()=>{
      const ratio=Math.min(devicePixelRatio,1.65);
      el.width=Math.max(1,Math.round(el.clientWidth*ratio));
      el.height=Math.max(1,Math.round(el.clientHeight*ratio));
    });
    resize.observe(el);
    createRig(el,abort.signal).then(draw=>{
      if(abort.signal.aborted)return;
      const tick=(now:number)=>{
        frame=requestAnimationFrame(tick);
        if(document.hidden||el.offsetWidth===0||now-last<16)return;
        const dt=Math.min(.05,(now-last)/1000);last=now;
        const {presence:p,thinking,listening,speech,cues}=latest.current;
        const audio=speech.current, cue=cues.current;
        const active=cue&&cue.until>now?cue.name:latest.current.preset||"";
        const left=cue?(cue.until-now)/1000:0;
        const reduced=motion.matches;
        const smile=["smile","laugh","smirk","caught"].includes(active);
        const stare=active==="stare";
        const frown=["pout","firm","stare"].includes(active);
        const moving=reduced?0:1;
        t+=dt*moving;
        const ease=1-Math.exp(-dt*7);
        look+=((thinking?-.43:listening?.12:0)-look)*ease;
        tilt+=((active==="tilt"||active==="smirk"||active==="caught"?6:p.mood==="shy"?3:0)-tilt)*ease;
        jaw+=((audio.speaking?clamp(audio.level*2.35):0)-jaw)*(1-Math.exp(-dt*23));
        const pose:Pose={
          ParamMouthExpression:smile?1:frown?-1:active?0:p.mood==="playful"?1:p.mood==="irritated"?-1:0,
          ParamDeathStare:stare?1:0,ParamEyesSmile:smile?.42:0,
          ParamMouthOpenY:jaw,ParamMouthForm:audio.speaking&&audio.mouth==="oh"?-.2:0,
          ParamEyeBallY:look*moving
        };
        if(Math.abs(tilt)>.1)pose.ParamAngleZ=tilt*moving;
        if(active==="nod")pose.ParamAngleY=Math.sin(left*9)*4*moving;
        if(stare)pose.ParamEyesOpen=.85;
        if(active==="caught"&&!reduced){
          const ms=3000-left*1000;
          if(ms<340)pose.ParamEyesOpen=1-Math.sin(Math.PI*(ms%170)/170);
        }
        draw(t,pose,moving);
      };
      tick(performance.now());setReady(true);
    }).catch(fail);
    return ()=>{abort.abort();cancelAnimationFrame(frame);resize.disconnect();el.removeEventListener("webglcontextlost",fail)};
  },[mode]);
  return <>
    {mode==="2D"?<div className="avatar-stage rem2d"><canvas ref={canvas} aria-label="Rem · Expressions" />{!ready&&<div role="status" className="avatar-status">Meeting Rem…</div>}</div>:<Legacy {...props}/>}
    <button className="rig-choice" type="button" title={failed?"2D unavailable. Retry model":"Switch character model"} onClick={()=>{setReady(false);setFailed(false);setMode(mode==="2D"?"3D":"2D")}}>{failed?"Retry 2D":mode+" ↔"}</button>
  </>
}
