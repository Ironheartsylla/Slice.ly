import { useState, useMemo } from 'react';

const SCISSOR_COUNT = 12;
const ANIMATION_DURATION = 1000;
const SIZES = ['w-10 h-10', 'w-12 h-12', 'w-16 h-16'];
const TOPS = ['top-2', 'top-10', 'top-20', 'top-1/3', 'top-1/2', 'top-3/4'];
const SIDES = ['left-2', 'left-10', 'left-1/4', 'left-1/2', 'right-2', 'right-10', 'right-1/4'];
const OPACITIES = ['opacity-30', 'opacity-40', 'opacity-50'];
const ANIMATIONS = ['animate-float', 'animate-float-left', 'animate-float-right', 'animate-float-diagonal'];
const FLYING_SCISSORS_COUNT = 3;

const isValidUrl = (urlString: string) => {
  try {
    new URL(urlString);
    return true;
  } catch {
    return false;
  }
};

const getRandomScissor = () => {
  const size = SIZES[Math.floor(Math.random() * SIZES.length)];
  const top = TOPS[Math.floor(Math.random() * TOPS.length)];
  const side = SIDES[Math.floor(Math.random() * SIDES.length)];
  const opacity = OPACITIES[Math.floor(Math.random() * OPACITIES.length)];
  const anim = ANIMATIONS[Math.floor(Math.random() * ANIMATIONS.length)];
  const rotate = Math.floor(Math.random() * 360);
  return { size, top, side, opacity, anim, rotate };
};

export default function Home() {
  const [url, setUrl] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [sliceEffect, setSliceEffect] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Memoize scissors positions to prevent re-rendering
  const scissors = useMemo(() => {
    return [...Array(SCISSOR_COUNT)].map(() => getRandomScissor());
  }, []);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Failed to copy to clipboard');
    }
  };

  const handleShorten = async (e?: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>) => {
    if (e) e.preventDefault();
    
    setError('');
    
    if (!url.trim()) {
      setError('Please enter a URL.');
      return;
    }

    if (!isValidUrl(url)) {
      setError('Please enter a valid URL (e.g., https://example.com)');
      return;
    }

    if (customSlug && customSlug.length > 50) {
      setError('Custom slug must be 50 characters or less');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, slug: customSlug }),
      });
      const data = await res.json();
      if (res.ok) {
        setShortUrl(data.shortUrl);
        // Reset form
        setUrl('');
        setCustomSlug('');
        // Trigger slice effect
        setSliceEffect(true);
        setTimeout(() => setSliceEffect(false), ANIMATION_DURATION);
      } else {
        setError(data.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-white overflow-hidden">
      {/* ✂️ Random Floating Scissors */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 pointer-events-none overflow-hidden">
        {scissors.map((scissor, i) => (
          <img
            key={i}
            src="/scissors.svg"
            alt="Decorative scissors"
            className={`${scissor.size} absolute ${scissor.top} ${scissor.side} ${scissor.opacity} ${scissor.anim}`}
            style={{
              pointerEvents: 'none',
              transform: `rotate(${scissor.rotate}deg)`,
              zIndex: 1,
            }}
            onError={() => console.error('Failed to load /scissors.svg')}
          />
        ))}
      </div>

      {/* ✂️ Flying Scissors Animation on Click */}
      {sliceEffect &&
        [...Array(FLYING_SCISSORS_COUNT)].map((_, i) => (
          <img
            key={i}
            src="/scissors.svg"
            alt="Slicing animation"
            className="absolute w-12 left-1/2 top-1/2 animate-slice-zoom-fly z-50"
            style={{
              transform: `translate(-50%, -50%) rotate(${Math.random() * 360}deg)`,
            }}
          />
        ))}

      {/* 🔳 UI Box */}
      <div className="bg-white/70 backdrop-blur-md p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
        <h1 className="text-4xl font-bold mb-6 bg-gradient-to-r from-red-500 via-pink-500 to-yellow-500 bg-clip-text text-transparent">
          Slice.ly ✂️
        </h1>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleShorten} className="space-y-4">
          <input
            type="url"
            placeholder="Paste a long URL (e.g., https://example.com)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={loading}
            aria-label="URL to shorten"
            className="w-full p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-black placeholder-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
          />

          <div>
            <input
              type="text"
              placeholder="Custom slug (optional, max 50 chars)"
              value={customSlug}
              onChange={(e) => setCustomSlug(e.target.value.slice(0, 50))}
              disabled={loading}
              aria-label="Custom slug"
              className="w-full p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-black placeholder-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <p className="text-xs text-gray-500 mt-1">{customSlug.length}/50</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="w-full bg-gradient-to-r from-red-500 via-pink-500 to-yellow-500 text-white py-3 rounded-xl font-semibold hover:from-red-600 hover:to-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Slicing...' : 'Slice it!'}
          </button>
        </form>

        {shortUrl && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">Your Sliced URL:</p>
            <div className="flex items-center gap-2">
              <a
                href={shortUrl}
                className="flex-1 text-blue-600 hover:text-blue-700 underline font-medium break-all text-sm"
                target="_blank"
                rel="noopener noreferrer"
              >
                {shortUrl}
              </a>
              <button
                onClick={copyToClipboard}
                className="px-3 py-2 bg-blue-500 text-white rounded-lg text-xs font-semibold hover:bg-blue-600 transition whitespace-nowrap"
                aria-label="Copy URL to clipboard"
              >
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
