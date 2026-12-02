import React, { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'miestate_hero_cms_config';

function isVideoSource(src = '', mediaType = '') {
  if (!src) return false;
  if (mediaType === 'video') return true;
  if (src.startsWith('data:video/')) return true;
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(src);
}

export default function HeroCmsWrapper({ children, cmsOverride = null }) {
  const containerRef = useRef(null);
  const [cmsData, setCmsData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [motionState, setMotionState] = useState({
    rx: 0,
    ry: 0,
    px: 50,
    py: 50,
    pressed: false,
  });
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const syncCms = (e) => {
      if (e?.detail) {
        setCmsData(e.detail);
        return;
      }
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        setCmsData(raw ? JSON.parse(raw) : null);
      } catch {
        setCmsData(null);
      }
    };

    window.addEventListener('storage', syncCms);
    window.addEventListener('miestate:hero-cms-updated', syncCms);
    return () => {
      window.removeEventListener('storage', syncCms);
      window.removeEventListener('miestate:hero-cms-updated', syncCms);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const h = Math.max(rect.height, 1);
      setScrollProgress(Math.min(Math.max(-rect.top / h, 0), 1));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const active = cmsOverride || cmsData;
  const isEnabled = Boolean(active && active.enabled !== false);

  if (!isEnabled) {
    return <div ref={containerRef}>{children}</div>;
  }

  const motionStyle = active?.motionStyle || 'live-3d';
  const fontFamily = active?.fontFamily || '';
  const mediaUrl = active?.mediaUrl || active?.heroImage || '';
  const headlineOverride = (active?.headline || '').trim();
  const subtextOverride = (active?.subtext || '').trim();
  const isVideo = isVideoSource(mediaUrl, active?.mediaType);

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    const tiltAmp = motionStyle === 'live-3d' ? 5 : motionStyle === 'spatial-browsing' ? 3 : 1.5;

    setMotionState((prev) => ({
      ...prev,
      ry: (x - 0.5) * tiltAmp * 2,
      rx: (0.5 - y) * tiltAmp * 2,
      px: Math.round(x * 100),
      py: Math.round(y * 100),
    }));
  };

  const handlePointerLeave = () => {
    setMotionState({ rx: 0, ry: 0, px: 50, py: 50, pressed: false });
  };

  let frameTransform = 'none';
  let mediaTransform = 'scale(1.04)';
  let textTransform = 'none';
  let frameOpacity = 1;

  if (motionStyle === 'live-3d') {
    const press = motionState.pressed ? 0.99 : 1;
    frameTransform = `perspective(1200px) rotateX(${motionState.rx.toFixed(2)}deg) rotateY(${motionState.ry.toFixed(2)}deg) scale(${press})`;
    mediaTransform = `translate3d(${(-motionState.ry * 2).toFixed(1)}px, ${(motionState.rx * 2).toFixed(1)}px, 0) scale(1.08)`;
    textTransform = `translate3d(${(motionState.ry * 1.5).toFixed(1)}px, ${(-motionState.rx * 1.5).toFixed(1)}px, 20px)`;
  } else if (motionStyle === 'spatial-browsing') {
    const panX = (motionState.px - 50) * -0.4;
    const panY = (motionState.py - 50) * -0.3;
    mediaTransform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(1.12)`;
    textTransform = `translate3d(${((motionState.px - 50) * 0.2).toFixed(1)}px, ${((motionState.py - 50) * 0.15).toFixed(1)}px, 0)`;
  } else if (motionStyle === 'touchable-surface') {
    frameTransform = motionState.pressed ? 'scale(0.985)' : 'scale(1)';
    mediaTransform = motionState.pressed ? 'scale(1.07)' : 'scale(1.03)';
  } else if (motionStyle === 'scroll-transition') {
    const yMove = Math.round(scrollProgress * 64);
    const sVal = (1 - scrollProgress * 0.05).toFixed(3);
    frameOpacity = Number((1 - scrollProgress * 0.35).toFixed(2));
    frameTransform = `translate3d(0, ${yMove}px, 0) scale(${sVal})`;
    mediaTransform = `translate3d(0, ${Math.round(scrollProgress * 30)}px, 0) scale(1.06)`;
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={() => setMotionState((p) => ({ ...p, pressed: true }))}
      onPointerUp={() => setMotionState((p) => ({ ...p, pressed: false }))}
      style={{ fontFamily: fontFamily || undefined }}
      className="relative overflow-hidden bg-[#09131e]"
    >
      <div
        style={{
          transform: frameTransform,
          opacity: frameOpacity,
          transition: motionState.pressed
            ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease-out'
            : 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out',
          transformStyle: 'preserve-3d',
        }}
        className="relative w-full min-h-[460px] sm:min-h-[540px] flex items-center text-white pt-20 pb-32 sm:pt-28 sm:pb-40 px-4 sm:px-8 overflow-hidden"
      >
        {/* Crisp Full-Bleed Image or Video Layer (No solid color wash blocking it) */}
        {mediaUrl ? (
          isVideo ? (
            <video
              key={mediaUrl}
              src={mediaUrl}
              autoPlay
              loop
              muted
              playsInline
              style={{
                transform: mediaTransform,
                transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
          ) : (
            <img
              key={mediaUrl}
              src={mediaUrl}
              alt="Featured Real Estate Hero"
              style={{
                transform: mediaTransform,
                transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
          )
        ) : null}

        {/* Subtle Readability Gradient & Touchable Glow */}
        <div
          style={{
            background:
              motionStyle === 'touchable-surface'
                ? `radial-gradient(520px circle at ${motionState.px}% ${motionState.py}%, rgba(255, 255, 255, 0.16), transparent 70%), linear-gradient(to right, rgba(9, 19, 30, 0.72), rgba(9, 19, 30, 0.25), transparent)`
                : 'linear-gradient(to right, rgba(9, 19, 30, 0.72), rgba(9, 19, 30, 0.28), transparent)',
          }}
          className="absolute inset-0 pointer-events-none"
        />

        {/* Hero Text & Buttons */}
        <div
          style={{
            transform: textTransform,
            transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-8 space-y-6 text-left">
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none text-white drop-shadow-md">
              {headlineOverride ? (
                headlineOverride
              ) : (
                <>
                  Find Your Place in{' '}
                  <span className="font-serif italic font-normal text-[#13865D]">Lagos</span>
                </>
              )}
            </h1>

            <p className="text-slate-100 text-base sm:text-xl font-normal max-w-xl leading-relaxed drop-shadow">
              {subtextOverride ||
                'Discover modern homes, apartments and premium properties across the city.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="/search"
                className="bg-[#174A8B] hover:bg-[#12386a] text-white font-bold px-7 py-3.5 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 inline-flex items-center gap-2"
              >
                <span>Explore Locations</span>
                <span>→</span>
              </a>

              <a
                href="/search?type=all"
                className="bg-white/15 hover:bg-white/25 text-white backdrop-blur-md font-semibold px-7 py-3.5 rounded-2xl shadow-md transition-all duration-300"
              >
                Find a Home
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}