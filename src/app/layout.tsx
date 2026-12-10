import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Demo Convention Centre | Celebrate Every Moment', description: 'A beautiful venue for weddings, celebrations, conferences and unforgettable events.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang='en'><body>{children}</body></html>; }
