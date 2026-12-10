"use client";
import {useEffect,useMemo,useRef,useState} from "react";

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
 const [isFullscreen,setIsFullscreen]=useState(false);
 const viewer=useRef<any>(null);
 const [active,setActive]=useState(0);
 const [loading,setLoading]=useState(true);\n const [isTravelling,setIsTravelling]=useState(false);
 const [error,setError]=useState("");
 const scenes=useMemo(()=>areas.map((area,index)=>({...area,panorama:area.panorama_url||DEMO_PANORAMAS[index%DEMO_PANORAMAS.length]})),[areas]);
 useEffect(()=>{
  if(!host.current||!scenes.length)return;
  let cancelled=false;
  setLoading(true);setError("");
  (async()=>{
   try{
    const {Viewer}=await import("@photo-sphere-viewer/core");
    if(cancelled||!host.current)return;
    const instance=new Viewer({container:host.current,panorama:scenes[0].panorama,navbar:["zoom","move"],defaultZoomLvl:0,minFov:35,maxFov:100,mousemove:true,mousewheel:true,touchmoveTwoFingers:false,moveInertia:true,loadingTxt:"Preparing your 360° view…",lang:{loading:"Preparing your 360° view…"}});
    viewer.current=instance;
    instance.addEventListener("ready",()=>{if(!cancelled)setLoading(false)});
    instance.addEventListener("panorama-error",()=>{if(!cancelled){setLoading(false);setError("This panorama could not be loaded. Upload a valid 360° equirectangular image in the admin panel.")}});
   }catch(e){if(!cancelled){setError("The 360° viewer could not be started in this browser.");setLoading(false)}}
  })();
  return()=>{cancelled=true;viewer.current?.destroy();viewer.current=null};
 },[scenes]);
 useEffect(()=>{
  const syncFullscreen=()=>setIsFullscreen(document.fullscreenElement===frame.current);
  document.addEventListener("fullscreenchange",syncFullscreen);
  return()=>document.removeEventListener("fullscreenchange",syncFullscreen);
 },[]);
 const toggleFullscreen=async()=>{
  try{
   if(document.fullscreenElement===frame.current) await document.exitFullscreen();
   else await frame.current?.requestFullscreen();
  }catch(e){setError("Fullscreen is not available in this browser.");}
 };
 const choose=async(index:number)=>{
  if(index<0||index>=scenes.length||index===active||loading)return;
  setLoading(true);setIsTravelling(true);setError("");
  try{
   const instance=viewer.current;
   if(instance?.animate) await instance.animate({zoom:85},500);
   await instance?.setPanorama(scenes[index].panorama,{transition:{effect:"fade",speed:650,rotation:false}});
   setActive(index);
   if(instance?.animate) await instance.animate({zoom:0},550);
   setLoading(false);
  }catch(e){
   setLoading(false);
   setError("This panorama could not be opened. Please try this location again.");
  }finally{setIsTravelling(false)}
 };
 const current=scenes[active];
 return <section className="inside-360-tour" aria-label="Interactive 360 degree venue tour">
  <div className="inside-360-heading"><div><p className="eyebrow">EXPLORE IN EVERY DIRECTION</p><h2>Look around. You're inside.</h2><p>Drag to look around the space. Use the area selector to move through the venue.</p></div><div className="inside-360-count"><strong>{String(active+1).padStart(2,"0")}</strong><span>/ {String(scenes.length).padStart(2,"0")}</span></div></div>
  <div className={`inside-360-frame${isTravelling?" is-travelling":""}`} ref={frame}>
   <div className="inside-360-viewer" ref={host}/>
   {loading&&<div className="inside-360-loading"><span className="inside-360-spinner"/><span>Loading 360° experience</span></div>}
   {error&&<div className="inside-360-error">{error}</div>}
   <div className="inside-360-topline"><span>360° PANORAMIC VIEW</span><span>DRAG TO EXPLORE</span></div>\n   <div className="inside-360-overlay-controls"><button type="button" onClick={toggleFullscreen} aria-label={isFullscreen?"Exit fullscreen":"Enter fullscreen"}>{isFullscreen?"× Exit fullscreen":"⛶ Fullscreen"}</button></div>
   <aside className="inside-360-fact"><span>{current?.fact_label||"AREA HIGHLIGHT"}</span><strong>{current?.fact_value||"Add area details in the admin panel"}</strong><small>Sample demonstration content — replace with verified venue information.</small></aside>\n   <button type="button" className="inside-360-fullscreen-next" onClick={()=>choose(active+1)} disabled={loading||active===scenes.length-1}>Next area <span>→</span></button>
  </div>
  <div className="inside-360-description"><div><p className="eyebrow">CURRENT LOCATION</p><h3>{current?.title||"Venue area"}</h3><p>{current?.body||"Explore this area in a fully interactive panoramic view."}</p></div><div className="inside-360-controls"><button type="button" className="inside-360-step" disabled={loading||active===0} onClick={()=>choose(active-1)}>← Previous</button><button type="button" className="inside-360-step inside-360-step--next" disabled={loading||active===scenes.length-1} onClick={()=>choose(active+1)}>Next area <span>→</span></button></div></div>
  <nav className="inside-360-locations" aria-label="Choose a tour location">{scenes.map((scene,index)=><button key={index} type="button" className={active===index?"is-active":""} disabled={loading} onClick={()=>choose(index)} aria-current={active===index?"step":undefined}><span>{String(index+1).padStart(2,"0")}</span>{scene.title||`Area ${index+1}`}</button>)}</nav>
  <p className="inside-360-note">Sample 360° panoramas are used for this demo. Upload photographs of the actual venue to create a true virtual walkthrough.</p>
 </section>;
}
