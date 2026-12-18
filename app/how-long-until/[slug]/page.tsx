import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { meta, breadcrumbLd } from "@/lib/site";
import { parseMinuteSlug, allMinutes } from "@/lib/time";
import { ClockCountdown } from "@/components/widgets";

export function generateStaticParams() {
  return allMinutes().map((q) => ({ slug: q.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const q = parseMinuteSlug(slug);
  if (!q) return {};
  return meta(`How Long Until ${q.label}? Live Countdown Timer`, `See exactly how many hours, minutes and seconds are left until ${q.label} — a live ticking countdown updated every second. Free, no sign-up.`, `/how-long-until/${slug}`);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const q = parseMinuteSlug(slug);
  if (!q) notFound();
  const all = allMinutes();
  const idx = all.findIndex((x) => x.slug === slug);
  const prev = idx > 0 ? all[idx - 1] : all[all.length - 1];
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : all[0];
  const sameHour = all.filter((x) => x.hour24 === q.hour24 && x.slug !== slug);
  return (
    <main className="wrap">
      <section className="hero">
        <p className="muted"><Link href="/">Home</Link> / <Link href="/how-long-until">How Long Until</Link></p>
        <h1>How Long Until {q.label}?</h1>
        <p className="lead">Live countdown to the next occurrence of {q.label}. If that time has already passed today, this counts to tomorrow.</p>
      </section>
      <ClockCountdown q={q} />
      <section className="block"><h2>Nearby clock times</h2><p className="muted">
        Previous minute: <Link href={`/how-long-until/${prev.slug}`}>{prev.label}</Link> · Next minute: <Link href={`/how-long-until/${next.slug}`}>{next.label}</Link>
      </p></section>
      <section className="block"><h2>Other minutes in this hour</h2><p className="muted">
        {sameHour.map((x) => (<span key={x.slug}><Link href={`/how-long-until/${x.slug}`}>{x.label}</Link> · </span>))}
        See all 1,440 minute pages from the <Link href="/sitemap">sitemap page</Link>.
      </p></section>
      <section className="block"><h2>Related content</h2><p>Need a countdown to a custom time instead? Use our <Link href="/countdown-timer">countdown timer</Link> to pick any target, or check the <Link href="/how-long-until">how long until tool</Link> for dates as well as clock times. Both are free and update live every second.</p></section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd([{ name: "Home", path: "/" }, { name: "How Long Until", path: "/how-long-until" }, { name: q.label, path: `/how-long-until/${slug}` }])) }} />
    </main>
  );
}
