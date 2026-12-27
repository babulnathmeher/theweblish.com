import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Apps | The Weblish",
  description: "TW SocialDesk is coming soon from The Weblish.",
  alternates: { canonical: "/apps/" },
  robots: { index: false, follow: false },
};

export default function AppsPage() {
  return <main>
    <section aria-labelledby="apps-title" className="relative overflow-hidden bg-[#171c19] text-white">
      <div className="site-container relative z-10 grid items-center gap-10 pb-16 pt-36 md:grid-cols-[minmax(0,1fr)_260px] md:pb-20 md:pt-40">
        <div>
          <p className="eyebrow eyebrow-on-dark">The Weblish / Apps</p>
          <h1 id="apps-title" className="mt-5 max-w-[720px] font-[family-name:var(--font-display)] text-[clamp(3rem,6vw,5.4rem)] font-bold leading-[1.02] tracking-[-.065em]">Our <span className="text-brand-yellow">apps.</span></h1>
          <p className="mt-6 max-w-[560px] text-lg leading-relaxed text-[#d0d5cf]">TW SocialDesk is coming soon. Explore what&apos;s next from The Weblish.</p>
          <a href="#our-apps" className="mt-8 inline-flex items-center gap-3 border-b border-brand-yellow pb-2 font-bold text-brand-yellow transition-colors hover:text-white">See the app <span aria-hidden="true">↓</span></a>
        </div>
        <div aria-hidden="true" className="relative mx-auto grid aspect-square w-full max-w-[260px] place-items-center rounded-[1.5rem] border border-white/20 bg-white/5">
          <div className="absolute inset-[16%] rounded-full border border-brand-yellow/50" />
          <div className="relative grid h-[58%] w-[70%] place-items-center rounded-[1rem] bg-white p-4"><Image src="/images/tw-logo.png" alt="" width={908} height={609} className="h-auto w-full object-contain" /></div>
        </div>
      </div>
    </section>

    <section id="our-apps" aria-labelledby="app-list-title" className="bg-brand-soft py-16 sm:py-20">
      <div className="site-container">
        <div className="mb-8">
          <p className="eyebrow">The Weblish apps</p>
          <h2 id="app-list-title" className="mt-3 font-[family-name:var(--font-display)] text-[clamp(2.2rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-[-.055em]">Introducing TW SocialDesk.</h2>
        </div>
        <article className="grid overflow-hidden rounded-2xl border border-[#e3e2dc] bg-white shadow-[0_12px_36px_rgb(0_0_0/.05)] sm:grid-cols-[260px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)]">
          <div className="relative flex min-h-[170px] items-center justify-center overflow-hidden bg-[#f0efe9] p-8 sm:min-h-[250px]">
            <div aria-hidden="true" className="absolute -left-16 -top-16 h-40 w-40 rounded-full border-[24px] border-brand-yellow/50" />
            <Image src="/images/tw-logo.png" alt="TW logo" width={908} height={609} className="relative h-auto w-full max-w-[180px] object-contain" />
          </div>
          <div className="flex flex-col justify-center px-7 py-8 sm:px-9">
            <span className="self-start rounded-full bg-brand-yellow px-3 py-1 text-xs font-bold uppercase tracking-[.12em] text-brand-black">Coming soon</span>
            <h3 className="mt-4 font-[family-name:var(--font-display)] text-[clamp(1.9rem,3vw,2.6rem)] font-bold leading-[1.1] tracking-[-.055em]">TW SocialDesk</h3>
            <p className="mt-3 max-w-lg leading-relaxed text-[#555]">We&apos;re preparing TW SocialDesk. More details will be shared as they&apos;re confirmed.</p>
            <Link href="/contact/" className="mt-5 self-start border-b border-brand-black pb-1 text-sm font-bold text-brand-black hover:border-[#916a00] hover:text-[#916a00]">Ask for an update <span aria-hidden="true">↗</span></Link>
          </div>
        </article>
      </div>
    </section>
  </main>;
}
