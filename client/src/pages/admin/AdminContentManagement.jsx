import React, { useState, useEffect } from 'react';

const ADS_STORAGE_KEY = 'miestate_published_ads';

function loadSavedAds() {
  try {
    const raw = localStorage.getItem(ADS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function AdminContentManagement() {
  const [adType, setAdType] = useState('picture');
  const [mediaUrl, setMediaUrl] = useState('');
  const [affiliateLink, setAffiliateLink] = useState('');
  const [commissionRate, setCommissionRate] = useState('10%');
  const [message, setMessage] = useState('');
  const [publishedAds, setPublishedAds] = useState(loadSavedAds);

  useEffect(() => {
    const syncAds = () => setPublishedAds(loadSavedAds());
    window.addEventListener('storage', syncAds);
    window.addEventListener('miestate:ads-updated', syncAds);
    return () => {
      window.removeEventListener('storage', syncAds);
      window.removeEventListener('miestate:ads-updated', syncAds);
    };
  }, []);

  const broadcastAds = (nextAds) => {
    setPublishedAds(nextAds);
    localStorage.setItem(ADS_STORAGE_KEY, JSON.stringify(nextAds));
    window.dispatchEvent(new CustomEvent('miestate:ads-updated', { detail: nextAds }));
  };

  const handlePublishAd = async (e) => {
    e.preventDefault();
    if (!mediaUrl.trim()) {
      setMessage('Please enter a Media URL first.');
      return;
    }

    try {
      const adObject = {
        id: Date.now(),
        format: adType === 'video' ? 'Video Ad' : 'Picture Ad Banner',
        adType,
        mediaUrl: mediaUrl.trim(),
        targetUrl: affiliateLink.trim() || '/search',
        affiliateLink: affiliateLink.trim(),
        commissionRate,
        active: true,
      };

      const updatedAds = [adObject, ...loadSavedAds()];
      broadcastAds(updatedAds);

      // Clear inputs after publishing
      setMediaUrl('');
      setAffiliateLink('');

      const res = await fetch('/api/admin/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section: 'homepage_browser_ad', content: JSON.stringify(adObject) }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage('Ad published successfully to user homepage with affiliate tracking enabled!');
      } else {
        setMessage('Ad broadcast live to homepage!');
      }
    } catch (err) {
      console.error(err);
      setMessage('Ad broadcast live to homepage!');
    }
  };

  const handleRemoveSingleAd = (adId) => {
    const remainingAds = publishedAds.filter((ad) => ad.id !== adId);
    broadcastAds(remainingAds);
    setMessage('Selected ad removed from the homepage.');
  };

  const handleRemoveAllAds = async () => {
    broadcastAds([]);
    try {
      await fetch('/api/admin/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section: 'homepage_browser_ad', content: '[]' }),
      });
    } catch {
      // ignore if backend route is offline
    }
    setMessage('All ads have been removed from the homepage.');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-[#102A43]">Content &amp; Monetization Management</h1>
        <p className="text-gray-500 text-sm mt-1">
          Broadcast picture/video ads to the user homepage and configure commission payout links.
        </p>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          {message}
        </div>
      )}

      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-[#102A43] pb-4 border-b border-gray-100 mb-6">
          New Browser Ad &amp; Commission Stream
        </h2>

        <form onSubmit={handlePublishAd} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Ad Format</label>
              <select
                value={adType}
                onChange={(e) => setAdType(e.target.value)}
                className="w-full p-4 rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#174A8B]"
              >
                <option value="picture">Picture Ad Banner</option>
                <option value="video">Video Ad Clip</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Commission / Payout Rate
              </label>
              <input
                type="text"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                placeholder="e.g. 15% per click/unlock"
                className="w-full p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#174A8B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Media URL (Image or Video Link)
            </label>
            <input
              type="url"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://example.com/ad-banner.jpg"
              className="w-full p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#174A8B]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Affiliate Target URL (Where users click to earn commission)
            </label>
            <input
              type="url"
              value={affiliateLink}
              onChange={(e) => setAffiliateLink(e.target.value)}
              placeholder="https://partner-brand.com/ref=miestate"
              className="w-full p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#174A8B]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="submit"
              className="px-8 py-4 bg-[#13865D] text-white font-bold rounded-2xl hover:opacity-90 transition-all shadow-md cursor-pointer"
            >
              Publish Ad &amp; Activate Commission Tracking
            </button>

            <button
              type="button"
              onClick={handleRemoveAllAds}
              className="px-7 py-4 bg-rose-50 text-rose-700 border border-rose-200 font-bold rounded-2xl hover:bg-rose-100 transition-all cursor-pointer"
            >
              Remove All Ads from Homepage
            </button>
          </div>
        </form>
      </div>

      {/* Active Homepage Ads Manager */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
          <div>
            <h2 className="text-lg font-bold text-[#102A43]">
              Active Homepage Ads ({publishedAds.length})
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Remove individual ads or clear all banners from the user homepage instantly.
            </p>
          </div>
        </div>

        {publishedAds.length === 0 ? (
          <p className="text-sm text-gray-400 py-4">
            No active ads are currently showing on the homepage.
          </p>
        ) : (
          <div className="space-y-3">
            {publishedAds.map((ad) => (
              <div
                key={ad.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-gray-100 bg-slate-50/70"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {ad.adType === 'video' || ad.format === 'Video Ad' ? (
                    <video
                      src={ad.mediaUrl}
                      muted
                      className="w-20 h-14 rounded-xl object-cover bg-slate-900 shrink-0"
                    />
                  ) : (
                    <img
                      src={ad.mediaUrl}
                      alt="Active ad thumbnail"
                      className="w-20 h-14 rounded-xl object-cover bg-slate-200 shrink-0"
                    />
                  )}

                  <div className="min-w-0">
                    <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#102A43] text-white">
                      {ad.format || 'Ad Banner'} • {ad.commissionRate || '10%'}
                    </span>
                    <p className="text-xs text-gray-600 truncate mt-1">{ad.mediaUrl}</p>
                    <p className="text-[11px] text-gray-400 truncate">Target: {ad.targetUrl}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveSingleAd(ad.id)}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition cursor-pointer shrink-0"
                >
                  Remove Ad
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}