import {Header,Footer} from "@/components/site-shell";
import EnquiryForm from "@/components/enquiry-form";
export const metadata={title:"Check Availability | Demo Convention Centre",description:"Send an event enquiry to Demo Convention Centre."};
export default function AvailabilityPage(){return <><Header/><main className="inner-page"><p className="eyebrow">AVAILABILITY & ENQUIRIES</p><h1>Tell us about your occasion.</h1><p className="lead">Send your preferred date and event details. This is an enquiry only—not a confirmed booking. The venue team must verify availability and approve any booking.</p><EnquiryForm/></main><Footer/></>}
