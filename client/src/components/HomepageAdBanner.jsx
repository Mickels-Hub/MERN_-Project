import React, { useEffect, useState } from 'react';

const ADS_STORAGE_KEY = 'miestate_published_ads';

function parseAdsFromStorage() {
  try {
    const raw = localStorage.getItem(ADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && typeof parsed === 'object') return [parsed];
    return [];
  } catch {
    return [];
  }
}

export default function HomepageAdBanner() {
  const [ads, setAds] = useState(parseAdsFromStorage);

  useEffect(() => {
    const handleAdsUpdate = (e) => {
      if (Array.isArray(e?.detail)) {
        setAds(e.detail);
      } else if (e?.detail && typeof e.detail === 'object') {
        setAds([e.detail]);
      } else {
        setAds(parseAdsFromStorage());
      }
    };

    window.addEventListener('storage', handleAdsUpdate);
    window.addEventListener('miestate:ads-updated', handleAdsUpdate);
    return () => {
      window.removeEventListener('storage', handleAdsUpdate);
      window.removeEventListener('miestate:ads-updated', handleAdsUpdate);
    };
  }, []);

  if (!ads.length) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 my-6 space-y-4">
      {ads.map((ad, idx) => {
        const mediaSrc = ad.mediaUrl || ad.imageUrl || ad.url || '';
        const targetHref = ad.targetUrl || ad.affiliateUrl || '/search';
        const isVid =
          ad.format === 'Video Ad' ||
          /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(mediaSrc) ||
          mediaSrc.startsWith('data:video/');

        return (
          <a
            key={ad.id || idx}
            href={targetHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block rounded-2xl overflow-hidden border border-slate-200 bg-[#102A43] text-white shadow-md hover:shadow-xl transition"
          >
            {mediaSrc ? (
              isVid ? (
                <video
                  src={mediaSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-44 sm:h-56 object-cover opacity-90 group-hover:scale-[1.02] transition-transform duration-500"
                />
              ) : (
                <img
                  src={mediaSrc}
                  alt={ad.title || 'Sponsored Property Banner'}
                  className="w-full h-44 sm:h-56 object-cover opacity-90 group-hover:scale-[1.02] transition-transform duration-500"
                />
              )
            ) : null}

            <div className="absolute inset-0 bg-gradient-to-r from-[#09131e]/85 via-[#09131e]/40 to-transparent flex items-center justify-between px-6 sm:px-10">
              <div>
                <span className="inline-block text-[11px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full bg-[#13865D] text-white mb-2">
                  Sponsored • {ad.commissionRate || '10%'} Partner Stream
                </span>
                <p className="text-lg sm:text-2xl font-extrabold text-white">
                  {ad.title || 'Featured Real Estate Showcase'}
                </p>
              </div>
              <span className="px-4 py-2 rounded-xl bg-white/15 group-hover:bg-white/25 backdrop-blur-sm text-xs sm:text-sm font-semibold shrink-0">
                View Offer →
              </span>
            </div>
          </a>
        );
      })}
    </section>
  );
}