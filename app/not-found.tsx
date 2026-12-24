import Link from "next/link";
import { LogoMark } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-page px-6 text-center">
      <LogoMark size={44} />
      <h1 className="text-4xl font-bold">This page doesn&apos;t exist</h1>
      <p className="max-w-sm text-sm text-muted">
        The link may be old or mistyped. Head home and pick up from there.
      </p>
      <div className="flex gap-3">
        <Link href="/" className="btn-primary">
          Home
        </Link>
        <a href="mailto:ehleedev@gmail.com" className="btn-subtle">
          Support
        </a>
      </div>
    </main>
  );
}
