import React, { useState, useEffect } from 'react';

const STORAGE_KEY = 'miestate_hero_cms_config';

const MOTION_STYLES = [
  {
    value: 'live-3d',
    label: 'Live 3D Hero (Interactive Pointer Tilt & Depth)',
    bgColor: 'transparent',
    fontFamily: "'Poppins', sans-serif",
  },
  {
    value: 'scroll-transition',
    label: 'Transition as Scroll (Smooth Depth & Fade on Scroll)',
    bgColor: 'transparent',
    fontFamily: "'Inter', sans-serif",
  },
  {
    value: 'spatial-browsing',
    label: 'Spatial Browsing (Layered Pan & Perspective Drift)',
    bgColor: 'transparent',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  {
    value: 'touchable-surface',
    label: 'Touchable Surface (Tactile Press & Glow Response)',
    bgColor: 'transparent',
    fontFamily: "'Poppins', sans-serif",
  },
];

function normalizeBgInput(val) {
  const cleaned = (val || '').trim();
  if (!cleaned || cleaned.toLowerCase() === 'transparent' || cleaned.toLowerCase() === 'none') {
    return 'transparent';
  }
  if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(cleaned)) {
    return cleaned;
  }
  return '#102A43';
}

export default function AdminHomepageManagement() {
  const [motionStyle, setMotionStyle] = useState('live-3d');
  const [bgColor, setBgColor] = useState('transparent');
  const [fontFamily, setFontFamily] = useState("'Poppins', sans-serif");
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState('image');
  const [fileName, setFileName] = useState('');
  const [headline, setHeadline] = useState('');
  const [subtext, setSubtext] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.motionStyle) setMotionStyle(parsed.motionStyle);
        if (parsed.bgColor !== undefined) setBgColor(normalizeBgInput(parsed.bgColor));
        if (parsed.fontFamily) setFontFamily(parsed.fontFamily);
        if (parsed.mediaUrl) setMediaUrl(parsed.mediaUrl);
        if (parsed.mediaType) setMediaType(parsed.mediaType);
        if (parsed.headline) setHeadline(parsed.headline);
        if (parsed.subtext) setSubtext(parsed.subtext);
      }
    } catch {
      // ignore storage read errors
    }
  }, []);

  const broadcastConfig = (nextConfig) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextConfig));
      window.dispatchEvent(new CustomEvent('miestate:hero-cms-updated', { detail: nextConfig }));
    } catch {
      setErrorMessage(
        'File is too large for browser Base64 storage (localStorage limit is ~5MB). Use a smaller image/clip or paste a direct URL.'
      );
    }
  };

  const handleStyleChange = (newStyle) => {
    setMotionStyle(newStyle);
    setErrorMessage('');
    const preset = MOTION_STYLES.find((s) => s.value === newStyle);
    const nextFont = preset ? preset.fontFamily : fontFamily;
    setFontFamily(nextFont);

    const updated = {
      enabled: true,
      motionStyle: newStyle,
      bgColor: normalizeBgInput(bgColor),
      fontFamily: nextFont,
      mediaUrl,
      mediaType,
      headline,
      subtext,
    };
    broadcastConfig(updated);
    setStatusMessage(`Applied "${preset?.label || newStyle}" live.`);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage('');
    setStatusMessage('');

    const isVid = file.type.startsWith('video/') || /\.(mp4|webm|mov|ogg)$/i.test(file.name);
    const detectedType = isVid ? 'video' : 'image';

    if (isVid && file.size > 3.5 * 1024 * 1024) {
      setErrorMessage(
        'Tip: Videos over ~3.5MB may not fit in Base64 localStorage. Use a short/compressed clip (<3.5MB) or paste a direct video URL below.'
      );
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64Result = reader.result;
      if (typeof base64Result !== 'string') return;

      setMediaUrl(base64Result);
      setMediaType(detectedType);
      setFileName(file.name);

      const updated = {
        enabled: true,
        motionStyle,
        bgColor: normalizeBgInput(bgColor),
        fontFamily,
        mediaUrl: base64Result,
        mediaType: detectedType,
        headline,
        subtext,
      };
      broadcastConfig(updated);
      setStatusMessage(`Loaded ${detectedType.toUpperCase()} (${file.name}) as Base64 into Hero.`);
    };
    reader.readAsDataURL(file);
  };

  const handleClearMedia = () => {
    setMediaUrl('');
    setMediaType('image');
    setFileName('');
    setErrorMessage('');
    const updated = {
      enabled: true,
      motionStyle,
      bgColor: normalizeBgInput(bgColor),
      fontFamily,
      mediaUrl: '',
      mediaType: 'image',
      headline,
      subtext,
    };
    broadcastConfig(updated);
    setStatusMessage('Cleared Hero media.');
  };

  const handlePublish = (e) => {
    e.preventDefault();
    setErrorMessage('');
    const validBg = normalizeBgInput(bgColor);
    setBgColor(validBg);

    const payload = {
      enabled: true,
      motionStyle,
      bgColor: validBg,
      fontFamily,
      mediaUrl,
      mediaType,
      headline,
      subtext,
    };

    broadcastConfig(payload);
    setStatusMessage('Hero changes published live with zero errors!');
  };

  const handleRestoreOriginal = () => {
    setErrorMessage('');
    setMotionStyle('live-3d');
    setBgColor('transparent');
    setFontFamily("'Poppins', sans-serif");
    setMediaUrl('');
    setMediaType('image');
    setFileName('');
    setHeadline('');
    setSubtext('');

    const resetPayload = {
      enabled: false,
      motionStyle: 'live-3d',
      bgColor: 'transparent',
      fontFamily: "'Poppins', sans-serif",
      mediaUrl: '',
      mediaType: 'image',
      headline: '',
      subtext: '',
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(resetPayload));
    window.dispatchEvent(new CustomEvent('miestate:hero-cms-updated', { detail: resetPayload }));
    setStatusMessage('Restored original Hero section.');
  };

  const colorPickerValue = /^#([0-9A-Fa-f]{6})$/.test(bgColor.trim()) ? bgColor.trim() : '#102A43';

  return (
    <form onSubmit={handlePublish} className="space-y-6 max-w-4xl">
      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium">
          {errorMessage}
        </div>
      )}

      {/* Hero Interaction & 3D Motion Style */}
      <div>
        <label className="block text-sm font-semibold text-slate-800 mb-2">
          Hero Interaction &amp; 3D Motion Style
        </label>
        <select
          value={motionStyle}
          onChange={(e) => handleStyleChange(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#174A8B]"
        >
          {MOTION_STYLES.map((style) => (
            <option key={style.value} value={style.value}>
              {style.label}
            </option>
          ))}
        </select>
      </div>

      {/* Color & Font */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-2">
            Hero Background Color (Use &quot;transparent&quot; to show pure video)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={colorPickerValue}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-11 w-12 rounded-lg border border-slate-300 cursor-pointer shrink-0"
            />
            <input
              type="text"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              placeholder="transparent"
              className="flex-1 min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            />
            <button
              type="button"
              onClick={() => setBgColor('transparent')}
              className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer shrink-0"
            >
              Clear Tint
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-2">
            Hero Font Family
          </label>
          <select
            value={fontFamily}
            onChange={(e) => setFontFamily(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900"
          >
            <option value="'Poppins', sans-serif">Poppins</option>
            <option value="'Inter', sans-serif">Inter</option>
            <option value="'Plus Jakarta Sans', sans-serif">Plus Jakarta Sans</option>
            <option value="inherit">Original App Font (Default)</option>
          </select>
        </div>
      </div>

      {/* Upload Image or Video (Base64) */}
      <div>
        <label className="block text-sm font-semibold text-slate-800 mb-2">
          Hero Background Image or Video (Base64 Upload from PC)
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <label className="px-4 py-2.5 rounded-xl bg-[#102A43] hover:bg-[#174A8B] text-white text-sm font-semibold cursor-pointer transition">
            Choose File (Image / Video)
            <input
              type="file"
              accept="image/*,video/mp4,video/webm,video/ogg,video/quicktime"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          <span className="text-xs text-slate-500">
            {fileName ? `Selected: ${fileName}` : mediaUrl ? 'Base64 media active' : 'No file chosen'}
          </span>
        </div>

        <input
          type="text"
          value={mediaUrl.startsWith('data:') ? '' : mediaUrl}
          onChange={(e) => {
            const val = e.target.value.trim();
            setMediaUrl(val);
            setMediaType(/\.(mp4|webm|mov|ogg)(\?.*)?$/i.test(val) ? 'video' : 'image');
          }}
          placeholder="Or paste an image / .mp4 video URL (recommended for large videos)"
          className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900"
        />

        {mediaUrl && (
          <div className="relative mt-4 rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 max-h-64">
            {mediaType === 'video' ? (
              <video
                src={mediaUrl}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-56 object-cover"
              />
            ) : (
              <img
                src={mediaUrl}
                alt="Hero CMS preview"
                className="w-full h-56 object-cover"
              />
            )}
            <button
              type="button"
              onClick={handleClearMedia}
              className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-900 text-white text-xs font-semibold cursor-pointer"
            >
              Clear Media
            </button>
          </div>
        )}
      </div>

      {/* Overrides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-2">
            Hero Headline Override (Leave blank to keep original)
          </label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="Keep empty to use your coded headline"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-2">
            Hero Subtext Override (Leave blank to keep original)
          </label>
          <input
            type="text"
            value={subtext}
            onChange={(e) => setSubtext(e.target.value)}
            placeholder="Keep empty to use your coded subtext"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-4 pt-2">
        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-[#102A43] hover:bg-[#174A8B] text-white text-sm font-bold transition cursor-pointer"
        >
          Publish Hero Changes
        </button>

        <button
          type="button"
          onClick={handleRestoreOriginal}
          className="px-6 py-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-sm font-bold transition cursor-pointer"
        >
          Remove &amp; Restore Original Hero
        </button>
      </div>
    </form>
  );
}