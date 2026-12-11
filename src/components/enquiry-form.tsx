"use client";
import {useEffect,useState} from "react";
import {createClient} from "@supabase/supabase-js";
type Space={id:string,name:string,capacity:number};
export default function EnquiryForm(){const [spaces,setSpaces]=useState<Space[]>([]);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [error,setError]=useState("");
useEffect(()=>{const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;if(!url||!key)return;const db=createClient(url,key);db.from("venue_spaces").select("id,name,capacity").eq("is_active",true).order("sort_order").then(({data})=>setSpaces(data||[]));},[]);
async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");setMessage("");const form=new FormData(e.currentTarget);const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;if(!url||!key){setError("Enquiry service is not configured yet. Please contact the venue directly.");setBusy(false);return;}const start=String(form.get("date"))+"T"+String(form.get("start"))+":00";const end=String(form.get("date"))+"T"+String(form.get("end"))+":00";if(new Date(end)<=new Date(start)){setError("End time must be later than start time.");setBusy(false);return;}const db=createClient(url,key);const ref="DCC-"+Date.now().toString(36).toUpperCase();const {error}=await db.from("bookings").insert({reference_code:ref,space_id:String(form.get("space")),customer_name:String(form.get("name")).trim(),email:String(form.get("email")||"not-provided@example.invalid"),phone:String(form.get("phone")).trim(),event_type:String(form.get("event")),guest_count:Number(form.get("guests")),start_at:new Date(start).toISOString(),end_at:new Date(end).toISOString(),notes:String(form.get("notes")||""),status:"pending",manager_notes:""});if(error){setError(error.code==="23P01"?"That time conflicts with an existing booking. Please choose another time or contact the team.":"We couldn't submit your enquiry. Please try again or contact the venue.");}else{setMessage("Your enquiry has been received. Reference: "+ref+". This is not a confirmed booking; the venue team will follow up.");e.currentTarget.reset();}setBusy(false);}
return <form className="enquiry-form" onSubmit={submit}>
<div className="form-section-heading"><span>01</span><div><strong>Your details</strong><small>How can our team reach you?</small></div></div>
<label>Your name<input name="name" required minLength={2} autoComplete="name" placeholder="Full name"/></label>
<label>Phone number<input name="phone" required inputMode="tel" autoComplete="tel" pattern="[+0-9 ()-]{7,20}" placeholder="+91"/></label>
<label className="wide">Email address <span className="field-optional">Optional</span><input name="email" type="email" autoComplete="email" placeholder="you@example.com"/></label>
<div className="form-section-heading"><span>02</span><div><strong>About your event</strong><small>Help us understand the occasion.</small></div></div>
<label>Choose a hall<select name="space" required defaultValue=""><option value="" disabled>Select a space</option>{spaces.map(s=><option key={s.id} value={s.id}>{s.name} · capacity {s.capacity}</option>)}</select></label>
<label>Event type<select name="event" required defaultValue=""><option value="" disabled>Select event type</option>{["Wedding / Reception","Engagement","Birthday / Anniversary","Corporate meeting","Conference / Seminar","Exhibition","Cultural / Community event","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
<label>Preferred date<input name="date" type="date" required min={new Date().toISOString().slice(0,10)}/></label>
<label>Expected guests<input name="guests" type="number" min="1" max="100000" required placeholder="Number of guests"/></label>
<div className="form-section-heading"><span>03</span><div><strong>Preferred timings</strong><small>Share the hours you have in mind.</small></div></div>
<label>Start time<input name="start" type="time" required defaultValue="09:00"/></label>
<label>End time<input name="end" type="time" required defaultValue="17:00"/></label>
<div className="form-section-heading"><span>04</span><div><strong>Special requests</strong><small>Anything else we should know?</small></div></div>
<label className="wide">Additional requirements<textarea name="notes" rows={4} maxLength={2000} placeholder="Décor, catering, accessibility, or other preferences…"/></label>
<div className="form-submit-row"><button className="button button-gold" disabled={busy}>{busy?"Submitting…":"Send enquiry"} <span aria-hidden="true">↗</span></button><span className="form-submit-caption">Our events team will be in touch.</span></div>
{error&&<p className="form-error" role="alert">{error}</p>}{message&&<p className="form-success" role="status">{message}</p>}
<p className="form-note">Your details are used only to respond to this enquiry. A booking is confirmed only after availability is checked and approved by our venue team.</p>
</form>}
