export function YazakiWaveBackground() {
  return (
    <>
      {/* Silky Airy Off-White Diagonal Base */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#f7f9fd]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 55% at 50% 45%, rgba(255,255,255,0.95) 0%, rgba(244,247,253,0.85) 65%, rgba(236,242,251,0.9) 100%)',
        }}
      />

      {/* Top-Left Luminous Crimson-to-Blush Sweeping Silk Wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 640 340"
        preserveAspectRatio="none"
        className="pointer-events-none fixed left-0 top-0 z-0 h-[38vh] w-[52vw] max-w-[660px]"
      >
        <defs>
          <linearGradient id="yzkTopWaveOuter" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#fecdd3" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="yzkTopWaveMid" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e3191e" stopOpacity="0.45" />
            <stop offset="48%" stopColor="#fb7185" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ffe4e6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="yzkTopWaveInner" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e11d48" stopOpacity="0.58" />
            <stop offset="60%" stopColor="#fda4af" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,0 L560,0 C420,120 220,210 0,295 Z"
          fill="url(#yzkTopWaveOuter)"
        />
        <path
          d="M0,0 L410,0 C285,105 155,175 0,225 Z"
          fill="url(#yzkTopWaveMid)"
        />
        <path
          d="M0,0 L260,0 C175,78 90,128 0,162 Z"
          fill="url(#yzkTopWaveInner)"
        />
      </svg>

      {/* Bottom-Right Luminous Crimson-to-Blush Sweeping Silk Wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 680 380"
        preserveAspectRatio="none"
        className="pointer-events-none fixed bottom-0 right-0 z-0 h-[44vh] w-[58vw] max-w-[740px]"
      >
        <defs>
          <linearGradient id="yzkBotWaveOuter" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#fecdd3" stopOpacity="0.48" />
            <stop offset="60%" stopColor="#ffe4e6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="yzkBotWaveMid" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#e3191e" stopOpacity="0.72" />
            <stop offset="45%" stopColor="#fb7185" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#fecdd3" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="yzkBotWaveInner" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#d1151a" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#f43f5e" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#fda4af" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path
          d="M120,380 C300,255 490,155 680,85 L680,380 Z"
          fill="url(#yzkBotWaveOuter)"
        />
        <path
          d="M230,380 C395,275 545,195 680,145 L680,380 Z"
          fill="url(#yzkBotWaveMid)"
        />
        <path
          d="M360,380 C485,305 585,250 680,218 L680,380 Z"
          fill="url(#yzkBotWaveInner)"
        />
      </svg>

      {/* Subtle Soft Rose Dot Grid Accents (Top-Right & Bottom-Left) */}
      <div
        aria-hidden="true"
        className="dojo-dot-accent pointer-events-none fixed right-6 top-28 z-0 h-20 w-24 opacity-50"
      />
      <div
        aria-hidden="true"
        className="dojo-dot-accent pointer-events-none fixed bottom-10 left-4 z-0 h-24 w-16 opacity-50"
      />
    </>
  );
}
