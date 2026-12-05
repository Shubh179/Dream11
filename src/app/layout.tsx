import type { Metadata } from 'next';
import './styles.css';

export const metadata: Metadata = {
  title: 'AI Tactical Explainer',
  description: 'Explore the strategy behind five sports through interactive match simulations.',
};

export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
