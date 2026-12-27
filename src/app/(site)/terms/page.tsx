import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms",
  description: "Publication status of The Weblish's website terms.",
  alternates: { canonical: "/terms/" },
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return <main className="site-section"><div className="site-container max-w-3xl py-20 md:py-28">
    <p className="eyebrow">Legal information</p>
    <h1 className="mt-5 text-4xl font-semibold md:text-6xl">Terms</h1>
    <p className="mt-8 text-lg leading-8">The Weblish&apos;s website terms are being prepared for publication. This page does not state or replace the terms of any proposal, contract, or service agreement.</p>
    <p className="mt-5 text-lg leading-8">For the current terms applicable to a project, please <Link className="underline underline-offset-4" href="/contact/">contact us</Link> before proceeding.</p>
  </div></main>;
}
