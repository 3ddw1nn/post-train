"use client";

import { useEffect, useState } from "react";
import { ShaderGradientCanvas, ShaderGradient } from "@shadergradient/react";

export type ShaderVariant = keyof typeof VARIANTS;

const VARIANTS = {
  // Tall, narrow container (auth rail) — diagonal plane tuned to that aspect ratio.
  rail: {
    fov: 45,
    cDistance: 3.6,
    positionX: -1.4,
    rotationY: 10,
    rotationZ: 50,
  },
  // Wide, short container (landing page banners). A flat plane runs out of
  // horizontal coverage at these extreme aspect ratios, so it's zoomed in
  // (low fov) to guarantee edge-to-edge coverage; pair with StaticGradientBg
  // underneath so there's no solid-color flash before the canvas can paint.
  banner: {
    fov: 16,
    cDistance: 1.6,
    positionX: 0,
    rotationY: 0,
    rotationZ: 0,
  },
} as const;

/** The WebGL half of ShaderGradientBg. Kept in its own module because it pulls in three.js. */
export default function ShaderGradientCanvasLayer({ variant }: { variant: ShaderVariant }) {
  const { fov, ...v } = VARIANTS[variant];

  // The shader's plane is displaced by its own distortion field, so its
  // silhouette isn't a clean rectangle — at wide aspect ratios its warped
  // edge can enter the frame as a visible curved line with the static
  // background peeking through past it. Oversizing the canvas well beyond
  // the visible box (clipped by the section's own overflow-hidden) keeps
  // that edge permanently off-screen instead of chasing exact camera math.
  //
  // The canvas also starts life as a blank/transparent frame until WebGL
  // spins up, which reads as a flash against StaticGradientBg underneath.
  // Hold it invisible briefly, then ease it in once a frame has had time to
  // render, so the switch from static to animated is a fade, not a pop.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      style={{
        position: "absolute",
        inset: "-20%",
        opacity: ready ? 1 : 0,
        transition: "opacity 900ms ease",
      }}
    >
      {/* lazyLoad (the library default) fully unmounts/remounts the WebGL
          canvas on every scroll in/out of view via IntersectionObserver —
          that remount is the black "recompiling" flash. Keep it mounted. */}
      <ShaderGradientCanvas
        style={{ width: "100%", height: "100%" }}
        pixelDensity={1}
        fov={fov}
        lazyLoad={false}
      >
        <ShaderGradient
          type="plane"
          animate="on"
          shader="defaults"
          color1="#0a5f59"
          color2="#0e8177"
          color3="#1fae9d"
          cAzimuthAngle={180}
          cPolarAngle={90}
          cameraZoom={1}
          positionY={0}
          positionZ={0}
          rotationX={0}
          uDensity={1.3}
          uFrequency={5.5}
          uSpeed={0.4}
          uStrength={4}
          uAmplitude={1}
          brightness={1.1}
          envPreset="city"
          lightType="3d"
          grain="on"
          reflection={0.1}
          {...v}
        />
      </ShaderGradientCanvas>
    </div>
  );
}
