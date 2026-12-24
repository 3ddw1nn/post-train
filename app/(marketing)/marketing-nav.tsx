"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { Icon } from "@/components/icons";
import { Dropdown } from "@/components/interactive";
import { AvatarMenu } from "@/components/avatar-menu";

type NavUser = { name: string; isStaff: boolean };

const LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Platforms", href: "/#platforms" },
  { label: "FAQ", href: "/#faq" },
  { label: "Blog", href: "/blog" },
];

export function MarketingNav({ user }: { user: NavUser | null }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <Link href="/">
            <Logo size={26} />
          </Link>
          <nav className="hidden items-center gap-5 text-sm font-semibold lg:flex">
            {LINKS.map((l) => (
              <Link key={l.label} href={l.href} className="text-ink/80 hover:text-ink">
                {l.label}
              </Link>
            ))}
            <Dropdown
              width={190}
              trigger={
                <button type="button" className="flex items-center gap-1 text-ink/80 hover:text-ink">
                  Tools <Icon name="chevronDown" size={13} />
                </button>
              }
            >
              <Link href="/tools" className="block px-3 py-2 text-sm font-medium hover:bg-raised">
                Free Tools
              </Link>
              <Link href="/growth-playbook" className="block px-3 py-2 text-sm font-medium hover:bg-raised">
                Growth Playbook
              </Link>
            </Dropdown>
            <Link href="/docs/api" className="text-ink/80 hover:text-ink">
              Docs
            </Link>
            {user ? (
              <>
                <Link href="/dashboard" className="btn-primary !py-1.5">
                  Dashboard
                </Link>
                <AvatarMenu name={user.name} isStaff={user.isStaff} />
              </>
            ) : (
              <Link href="/signin" className="btn-primary !py-1.5">
                  Log in
                </Link>
            )}
          </nav>
          <div className="lg:hidden">
            <button
              type="button"
              className="btn-subtle !px-2.5"
              aria-label="Open main menu"
              onClick={() => setOpen(true)}
            >
              <Icon name="list" size={18} />
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-surface p-6 lg:hidden">
          <div className="flex items-center justify-between">
            <Logo size={26} />
            <button
              type="button"
              aria-label="Close menu"
              className="btn-subtle !px-2.5"
              onClick={() => setOpen(false)}
            >
              <Icon name="x" size={18} />
            </button>
          </div>
          <nav className="mt-8 flex flex-col gap-4 text-lg font-semibold">
            {LINKS.map((l) => (
              <Link key={l.label} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            <Link href="/tools" onClick={() => setOpen(false)}>Free Tools</Link>
            <Link href="/growth-playbook" onClick={() => setOpen(false)}>Growth Playbook</Link>
            <Link href="/docs/api" onClick={() => setOpen(false)}>Docs</Link>
            {user ? (
              <>
                {user.isStaff && (
                  <Link href="/staff" onClick={() => setOpen(false)}>Admin</Link>
                )}
                <button
                  type="button"
                  className="text-left text-danger"
                  onClick={() => fetch("/api/auth/signout", { method: "POST" }).then(() => (window.location.href = "/signin"))}
                >
                  Logout
                </button>
                <Link href="/dashboard" className="btn-primary mt-2 w-full" onClick={() => setOpen(false)}>
                  Dashboard
                </Link>
              </>
            ) : (
              <Link href="/signin" className="btn-primary mt-2 w-full" onClick={() => setOpen(false)}>
                  Log in
                </Link>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
