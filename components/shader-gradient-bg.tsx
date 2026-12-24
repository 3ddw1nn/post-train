"use client";

import dynamic from "next/dynamic";
import type { ShaderVariant } from "./shader-gradient-canvas";

// Decoration only, so three.js loads after the page is usable instead of
// blocking sign-in and the landing page.
const ShaderGradientCanvasLayer = dynamic(() => import("./shader-gradient-canvas"), { ssr: false });

/**
 * Animated brand-teal shader gradient, layered as a decorative overlay over
 * whatever solid background color the container already has. Pass `fadeAt`
 * (px) where it needs to dissolve into an adjacent lighter area, eased into a
 * long, gradual fade rather than a hard cutoff.
 */
export function ShaderGradientBg({
  className,
  fadeAt,
  variant = "banner",
}: {
  className?: string;
  fadeAt?: number;
  variant?: ShaderVariant;
}) {
  const maskStyle: React.CSSProperties = fadeAt
    ? {
        maskImage: [
          "linear-gradient(100deg",
          "black 0px",
          `black ${fadeAt * 0.19}px`,
          `rgba(0,0,0,0.82) ${fadeAt * 0.38}px`,
          `rgba(0,0,0,0.55) ${fadeAt * 0.58}px`,
          `rgba(0,0,0,0.28) ${fadeAt * 0.78}px`,
          `transparent ${fadeAt}px)`,
        ].join(", "),
      }
    : {};
  if (maskStyle.maskImage) maskStyle.WebkitMaskImage = maskStyle.maskImage;

  return (
    <div aria-hidden className={className} style={maskStyle}>
      {variant === "rail" && <StaticGradientBg className="absolute inset-0" />}
      <ShaderGradientCanvasLayer variant={variant} />
    </div>
  );
}

// Inline SVG "TV static" grain — dense, fine, edge-to-edge duotone speckle
// (turbulence → grayscale → contrast-punched → mapped to navy/green), not a
// smooth gradient with sparse light flecks. A static data URI: no canvas, no
// JS chunk, nothing to animate in.
const GRAIN_URL =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1900' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.6' numOctaves='1' seed='5' stitchTiles='stitch' result='t'/%3E%3CfeColorMatrix in='t' type='matrix' values='0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 0 1' result='gray'/%3E%3CfeComponentTransfer in='gray' result='contrast'%3E%3CfeFuncR type='linear' slope='4.6' intercept='-2.0'/%3E%3CfeFuncG type='linear' slope='4.6' intercept='-2.0'/%3E%3CfeFuncB type='linear' slope='4.6' intercept='-2.0'/%3E%3C/feComponentTransfer%3E%3CfeComponentTransfer in='contrast' result='duotone'%3E%3CfeFuncR type='table' tableValues='0.01 0.16'/%3E%3CfeFuncG type='table' tableValues='0.015 0.52'/%3E%3CfeFuncB type='table' tableValues='0.03 0.26'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.8'/%3E%3C/svg%3E\")";

/**
 * Static CSS approximation of ShaderGradientBg's "banner" palette. Renders
 * instantly (no JS, no canvas), so stack it underneath ShaderGradientBg —
 * same `absolute inset-0`, painted first — as its background: the WebGL
 * canvas is transparent until its first frame, so without this the section's
 * flat fallback color shows through and then hard-cuts to the gradient once
 * the shader paints. With it, the cut is gradient-to-gradient and invisible.
 */
export function StaticGradientBg({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={className}
      style={{
        backgroundImage: `${GRAIN_URL}, radial-gradient(140% 160% at 58% 10%, #1fae9d 0%, #0e8177 32%, #0a5f59 64%, #063b36 100%)`,
        backgroundSize: "100% 100%, 100% 100%",
        backgroundRepeat: "no-repeat, no-repeat",
      }}
    />
  );
}
