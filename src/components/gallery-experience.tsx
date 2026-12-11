"use client";
import {useEffect,useState} from "react";
import {createPortal} from "react-dom";

type GalleryImage={id:string;image_url:string;title?:string|null;alt_text?:string|null};
export default function GalleryExperience({images}:{images:GalleryImage[]}){
 const [active,setActive]=useState<number|null>(null);
 const [imageLoaded,setImageLoaded]=useState(false);
 const [imageFailed,setImageFailed]=useState(false);
 const close=()=>setActive(null);
 const previous=()=>setActive(i=>i===null?null:(i-1+images.length)%images.length);
 const next=()=>setActive(i=>i===null?null:(i+1)%images.length);
 useEffect(()=>{
  if(active===null)return;
  const onKey=(event:KeyboardEvent)=>{if(event.key==="Escape")setActive(null);if(event.key==="ArrowLeft")setActive(i=>i===null?null:(i-1+images.length)%images.length);if(event.key==="ArrowRight")setActive(i=>i===null?null:(i+1)%images.length)};
  document.addEventListener("keydown",onKey);
  const old=document.body.style.overflow;document.body.style.overflow="hidden";
  return()=>{document.removeEventListener("keydown",onKey);document.body.style.overflow=old};
 },[active,images.length]);
 useEffect(()=>{setImageLoaded(false);setImageFailed(false)},[active]);
 return <>
  <section className="lux-gallery" aria-label="Venue photo gallery">
   <div className="lux-gallery__intro"><span>THE VENUE, IN DETAIL</span><p>A closer look at the spaces and moments that make every gathering special.</p></div>
   <div className="lux-gallery__grid">
    {images.map((item,index)=><button type="button" className="lux-gallery__item" key={item.id} onClick={()=>setActive(index)} aria-label={"Open image "+(index+1)+": "+(item.title||"Venue photograph")}>
      <span className="lux-gallery__image-wrap"><img src={item.image_url} alt={item.alt_text||item.title||"Venue photograph"} loading="lazy" decoding="async"/><span className="lux-gallery__view">VIEW PHOTOGRAPH ↗</span></span>
      <span className="lux-gallery__caption"><small>{String(index+1).padStart(2,"0")} / {String(images.length).padStart(2,"0")}</small><strong>{item.title||"A moment at the venue"}</strong></span>
    </button>)}
   </div>
   {images.length===0&&<p className="lux-gallery__empty">Our gallery is being prepared. Please visit again soon.</p>}
  </section>
  {active!==null&&images[active]&&typeof document!=="undefined"&&createPortal(<div className="lux-lightbox" role="dialog" aria-modal="true" aria-label="Gallery image preview" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}>
    <button type="button" className="lux-lightbox__close" onClick={close} aria-label="Close preview">×</button>
    <button type="button" className="lux-lightbox__nav lux-lightbox__prev" onClick={previous} aria-label="Previous image">‹</button>
    <figure className="lux-lightbox__figure" key={images[active].id}>
      {!imageLoaded&&!imageFailed&&<span className="lux-lightbox__loading" role="status">Opening photograph…</span>}
      {imageFailed?<div className="lux-lightbox__unavailable" role="status"><strong>This photograph could not be loaded.</strong><span>Please check that the image is still available in the gallery.</span></div>:<img className={imageLoaded?"is-loaded":""} src={images[active].image_url} alt={images[active].alt_text||images[active].title||"Venue photograph"} loading="eager" decoding="async" onLoad={()=>setImageLoaded(true)} onError={()=>setImageFailed(true)}/>}
      <figcaption><small>{String(active+1).padStart(2,"0")} / {String(images.length).padStart(2,"0")}</small><strong>{images[active].title||"A moment at the venue"}</strong></figcaption>
    </figure>
    <button type="button" className="lux-lightbox__nav lux-lightbox__next" onClick={next} aria-label="Next image">›</button>
   </div>,document.body)}
 </>;
}
