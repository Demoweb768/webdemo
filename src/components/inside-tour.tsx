"use client";
import {useEffect,useState} from "react";

type Area={title?:string;body?:string;image_url?:string;fact_label?:string;fact_value?:string};
export default function InsideTour({areas}:{areas:Area[]}){
 const [active,setActive]=useState(0);
 useEffect(()=>{
  const nodes=Array.from(document.querySelectorAll<HTMLElement>("[data-inside-area]"));
  if(!nodes.length)return;
  const observer=new IntersectionObserver(entries=>{
   const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
   if(visible)setActive(Number((visible.target as HTMLElement).dataset.insideArea)||0);
  },{threshold:[0.25,0.45,0.65],rootMargin:"-12% 0px -12% 0px"});
  nodes.forEach(node=>observer.observe(node));
  return()=>observer.disconnect();
 },[areas.length]);
 const goTo=(index:number)=>document.getElementById("inside-area-"+index)?.scrollIntoView({behavior:"smooth",block:"start"});
 return <div className="inside-tour">
  <div className="inside-tour-progress" aria-label={`Area ${active+1} of ${areas.length}`}>
   <span>{String(active+1).padStart(2,"0")}</span><div><i style={{width:`${((active+1)/areas.length)*100}%`}}/></div><span>{String(areas.length).padStart(2,"0")}</span>
  </div>
  {areas.map((area,index)=><section className={"inside-scene"+(active===index?" is-active":"")} id={"inside-area-"+index} data-inside-area={index} key={index} aria-label={area.title||`Tour area ${index+1}`}>
   <div className="inside-scene-image" style={{backgroundImage:area.image_url?`url("${area.image_url}")`:undefined}} aria-hidden="true"/>
   <div className="inside-scene-shade"/>
   <div className="inside-scene-content">
    <div className="inside-scene-copy"><p className="eyebrow">INSIDE THE AUDITORIUM <span> / {String(index+1).padStart(2,"0")}</span></p><h2>{area.title||`Area ${index+1}`}</h2><p>{area.body}</p></div>
    {(area.fact_label||area.fact_value)&&<aside className="inside-fact-card"><span>{area.fact_label||"AREA DETAILS"}</span><strong>{area.fact_value}</strong><small>Illustrative demo information</small></aside>}
   </div>
   <div className="inside-scene-bottom"><span>SCROLL TO CONTINUE</span><span>{String(index+1).padStart(2,"0")} — {String(areas.length).padStart(2,"0")}</span></div>
   {index<areas.length-1&&<button className="inside-next" type="button" onClick={()=>goTo(index+1)} aria-label={`Continue to ${areas[index+1]?.title||"next area"}`}>Next area <span>↓</span></button>}
  </section>)}
 </div>;
}
