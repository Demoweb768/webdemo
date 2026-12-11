"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {Header} from "@/components/site-shell";

type Area={title?:string;body?:string;image_url?:string;panorama_url?:string;fact_label?:string;fact_value?:string};
const DEMO_PANORAMAS=[
 "https://photo-sphere-viewer-data.netlify.app/assets/artist-workshop.jpg",
 "https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg",
 "https://photo-sphere-viewer-data.netlify.app/assets/sphere-test.jpg",
 "https://photo-sphere-viewer-data.netlify.app/assets/sphere-test.jpg"
];
export default function InsideTour({areas}:{areas:Area[]}){
 const host=useRef<HTMLDivElement|null>(null);
 const frame=useRef<HTMLDivElement|null>(null);
 const viewer=useRef<any>(null);
 const [active,setActive]=useState(0);
 const [loading,setLoading]=useState(true);
 const [isTravelling,setIsTravelling]=useState(false);
 const [isFullscreen,setIsFullscreen]=useState(false);
 const [error,setError]=useState("");
 const scenes=useMemo(()=>areas.map((area,index)=>({...area,panorama:area.panorama_url||DEMO_PANORAMAS[index%DEMO_PANORAMAS.length]})),[areas]);

 useEffect(()=>{
  if(!host.current||!scenes.length)return;
  let cancelled=false;
  let instance:any=null;
  setLoading(true);setError("");
  (async()=>{
   try{
    const {Viewer}=await import("@photo-sphere-viewer/core");
    if(cancelled||!host.current)return;
    instance=new Viewer({
     container:host.current,
     panorama:scenes[0].panorama,
     navbar:false,
     defaultZoomLvl:0,
     minFov:40,
     maxFov:100,
     mousemove:true,
     mousewheel:true,
     touchmoveTwoFingers:false,
     moveInertia:false,
     loadingTxt:"Opening the venue…",
     lang:{loading:"Opening the venue…"}
    });
    viewer.current=instance;
    instance.addEventListener("ready",()=>{if(!cancelled)setLoading(false)});
    instance.addEventListener("panorama-error",()=>{if(!cancelled){setLoading(false);setError("This panorama could not be loaded. Add a valid 360° equirectangular JPEG in the admin panel.")}});
   }catch{
    if(!cancelled){setError("The 360° viewer could not be started in this browser.");setLoading(false)}
   }
  })();
  return()=>{cancelled=true;instance?.destroy();if(viewer.current===instance)viewer.current=null};
 },[scenes]);

 useEffect(()=>{
  const sync=()=>setIsFullscreen(document.fullscreenElement===frame.current);
  document.addEventListener("fullscreenchange",sync);
  return()=>document.removeEventListener("fullscreenchange",sync);
 },[]);

 const toggleFullscreen=async()=>{
  try{
   if(document.fullscreenElement===frame.current)await document.exitFullscreen();
   else await frame.current?.requestFullscreen();
  }catch{setError("Fullscreen is not available in this browser.")};
 };

 const choose=async(index:number)=>{
  if(index<0||index>=scenes.length||index===active||loading||isTravelling)return;
  const instance=viewer.current;
  if(!instance)return;
  setIsTravelling(true);setError("");
  try{
   await instance.setPanorama(scenes[index].panorama,{transition:{effect:"fade",speed:350,rotation:false}});
   setActive(index);
  }catch{
   setError("This panorama could not be opened. Please try this location again.");
  }finally{setIsTravelling(false)}
 };
 const current=scenes[active];
 return <main className={`inside-360-tour inside-360-fullpage${isTravelling?" is-travelling":""}`} aria-label="Interactive 360 degree venue tour">
  <div className="inside-360-viewer" ref={host}/>
  <Header/>
  {loading&&<div className="inside-360-loading"><span className="inside-360-spinner"/><span>Opening the 360° experience…</span></div>}
  {error&&<div className="inside-360-error">{error}</div>}
  <div className="inside-360-topline"><span className="inside-360-brand">DEMO CONVENTION CENTRE <i>·</i> 360° TOUR</span><span>DRAG TO LOOK AROUND</span></div>
  <div className="inside-360-overlay-controls"><button type="button" onClick={toggleFullscreen}>{isFullscreen?"× Exit fullscreen":"⛶ Fullscreen"}</button></div>
  <div className="inside-360-bottom-panel">
   <div className="inside-360-location-copy">
    <span className="inside-360-kicker">{current?.fact_label||"NOW EXPLORING"} · {String(active+1).padStart(2,"0")} / {String(scenes.length).padStart(2,"0")}</span>
    <h1>{current?.title||"Explore the venue"}</h1>
    <p>{current?.body||"Move around the space by dragging your screen."}</p>
    {current?.fact_value&&<strong className="inside-360-highlight">{current.fact_value}</strong>}
   </div>
   <div className="inside-360-step-controls" aria-label="Navigate between tour areas">
    <button type="button" className="inside-360-step inside-360-step--previous" onClick={()=>choose(active-1)} disabled={active===0||loading||isTravelling}>← <span>Previous</span></button>
    <button type="button" className="inside-360-step inside-360-step--next" onClick={()=>choose(active+1)} disabled={active===scenes.length-1||loading||isTravelling}><span>Next</span> →</button>
   </div>
  </div>
  <div className="inside-360-hint">MOVE YOUR PHONE OR DRAG TO EXPLORE <span>·</span> PINCH TO ZOOM</div>
 </main>;
}
