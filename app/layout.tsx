import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google'; 
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Providers from '@/components/providers';
import Navbar from '@/components/Navbar';
import Background3D from '@/components/Background3D';

// 1. Import the component
import HandScroll from '@/components/HandScroll'; 

const font = Plus_Jakarta_Sans({ subsets: ['latin'] });

export const metadata: Metadata = { 
  title: 'ServeConnect', 
  description: 'Instant Service Connections' 
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={font.className}>
        <Providers>
          {/* Background Layer */}
          <div className="fixed inset-0 z-0 pointer-events-none">
            <Background3D /> 
          </div>
          
          <Navbar />
          
          <main className="relative z-10 pt-24 min-h-screen">
            {children}
          </main>

          {/* 2. Place HandScroll here (Global Component) */}
          <HandScroll />
          
          <Toaster 
            position="bottom-right" 
            toastOptions={{ 
              className: '!bg-gray-900 !text-white !border !border-white/10' 
            }} 
          />
        </Providers>
      </body>
    </html>
  );
}