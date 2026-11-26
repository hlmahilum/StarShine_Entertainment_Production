"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize, X } from "lucide-react";
export function MediaGrid({
  images,
  videos,
}: {
  images: { id: string; url: string; caption: string }[];
  videos: { id: string; url: string; caption: string }[];
}) {
  const [index, setIndex] = useState(0),
    dialog = useRef<HTMLDialogElement>(null);
  const previous = () =>
      setIndex((i) => (i + images.length - 1) % images.length),
    next = () => setIndex((i) => (i + 1) % images.length);
  return (
    <>
      <div className="media-grid">
        {images.map((image, i) => (
          <figure key={image.id}>
            <button
              onClick={() => {
                setIndex(i);
                dialog.current?.showModal();
              }}
              aria-label={"Open image " + (image.caption || String(i + 1))}
            >
              <Image
                src={image.url}
                alt={image.caption}
                fill
                sizes="(max-width:720px) 50vw, 33vw"
                unoptimized={!image.url.includes("res.cloudinary.com")}
              />
            </button>
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>
        ))}
        {videos.map((video) => (
          <figure key={video.id}>
            <video
              aria-label={video.caption || "Gallery video"}
              src={video.url}
              controls
              playsInline
              preload="none"
            />
            {video.caption && <figcaption>{video.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {images.length > 0 && (
        <dialog
          className="lightbox"
          ref={dialog}
          aria-label="Full-size gallery image"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") previous();
            if (e.key === "ArrowRight") next();
          }}
        >
          <div className="actions">
            <button
              className="icon-button"
              onClick={() => dialog.current?.close()}
              aria-label="Close image"
            >
              <X />
            </button>
            <button
              className="icon-button"
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen();
                else void dialog.current?.requestFullscreen?.().catch(() => {});
              }}
              aria-label="Toggle full screen"
            >
              <Maximize />
            </button>
          </div>
          {/* The source image determines the lightbox dimensions. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[index].url} alt={images[index].caption} />
          <div className="actions">
            <button
              className="icon-button"
              onClick={previous}
              aria-label="Previous image"
            >
              <ChevronLeft />
            </button>
            <span aria-live="polite">
              {index + 1} / {images.length} {images[index].caption}
            </span>
            <button
              className="icon-button"
              onClick={next}
              aria-label="Next image"
            >
              <ChevronRight />
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
export function Countdown({ date }: { date: string }) {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const update = () =>
      setRemaining(
        Math.max(0, Math.ceil((Date.parse(date) - Date.now()) / 60000)),
      );
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, [date]);
  if (remaining === null || remaining === 0) return null;
  return (
    <p>
      Starts in {Math.floor(remaining / 1440)}d{" "}
      {Math.floor(remaining / 60) % 24}h {remaining % 60}m
    </p>
  );
}
export function Share({ url, title }: { url: string; title: string }) {
  const [status, setStatus] = useState("");
  return (
    <div className="actions">
      <a
        className="button outline"
        href={
          "https://www.facebook.com/sharer/sharer.php?u=" +
          encodeURIComponent(url)
        }
        target="_blank"
        rel="noreferrer"
      >
        Share on Facebook
      </a>
      <button
        className="button outline"
        onClick={async () => {
          try {
            if (navigator.share) await navigator.share({ url, title });
            else {
              await navigator.clipboard.writeText(url);
              setStatus("Link copied");
            }
          } catch {
            setStatus("Copy the address from your browser.");
          }
        }}
      >
        Share Link
      </button>
      <span aria-live="polite">{status}</span>
    </div>
  );
}
