import {redirect} from "next/navigation";
import {createClient} from "@supabase/supabase-js";
import {Header,Footer} from "@/components/site-shell";
export const metadata={title:"Manager Sign In | Demo Convention Centre"};
export default function AdminPage(){return <><Header/><main className="inner-page"><p className="eyebrow">MANAGEMENT PORTAL</p><h1>Manager access.</h1><p className="lead">The management workspace is being configured. Authentication and role assignment must be completed before manager data can be accessed.</p><p>For security, no public dashboard or demo credentials are provided. An authorised venue administrator must be created in Supabase Auth and added to the admin profile table before the dashboard is enabled.</p></main><Footer/></>}
