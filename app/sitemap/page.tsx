import type { Metadata } from "next";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import { SITE_IDENTITY } from "@/app/config/site_identity";

export const metadata: Metadata = {
  title: "Sitemap",
  description: `Browse all pages on ${SITE_IDENTITY.name} — colleges, countries, blogs, and more.`,
  alternates: {
    canonical: "https://summitglobalfoundation.com/sitemap",
  },
};

const sections = [
  {
    title: "Main Pages",
    links: [
      { name: "Home", href: "/" },
      { name: "About Us", href: "/about" },
      { name: "Contact Us", href: "/contact" },
      { name: "Blog", href: "/blog" },
      { name: "NEET Rank Predictor", href: "/neet-rank-predictor" },
    ],
  },
  {
    title: "Colleges & Courses",
    links: [
      { name: "MBBS in India", href: "/colleges/mbbs-india" },
      { name: "MBBS Abroad", href: "/colleges/mbbs-abroad" },
      { name: "MD / MS", href: "/colleges/md-ms" },
      { name: "B.Tech", href: "/colleges/btech" },
    ],
  },
  {
    title: "MBBS Abroad Countries",
    links: [
      { name: "MBBS in Russia", href: "/country/russia" },
      { name: "MBBS in Kazakhstan", href: "/country/kazakhstan" },
      { name: "MBBS in Kyrgyzstan", href: "/country/kyrgyzstan" },
      { name: "MBBS in Uzbekistan", href: "/country/uzbekistan" },
      { name: "MBBS in Bangladesh", href: "/country/bangladesh" },
      { name: "MBBS in Georgia", href: "/country/georgia" },
      { name: "MBBS in Nepal", href: "/country/nepal" },
      { name: "MBBS in Philippines", href: "/country/philippines" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms & Conditions", href: "/terms" },
      { name: "Sitemap", href: "/sitemap" },
    ],
  },
];

export default function SitemapPage() {
  return (
    <div className="bg-white min-h-screen">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0b0e24] via-[#141838] to-[#1e2259] py-12 sm:py-16 lg:py-20">
        <div className="absolute top-0 left-0 w-[420px] h-[420px] bg-[#f59e0b]/5 blur-3xl rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#f59e0b] mb-4">
            Site Navigation
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4">
            Sitemap
          </h1>
          <p className="text-blue-100/60 max-w-2xl mx-auto text-base sm:text-lg">
            Find every important page on {SITE_IDENTITY.name} in one place.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {sections.map((section) => (
            <div
              key={section.title}
              className="rounded-2xl border border-gray-100 bg-gray-50/80 p-6"
            >
              <h2 className="text-lg font-black text-gray-900 mb-5 pb-3 border-b border-gray-200">
                {section.title}
              </h2>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.href + link.name}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-sm text-gray-600 hover:text-[#f59e0b] transition-colors"
                    >
                      <FaArrowRight className="text-[10px] text-gray-300 group-hover:text-[#f59e0b] group-hover:translate-x-0.5 transition-all" />
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
