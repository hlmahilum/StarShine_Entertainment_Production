"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, Ticket } from "lucide-react";
import type { defaultHero } from "@/lib/content";
export function Hero({ slides }: { slides: (typeof defaultHero)[] }) {
  const [current, setCurrent] = useState(0),
    [paused, setPaused] = useState(false),
    reduce = useReducedMotion();
  const slide = slides[current],
    move = (amount: number) =>
      setCurrent((index) => (index + amount + slides.length) % slides.length);
  useEffect(() => {
    if (slides.length < 2 || paused || reduce) return;
    const timer = setInterval(
      () => setCurrent((i) => (i + 1) % slides.length),
      7500,
    );
    return () => clearInterval(timer);
  }, [slides.length, paused, reduce]);
  const split = slide.title === "Where Stars Shine and Music Comes Alive";
  return (
    <section
      className="hero"
      aria-roledescription={slides.length > 1 ? "carousel" : undefined}
      aria-label="Featured at StarShine"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          initial={{ opacity: reduce ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="hero-media"
        >
          {slide.mediaType === "video" && !reduce ? (
            <video
              src={slide.media}
              autoPlay
              muted
              loop
              playsInline
              aria-hidden="true"
            />
          ) : (
            <Image
              src={
                slide.mediaType === "image" ? slide.media : "/images/arena.webp"
              }
              alt=""
              fill
              sizes="100vw"
              preload={current === 0}
            />
          )}
        </motion.div>
      </AnimatePresence>
      <div className="hero-shade" />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow">
            <i />
            {slide.eyebrow}
          </div>
          <h1>
            {split ? (
              <>
                Where Stars Shine
                <br />
                and <em>Music Comes Alive</em>
              </>
            ) : (
              slide.title
            )}
          </h1>
          <p>{slide.description}</p>
          <div className="actions">
            <a className="button solid" href={slide.primaryUrl}>
              {slide.primaryLabel}
            </a>
            <a className="button outline" href={slide.secondaryUrl}>
              <Ticket />
              {slide.secondaryLabel}
            </a>
          </div>
        </div>
        {slides.length > 1 && (
          <div className="carousel-controls">
            <button
              className="icon-button"
              aria-label="Previous slide"
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <span aria-live="polite">
              {current + 1} / {slides.length}
            </span>
            <button
              className="icon-button"
              aria-label="Next slide"
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
            {!reduce && (
              <button
                className="icon-button"
                aria-label={paused ? "Play carousel" : "Pause carousel"}
                onClick={() => setPaused(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
