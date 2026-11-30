"use client";

import { useEffect, useRef, useState } from "react";

interface MarqueeTextCSSProps {
  children: string;
  maxWidth?: number;
  speed?: number;
  pauseOnHover?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export default function MarqueeTextCSS({
  children,
  maxWidth = 200,
  speed = 5,
  pauseOnHover = false,
  className,
  style,
}: MarqueeTextCSSProps) {
  const [shouldScroll, setShouldScroll] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = textRef.current;
    const contentEl = contentRef.current;
    if (!el || !contentEl) return;

    const measure = () => {
      setShouldScroll(el.scrollWidth > el.clientWidth);
    };

    measure();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      observer.observe(contentEl);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <div
      ref={textRef}
      className={`marquee-container ${pauseOnHover ? "marquee-pausable" : ""} ${className ?? ""}`.trim()}
      style={{
        maxWidth: `${maxWidth}px`,
        overflow: "hidden",
        whiteSpace: "nowrap",
        position: "relative",
        ...style,
      }}
    >
      <div
        ref={contentRef}
        className={`marquee-content ${shouldScroll ? "marquee-scroll" : ""}`}
        style={{
          display: "inline-block",
          paddingRight: shouldScroll ? "20px" : "0",
          animationDuration: `${speed}s`,
        }}
      >
        {children}
      </div>

      <style jsx>{`
        .marquee-content {
          transition: none;
        }

        .marquee-scroll {
          animation: marquee-move linear infinite;
        }

        .marquee-pausable:hover .marquee-scroll {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .marquee-scroll {
            animation: none;
          }
        }

        @keyframes marquee-move {
          0% {
            transform: translateX(0);
          }
          50% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </div>
  );
}
