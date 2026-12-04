import Header from './Header'
import Footer from './Footer'

export default function PortalShell({ eyebrow, title, description, children }) {
  return <div className="min-h-screen bg-black text-white antialiased"><Header /><main className="mx-auto max-w-[1600px] px-6 sm:px-10 lg:px-16 pt-36 pb-32"><p className="text-xs uppercase tracking-[0.25em] text-white/50">{eyebrow}</p><h1 className="mt-8 font-display text-4xl sm:text-6xl font-light uppercase tracking-tight">{title}</h1>{description && <p className="mt-6 max-w-2xl text-white/60 leading-relaxed">{description}</p>}<div className="mt-16">{children}</div></main><Footer /></div>
}
