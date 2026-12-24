const LOGO_MARK_ASPECT = 320 / 172;

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-block shrink-0 bg-primary [mask:url(/logo-green.webp)_center/contain_no-repeat]"
      style={{ width: size * LOGO_MARK_ASPECT, height: size }}
    />
  );
}

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className="font-display text-xl font-bold tracking-tight text-ink">
        post train
      </span>
    </span>
  );
}
