import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Generador Examen de Grado',
  description: 'Simulador dinámico de examen de grado enfocado en programación y bases de datos.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className="antialiased selection:bg-blue-200 selection:text-blue-900">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
