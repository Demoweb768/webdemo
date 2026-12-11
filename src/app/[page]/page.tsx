import Link from "next/link";
import {notFound} from "next/navigation";
import {createClient} from "@supabase/supabase-js";
import {unstable_noStore as noStore} from "next/cache";
import {Header,Footer} from "@/components/site-shell";
import InsideTour from "@/components/inside-tour";
import HallsJourney from "@/components/halls-journey";
import GalleryExperience from "@/components/gallery-experience";
export const dynamic="force-dynamic";
const slugs=["about","halls","inside","events","facilities","gallery","packages","contact","faq"];
export function generateStaticParams(){return slugs.map(page=>({page}));}
export default async function ContentPage({params}:{params:Promise<{page:string}>}){
 noStore();const {page}=await params;if(!slugs.includes(page))notFound();
 const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
 const [{data:content},{data:spaces},{data:images},{data:journeyRow},{data:mediaRow}]=await Promise.all([
  db.from("cms_pages").select("*").eq("slug",page).eq("is_published",true).maybeSingle(),
  page==="halls"?db.from("venue_spaces").select("*").eq("is_active",true).order("sort_order") : Promise.resolve({data:[]}),
  page==="gallery"?db.from("gallery_images").select("*").eq("is_active",true).order("sort_order") : Promise.resolve({data:[]}),
  page==="halls"?db.from("site_settings").select("value").eq("key","halls_journey").maybeSingle() : Promise.resolve({data:null}),
  db.from("site_settings").select("value").eq("key","site_media").maybeSingle()
 ]);
 if(!content)return <><Header/><main className="inner-page route-transition"><p className="eyebrow">CONTENT COMING SOON</p><h1>This page is being prepared.</h1></main><Footer/></>;
 const sections=Array.isArray(content.sections)?content.sections:[];const media=mediaRow?.value||{};
 if(page==="inside")return <InsideTour areas={sections}/>;
 const stickyCopy={eyebrow:"OUR STORY",title:"A beautiful backdrop for meaningful moments.",body:"Discover a welcoming setting for celebrations, connections and occasions worth remembering."};
 const stickyImage=media.about_banner_image_url||"https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=2200&q=88";
 return <><Header/><main className="inner-page"><p className="eyebrow">{content.eyebrow}</p><h1>{content.title}</h1><p className="lead">{content.intro}</p>
 {page==="about"&&<section className="sticky-reveal sticky-reveal--inner" aria-label={stickyCopy.eyebrow}><div className="sticky-reveal__backdrop" style={{backgroundImage:"url("+stickyImage+")"}} aria-hidden="true"/><div className="sticky-reveal__panel"><p className="eyebrow">{stickyCopy.eyebrow}</p><h2>{stickyCopy.title}</h2><p>{stickyCopy.body}</p></div></section>}
 {page==="halls"&&<HallsJourney spaces={(spaces||[]).map((s:any)=>({id:String(s.id),name:s.name,capacity:s.capacity,description:s.description,features:Array.isArray(s.features)?s.features:[]}))} journeySettings={{...(journeyRow?.value||{}),interior_image_url:media.halls_interior_image_url}}/>}
 
 {page==="inside"&&sections.length>0&&<InsideTour areas={sections}/>}
 {page==="gallery"&&<GalleryExperience images={(images||[]).map((g:any)=>({id:String(g.id),image_url:g.image_url,title:g.title,alt_text:g.alt_text}))}/>}
 {page!=="inside"&&sections.length>0&&<div className="editorial-grid">{sections.map((s:any,i:number)=><article key={s.title||i}>{s.image_url&&<img className="editorial-image" src={s.image_url} alt={s.title||"Venue section"}/>}<span>{String(i+1).padStart(2,"0")}</span><h2>{s.title}</h2><p>{s.body}</p></article>)}</div>}
 <section className="closing-cta"><p className="eyebrow">{page==="inside"?"CONTINUE YOUR JOURNEY":"YOUR OCCASION STARTS HERE"}</p><h2>{content.closing_title}</h2><Link className="button button-gold" href="/availability">Make an enquiry ↗</Link></section></main><Footer/></>
}