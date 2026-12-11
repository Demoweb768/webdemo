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
 const [{data:content},{data:spaces},{data:images},{data:journeyRow},{data:mediaRow},{data:contactRow}]=await Promise.all([
  db.from("cms_pages").select("*").eq("slug",page).eq("is_published",true).maybeSingle(),
  page==="halls"?db.from("venue_spaces").select("*").eq("is_active",true).order("sort_order") : Promise.resolve({data:[]}),
  page==="gallery"?db.from("gallery_images").select("*").eq("is_active",true).order("sort_order") : Promise.resolve({data:[]}),
  page==="halls"?db.from("site_settings").select("value").eq("key","halls_journey").maybeSingle() : Promise.resolve({data:null}),
  db.from("site_settings").select("value").eq("key","site_media").maybeSingle(),
  page==="contact"?db.from("site_settings").select("value").eq("key","contact_details").maybeSingle():Promise.resolve({data:null})
 ]);
 if(!content)return <><Header/><main className="inner-page route-transition"><p className="eyebrow">CONTENT COMING SOON</p><h1>This page is being prepared.</h1></main><Footer/></>;
 const sections=Array.isArray(content.sections)?content.sections:[];const media=mediaRow?.value||{};const contact=contactRow?.value||{};
 if(page==="inside")return <InsideTour areas={sections}/>;
 const stickyCopy={eyebrow:"OUR STORY",title:"A beautiful backdrop for meaningful moments.",body:"Discover a welcoming setting for celebrations, connections and occasions worth remembering."};
 const stickyImage=media.about_banner_image_url||"https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=2200&q=88";
 return <><Header/><main className="inner-page"><p className="eyebrow">{content.eyebrow}</p><h1>{content.title}</h1><p className="lead">{content.intro}</p>
 {page==="contact"&&<section className="contact-details">
<div className="contact-details__intro"><p className="eyebrow">WE’RE HERE TO HELP</p><h2>Let’s make your occasion exceptional.</h2><p>Speak with our team, plan a visit or find your way to the venue.</p></div>
<div className="contact-details__grid">
{contact.phone&&<a className="contact-detail" href={"tel:"+contact.phone}><small>GENERAL ENQUIRIES</small><strong>{contact.phone}</strong><span>Call the venue ↗</span></a>}
{contact.email&&<a className="contact-detail" href={"mailto:"+contact.email}><small>EMAIL</small><strong>{contact.email}</strong><span>Send us an email ↗</span></a>}
{contact.show?.booking!==false&&(contact.bookingPhone||contact.bookingEmail)&&<div className="contact-detail"><small>BOOKING ENQUIRIES</small>{contact.bookingPhone&&<a href={"tel:"+contact.bookingPhone}><strong>{contact.bookingPhone}</strong></a>}{contact.bookingEmail&&<a href={"mailto:"+contact.bookingEmail}><strong>{contact.bookingEmail}</strong></a>}<span>Our team can help with dates and event details.</span></div>}
{contact.show?.reception!==false&&contact.receptionPhone&&<a className="contact-detail" href={"tel:"+contact.receptionPhone}><small>RECEPTION</small><strong>{contact.receptionPhone}</strong><span>Call reception ↗</span></a>}
{contact.show?.officeHours!==false&&contact.officeHours&&<div className="contact-detail"><small>OFFICE HOURS</small><strong>{contact.officeHours}</strong><span>We look forward to speaking with you.</span></div>}
{contact.address&&<div className="contact-detail"><small>OUR ADDRESS</small><strong>{contact.address}</strong>{contact.show?.landmark!==false&&contact.landmark&&<span>Landmark: {contact.landmark}</span>}</div>}
{contact.show?.parking!==false&&contact.parkingInfo&&<div className="contact-detail"><small>GUEST PARKING</small><strong>Parking information</strong><span>{contact.parkingInfo}</span></div>}
</div>
<div className="contact-details__actions">
{contact.show?.callback!==false&&contact.whatsapp&&<a className="button button-gold" target="_blank" rel="noreferrer" href={"https://wa.me/"+String(contact.whatsapp).replace(/[^0-9]/g,"")+"?text="+encodeURIComponent("Hello, I would like to request a callback about an event at your convention centre.")}>Request a callback ↗</a>}
{contact.show?.visit!==false&&contact.whatsapp&&<a className="button button-outline-dark" target="_blank" rel="noreferrer" href={"https://wa.me/"+String(contact.whatsapp).replace(/[^0-9]/g,"")+"?text="+encodeURIComponent("Hello, I would like to arrange a visit to view your convention centre.")}>Arrange a venue visit ↗</a>}
{contact.show?.maps!==false&&contact.mapsUrl&&<a className="button button-outline-dark" target="_blank" rel="noreferrer" href={contact.mapsUrl}>Get directions ↗</a>}
</div>
{contact.show?.maps!==false&&contact.mapEmbedUrl&&<div className="contact-map"><iframe src={contact.mapEmbedUrl} title="Map showing the convention centre location" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div>}
</section>}
 {page==="about"&&<section className="sticky-reveal sticky-reveal--inner" aria-label={stickyCopy.eyebrow}><div className="sticky-reveal__backdrop" style={{backgroundImage:"url("+stickyImage+")"}} aria-hidden="true"/><div className="sticky-reveal__panel"><p className="eyebrow">{stickyCopy.eyebrow}</p><h2>{stickyCopy.title}</h2><p>{stickyCopy.body}</p></div></section>}
 {page==="halls"&&<HallsJourney spaces={(spaces||[]).map((s:any)=>({id:String(s.id),name:s.name,capacity:s.capacity,description:s.description,features:Array.isArray(s.features)?s.features:[]}))} journeySettings={{...(journeyRow?.value||{}),interior_image_url:media.halls_interior_image_url}}/>}
 
 {page==="inside"&&sections.length>0&&<InsideTour areas={sections}/>}
 {page==="gallery"&&<GalleryExperience images={(images||[]).map((g:any)=>({id:String(g.id),image_url:g.image_url,title:g.title,alt_text:g.alt_text}))}/>}
 {page!=="inside"&&sections.length>0&&<div className="editorial-grid">{sections.map((s:any,i:number)=><article key={s.title||i}>{s.image_url&&<img className="editorial-image" src={s.image_url} alt={s.title||"Venue section"}/>}<span>{String(i+1).padStart(2,"0")}</span><h2>{s.title}</h2><p>{s.body}</p></article>)}</div>}
 <section className="closing-cta"><p className="eyebrow">{page==="inside"?"CONTINUE YOUR JOURNEY":"YOUR OCCASION STARTS HERE"}</p><h2>{content.closing_title}</h2><Link className="button button-gold" href="/availability">Make an enquiry ↗</Link></section></main><Footer/></>
}