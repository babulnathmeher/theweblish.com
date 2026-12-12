import Link from "next/link";

export default function NotFound() {
  return <main className="portfolio-not-found"><div className="site-container"><p className="editorial-kicker"><span aria-hidden="true" /> Portfolio</p><h1>This project story is not available.</h1><p>It may still be under review or may no longer be published.</p><Link className="button button-dark" href="/our-clients/">Explore our work</Link></div></main>;
}
