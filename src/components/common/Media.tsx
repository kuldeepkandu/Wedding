import Image from "next/image";

interface Props {
  src?: string;
  alt?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  /** Provide both for a fixed-size image; otherwise it fills its (relative) parent. */
  width?: number;
  height?: number;
}

const isVideo = (s: string) => /\.(mp4|webm)(\?|$)/i.test(s);

/** Renders JSON-configured images, animated GIFs, and MP4/WebM video. */
export default function Media({
  src,
  alt = "",
  className,
  priority,
  sizes = "100vw",
  width,
  height,
}: Props) {
  if (!src) return null;

  if (isVideo(src)) {
    return (
      <video
        className={`absolute inset-0 h-full w-full ${className ?? ""}`}
        src={src}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        aria-hidden={alt ? undefined : true}
        aria-label={alt || undefined}
      />
    );
  }

  const unoptimized = /^https?:\/\//.test(src) || /\.(gif|svg)(\?|$)/i.test(src);

  if (width && height) {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        priority={priority}
        unoptimized={unoptimized}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      priority={priority}
      unoptimized={unoptimized}
    />
  );
}
