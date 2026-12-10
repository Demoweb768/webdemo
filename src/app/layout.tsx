import type { Metadata } from 'next';
import './globals.css';
import { ScrollMotion } from '@/components/scroll-motion';
export const metadata: Metadata = { title: {default:'Demo Convention Centre | Celebrate Every Moment',template:'%s | Demo Convention Centre'}, description:'Explore Demo Convention Centre, discover event spaces and send an availability enquiry.', metadataBase:new URL('https://webdemo-royaltazamoodal-3629.vercel.app'), openGraph:{title:'Demo Convention Centre',description:'A considered setting for life’s meaningful gatherings.',type:'website'} };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang='en'><body><ScrollMotion />{children}</body></html>; }
