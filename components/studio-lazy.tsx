"use client";

// next/dynamic only splits client components when it is called from a client
// module, so the Studio page imports its editors through here. Each template
// then downloads its own editor instead of all five.
import dynamic from "next/dynamic";

export const VideoEditorStudio = dynamic(() => import("./studio").then((m) => m.VideoEditorStudio));
export const SlideshowStudio = dynamic(() => import("./slideshow-studio").then((m) => m.SlideshowStudio));
export const GridStudio = dynamic(() => import("./grid-studio").then((m) => m.GridStudio));
export const AiUgcStudio = dynamic(() => import("./ai-ugc-studio").then((m) => m.AiUgcStudio));
export const ThumbnailStudio = dynamic(() => import("./thumbnail-studio").then((m) => m.ThumbnailStudio));
