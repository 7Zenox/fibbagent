import type { Metadata } from 'next'
import { Fredoka, Inter, Geist } from 'next/font/google'
import './globals.css'
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const fredoka = Fredoka({
  subsets: ['latin'],
  variable: '--font-fredoka',
  weight: ['300', '400', '500', '600', '700'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Fibbage LLM — Theory of Mind Party Game',
  description: 'Can AI agents lie convincingly to each other?',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn(fredoka.variable, inter.variable, "font-sans", geist.variable)}>
      <body className={`${inter.className} antialiased`} style={{ background: 'var(--fib-bg)', color: '#fff' }}>
        {children}
      </body>
    </html>
  )
}
