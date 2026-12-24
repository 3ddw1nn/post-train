import { Icon } from "./icons";

const TONES = ["bg-block-lilac", "bg-block-butter", "bg-block-sky", "bg-block-pink"];

/** Fills its frame with the post itself: the media, or for text posts the words. */
export function PostArt({
  thumb,
  caption,
  tone = 0,
  small = false,
}: {
  thumb: { id: string; kind: string } | null | undefined;
  caption: string;
  tone?: number;
  small?: boolean;
}) {
  const src = thumb && `/api/media-file/${thumb.id}`;
  if (src && thumb.kind === "video")
    return <video src={src} className="h-full w-full object-cover" muted playsInline preload="metadata" />;
  // eslint-disable-next-line @next/next/no-img-element
  if (src && thumb.kind === "image") return <img src={src} alt="" className="h-full w-full object-cover" />;
  return (
    <span className={`flex h-full w-full text-[#141414] ${TONES[tone % TONES.length]} ${small ? "items-center justify-center" : "items-end p-4 pt-12"}`}>
      {small ? (
        <Icon name="type" size={13} />
      ) : (
        <span className="line-clamp-6 text-lg font-bold leading-tight">{caption || "No caption yet"}</span>
      )}
    </span>
  );
}
