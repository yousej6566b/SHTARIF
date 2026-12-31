import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
 title:'شتعرف؟ | SHTARIF', description:'خلّنا نشوف شتعرف! لعبة مسابقات وتحديات جماعية كويتية وخليجية.', icons:{icon:'/favicon.svg'}, openGraph:{title:'شتعرف؟ | SHTARIF',description:'تحدَّ ربعك واختبر معلوماتك!',images:['/logo.webp']}, manifest:'/manifest.webmanifest'
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="ar" dir="rtl"><body>{children}</body></html>}
