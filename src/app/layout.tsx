import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
export const metadata:Metadata={ title:'endurace.pro Intelligence',description:'Independent growth marketing portfolio for endurace.pro.',icons:{icon:'/brand/agent-mochi.webp'} };
export default async function Layout({children}:{children:React.ReactNode}) {
 const lang=(await cookies()).get('endurace-pro-language')?.value==='ko'?'ko':'en';
 return <html data-scroll-behavior="smooth" lang={lang} data-theme="light" suppressHydrationWarning><head>{/* review-card resources: preloaded for the first-paint review list (components/reviews.tsx) */}<link rel="preload" href="/reviews-assets/reviews.css?v=20261219-review-v5c" as="style"/><link rel="preload" href="/reviews-assets/inter-latin-wght-normal-Dx4kXJAl.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><style id="reviews-inter-font" dangerouslySetInnerHTML={{__html:"@font-face{font-family:ReviewsInter;src:url('/reviews-assets/inter-latin-wght-normal-Dx4kXJAl.woff2') format('woff2');font-weight:100 900;font-display:swap}"}}/></head><body><script dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.theme=localStorage.getItem('endurace-pro-theme')==='dark'?'dark':'light'}catch(e){}"}}/>{children}</body></html>;
}