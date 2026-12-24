import Link from "next/link";
import { Logo } from "@/components/logo";
import { PLATFORMS } from "@/lib/platforms";
import { PUBLIC_TOOL_LIST } from "@/lib/tools-registry";

export function MarketingFooter() {
  return (
    <footer className="border-t border-line bg-page">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo size={24} />
          <p className="mt-3 max-w-52 text-sm text-muted">
            Film it once. Post it everywhere.
          </p>
        </div>
        <div>
          <p className="font-display font-bold">Links</p>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-muted">
            <li><Link href="/contact" className="hover:text-ink">Contact us</Link></li>
            <li><Link href="/#pricing" className="hover:text-ink">Pricing</Link></li>
            <li><Link href="/blog" className="hover:text-ink">Blog</Link></li>
            <li><Link href="/affiliates" className="hover:text-ink">Affiliates</Link></li>
            <li><Link href="/dashboard/settings/billing" className="hover:text-ink">Billing</Link></li>
            <li><Link href="/agents" className="hover:text-ink">AI Agents</Link></li>
            <li><Link href="/mcp" className="hover:text-ink">MCP</Link></li>
            <li><Link href="/docs/api" className="hover:text-ink">API Docs</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-display font-bold">Platforms</p>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-muted">
            {PLATFORMS.map((p) => (
              <li key={p.id}>
                <Link href={`/${p.slug}`} className="hover:text-ink">
                  {p.name} scheduler
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-display font-bold">Free tools</p>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-muted">
            {PUBLIC_TOOL_LIST.map((t) => (
              <li key={t.slug}>
                <Link href={`/tools/${t.slug}`} className="hover:text-ink">
                  {t.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/growth-playbook" className="hover:text-ink">
                Growth guide
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        <p>
          © {new Date().getFullYear()} Post Train ·{" "}
          <Link href="/tos" className="hover:text-ink">Terms of Service</Link> ·{" "}
          <Link href="/privacy-policy" className="hover:text-ink">Privacy Policy</Link>
        </p>
      </div>
    </footer>
  );
}
