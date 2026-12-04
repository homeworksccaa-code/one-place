import '../src/index.css'

export const metadata = {
  title: 'ONEPLACE',
  description: 'ONEPLACE — All Your Content. One Place.',
  icons: { icon: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/ONPLACE-5NG9gOWDjsLzy4AJjeJ4se1kYFr7qM.png' },
}

export default function RootLayout({ children }) {
  return <html lang="pt-BR" className="bg-black"><body>{children}</body></html>
}
