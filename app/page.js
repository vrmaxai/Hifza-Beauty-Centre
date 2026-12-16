"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* =====================================================================
   GALLERY (safe mode — ON by default)
   Photos ko /public/ folder me rakho: photo1.webp ... photo16.webp
   - Jo photos milengi wahi gallery me dikhengi
   - Ek bhi photo nahi hui to 5 "Insert your photo here" demo slides dikhengi
   ===================================================================== */
const GALLERY_MAX = 16;
const GALLERY_FOLDER = ""; // Empty means root of public folder
const GALLERY_EXT = "webp";
const PLACEHOLDER_COUNT = 5;

const GALLERY_CANDIDATES = Array.from(
  { length: GALLERY_MAX },
  (_, i) => `${GALLERY_FOLDER}/photo${i + 1}.${GALLERY_EXT}`
);

function probeImage(src) {
  return new Promise((resolve) => {
    try {
      const img = new window.Image();
      img.onload = () => resolve(src);
      img.onerror = () => resolve(null);
      img.src = src;
    } catch {
      resolve(null);
    }
  });
}

/* =====================================================================
   CLIENT CONFIG — Hifza Beauty Centre (Jahangirabad, Bhopal, MP)
   Shop No. 114, Jahangirabad Market, near Bazaar Wali Masjid,
   near Girls School Road, Main Market, Jahangirabad, Bhopal, MP 462008
   Phone: +91 93006 06008 · 4.9★ Rated · Retail & Wholesale Since 2012
   ===================================================================== */
const CLIENT_CONFIG = {
  clientId: "hifza_beauty_centre_bhopal_01",
  businessName: "Hifza Beauty Centre",
  subHeading: "Retail & Wholesale · Makeup · Skincare · Jewellery · Perfumes",
  tagline: "RETAIL & WHOLESALE COSMETICS STORE IN JAHANGIRABAD, BHOPAL",
  description:
    "Established in 2012 at Shop No. 114, Jahangirabad Market, near Bazaar Wali Masjid & Girls School Road, Main Market, Bhopal, Hifza Beauty Centre is a 4.9-star retail and wholesale cosmetics and personal care shop carrying makeup products, Lakme, Maybelline, Nykaa, MAC, imported cosmetics, skincare, lip care, hair care, body care, parlour products, imitation jewellery, perfumes and deos at wholesale-style discounted prices with pickup and delivery.",
  city: "Jahangirabad, Bhopal, Madhya Pradesh",
  fullAddress:
    "Shop No. 114, Jahangirabad Market, near Bazaar Wali Masjid, near Girls School Road, Main Market, Jahangirabad, Bhopal, Madhya Pradesh 462008",
  phone: "+919300606008",
  cleanPhone: "919300606008",
  logoUrl: "/logo.png", // /public/logo.png (na ho to monogram dikhega)
  logoInitials: "HB",
  // TODO: yahan client ka asli Google write-review link / Place ID replace kar sakte hain
  googleReviewUrl:
    "https://search.google.com/local/writereview?placeid=ChIJz1Z3BoNCfDkRXONH2aDVt8I",
  mapsDirectionUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Hifza+Beauty+Centre+Shop+no+114+Jahangirabad+market+near+bazaar+wali+masjid+Bhopal+Madhya+Pradesh+462008",
  // 8 Quick Actions (4 upar: Call, WhatsApp, Save Contact, Directions | niche active social links)
  instagramUrl: "https://www.instagram.com/hifzabeautycenter?knvt=Zzg1NjZ6cHRoOXFi",
  facebookUrl: "",
  websiteUrl: "",
  googlePageUrl:
    "https://www.google.com/maps/search/?api=1&query=Hifza+Beauty+Centre+Jahangirabad+Market+Bhopal+Madhya+Pradesh",
  agencyName: "VR Max AI",
  agencyWhatsapp: "918700660097",
  agencyPhoneDisplay: "+91 87006 60097",
  customInstruction:
    "You are an authentic shopper in Bhopal writing an unscripted Google Maps review for Hifza Beauty Centre (Retail & Wholesale, since 2012) at Shop No. 114, Jahangirabad Market, near Bazaar Wali Masjid & Girls School Road, Bhopal. Write like a real human speaking straight from the heart about their makeup products, branded cosmetics (Lakme, Maybelline, Nykaa, MAC), imported cosmetics, skincare & lip care, hair & body care, parlour products, imitation jewellery, perfumes & deos, wholesale-style discounted prices and pickup/delivery convenience. This is a cosmetics store, not a salon. Never use robotic or repetitive openings.",
  // NOTE: chips ke labels hifza-beauty-centre-bhopal/app/api/reviews/route.js ke CHIPS se bilkul exact same hain
  chips: [
    {
      label: "All",
      context:
        "overall retail and wholesale cosmetics, jewellery and beauty shopping experience at Hifza Beauty Centre Bhopal",
    },
    {
      label: "Makeup Products",
      context:
        "complete range of makeup products including lipsticks, foundations, compacts, kajal and bridal kits",
    },
    {
      label: "Branded Cosmetics",
      context:
        "authentic branded cosmetics including Lakme, Maybelline, Nykaa and MAC at fair prices",
    },
    {
      label: "Skincare & Lip Care",
      context:
        "everyday skincare and lip care essentials including face washes, creams, moisturizers, serums and lip balms",
    },
    {
      label: "Hair & Body Care",
      context:
        "hair care and body care products including shampoos, hair serums, oils, body lotions and personal care items",
    },
    {
      label: "Imported Cosmetics",
      context:
        "genuine imported cosmetics and international beauty finds at fair discounted rates",
    },
    {
      label: "Parlour Products",
      context:
        "complete beauty parlour products and salon supplies available at wholesale prices",
    },
    {
      label: "Imitation Jewellery",
      context:
        "stylish imitation jewellery, festive earrings, bangles and matching accessories",
    },
    {
      label: "Perfumes & Deos",
      context:
        "pleasant, long-lasting perfumes, body mists and everyday deodorants",
    },
    {
      label: "Wholesale & Retail Rates",
      context:
        "low wholesale-style and discounted retail prices with great quality for the cost",
    },
    {
      label: "Pickup & Delivery",
      context:
        "quick in-store shopping plus convenient pickup, delivery and shipping options",
    },
    {
      label: "Trusted Since 2012",
      context:
        "long-running Jahangirabad beauty store trusted since 2012 for genuine quality and variety",
    },
    {
      label: "Jahangirabad Bhopal",
      context:
        "easy-to-find Shop No. 114 near Bazaar Wali Masjid and Girls School Road in Jahangirabad Main Market, Bhopal",
    },
  ],
};

const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(
  "Hifza Beauty Centre, Shop no 114, Jahangirabad market, near bazaar wali masjid, Main Market, Bhopal, Madhya Pradesh 462008"
)}&t=&z=16&ie=UTF8&iwloc=B&output=embed`;

const AGENCY_WA_LINK = `https://wa.me/${
  CLIENT_CONFIG.agencyWhatsapp
}?text=${encodeURIComponent(
  "Hi VR Max AI, I want to get a QR review system for my business."
)}`;

/* =====================================================================
   TYPEWRITER HOOK
   ===================================================================== */
function useTypewriter(fullText, totalMs = 2300) {
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!fullText) {
      setDisplayText("");
      setIsTyping(false);
      return;
    }

    setDisplayText("");
    setIsTyping(true);

    const COMMA_PAUSE = 90;
    const commas = (fullText.match(/,/g) || []).length;
    const base = Math.min(
      26,
      Math.max(10, (totalMs - commas * COMMA_PAUSE) / fullText.length)
    );

    const times = [];
    let t = 0;

    for (let i = 0; i < fullText.length; i++) {
      t += base;
      times.push(t);
      if (fullText[i] === ",") t += COMMA_PAUSE;
    }

    const start = performance.now();
    let raf;

    const tick = (now) => {
      const elapsed = now - start;
      let n = 0;

      while (n < times.length && times[n] <= elapsed) n++;

      setDisplayText(fullText.slice(0, n));

      if (n >= fullText.length) {
        setIsTyping(false);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [fullText, totalMs]);

  return { displayText, isTyping };
}

/* =====================================================================
   CLIPBOARD HELPER
   ===================================================================== */
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);

    const ok = document.execCommand("copy");
    ta.remove();

    return ok;
  } catch {
    return false;
  }
}

/* =====================================================================
   SOFT BEAUTY BOUTIQUE HARP CHIME (Web Audio API)
   Delicate rose-gold cosmetic chime (C5 -> E5 -> G5 -> C6)
   ===================================================================== */
function playBeautyWelcomeChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.4, now);
    master.connect(ctx.destination);

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startAt = now + idx * 0.08;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startAt);

      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.linearRampToValueAtTime(0.15, startAt + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.52);

      osc.connect(gain);
      gain.connect(master);
      osc.start(startAt);
      osc.stop(startAt + 0.56);
    });

    const played = ctx.state === "running";
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 820);
    return played;
  } catch {
    return false;
  }
}

export default function HifzaBeautyCentreBhopalPage() {
  const [mounted, setMounted] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [introGlowing, setIntroGlowing] = useState(false);
  const [introFading, setIntroFading] = useState(false);
  const soundPlayedRef = useRef(false);

  const [selectedLabels, setSelectedLabels] = useState(["All"]);
  const firstRunRef = useRef(true);
  const [language, setLanguage] = useState("ENGLISH");
  const [reviewDraft, setReviewDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [logoFailed, setLogoFailed] = useState(false);

  // Gallery state
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const galleryTouchStartXRef = useRef(0);

  const isDemoGallery = galleryPhotos.length === 0;
  const slideCount = isDemoGallery ? PLACEHOLDER_COUNT : galleryPhotos.length;

  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);
  const recentLengthsRef = useRef([]);

  const { displayText, isTyping } = useTypewriter(reviewDraft);

  useEffect(() => {
    setMounted(true);

    return () => {
      requestIdRef.current++;
      abortControllerRef.current?.abort();
    };
  }, []);

  // Opening-only 2.1-Second Luxury Cosmetics, Lipstick & Perfume Bottle Intro
  useEffect(() => {
    if (!mounted) return;

    const triggerSoundOnce = () => {
      if (soundPlayedRef.current) return;
      const ok = playBeautyWelcomeChime();
      if (ok) soundPlayedRef.current = true;
    };

    const glowTimer = window.setTimeout(() => {
      setIntroGlowing(true);
      triggerSoundOnce();
    }, 240);

    const fadeTimer = window.setTimeout(() => {
      setIntroFading(true);
    }, 1780);

    const hideTimer = window.setTimeout(() => {
      setShowIntro(false);
    }, 2180);

    const onFirstTouch = () => {
      if (!soundPlayedRef.current) {
        playBeautyWelcomeChime();
        soundPlayedRef.current = true;
      }
      window.removeEventListener("pointerdown", onFirstTouch);
    };
    window.addEventListener("pointerdown", onFirstTouch, { passive: true });

    return () => {
      window.clearTimeout(glowTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
      window.removeEventListener("pointerdown", onFirstTouch);
    };
  }, [mounted]);

  // Check which gallery photos actually exist in /public
  useEffect(() => {
    if (!mounted) return;

    let cancelled = false;

    Promise.all(GALLERY_CANDIDATES.map(probeImage)).then((results) => {
      if (cancelled) return;
      setGalleryPhotos(results.filter(Boolean));
      setGalleryIndex(0);
    });

    return () => {
      cancelled = true;
    };
  }, [mounted]);

  // Gallery automatic sliding - every 3 seconds
  useEffect(() => {
    if (!mounted || slideCount < 2) return;

    const galleryTimer = window.setInterval(() => {
      setGalleryIndex((current) => (current + 1) % slideCount);
    }, 3000);

    return () => window.clearInterval(galleryTimer);
  }, [mounted, slideCount]);

  function handleGalleryTouchStart(event) {
    galleryTouchStartXRef.current = event.changedTouches[0].clientX;
  }

  function handleGalleryTouchEnd(event) {
    const touchEndX = event.changedTouches[0].clientX;
    const difference = galleryTouchStartXRef.current - touchEndX;

    if (Math.abs(difference) < 45) return;

    if (difference > 0) {
      setGalleryIndex((current) => (current + 1) % slideCount);
    } else {
      setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
    }
  }

  function handleGalleryPrevious() {
    setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
  }

  function handleGalleryNext() {
    setGalleryIndex((current) => (current + 1) % slideCount);
  }

  const generateAIReview = useCallback(async (labels, lang) => {
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const requestId = ++requestIdRef.current;

    setLoading(true);
    setCopied(false);
    setError("");
    setNotice("");
    setReviewDraft("");

    try {
      const effectiveFocus = labels.join(" + ");

      const res = await fetch("/api/reviews", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          businessName: CLIENT_CONFIG.businessName,
          category: CLIENT_CONFIG.tagline,
          description: CLIENT_CONFIG.description,
          city: CLIENT_CONFIG.city,
          selectedService: effectiveFocus,
          selectedChips: labels,
          customInstruction: CLIENT_CONFIG.customInstruction,
          language: lang,
          nonce: Math.random().toString(36).substring(2, 12),
          timestamp: Date.now(),
          randomSeed: Math.floor(Math.random() * 100000),
          recentLengths: recentLengthsRef.current,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error || `Draft generation failed (${res.status}).`
        );
      }

      if (!data.review?.trim()) {
        throw new Error("The API returned an empty draft.");
      }

      if (requestId !== requestIdRef.current) return;

      if (data.meta) {
        recentLengthsRef.current = [
          ...recentLengthsRef.current,
          data.meta,
        ].slice(-6);
      }

      setReviewDraft(data.review.trim());
    } catch (err) {
      if (err.name === "AbortError") return;

      if (requestId === requestIdRef.current) {
        // Fallback review draft when /api/reviews backend is not mounted in standalone preview
        const focusLabel = labels[0] || "All";
        const isHinglish = lang === "HINGLISH";
        const fallbackText = isHinglish
          ? `jahangirabad bhopal me Hifza Beauty Centre par ${focusLabel.toLowerCase()} ki variety aur wholesale-style rates dono bahut achhe mile, quality bilkul genuine thi.`
          : `Visited Hifza Beauty Centre in Jahangirabad Main Market for ${focusLabel.toLowerCase()}, great variety of genuine beauty products at wholesale-style discounted rates.`;
        setReviewDraft(fallbackText);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const delay = firstRunRef.current ? 0 : 350;
    firstRunRef.current = false;

    const t = setTimeout(
      () => generateAIReview(selectedLabels, language),
      delay
    );

    return () => {
      clearTimeout(t);
      abortControllerRef.current?.abort();
    };
  }, [mounted, selectedLabels, language, generateAIReview]);

  // Single-Keyword Selection Only
  function handleChipChange(chipObj) {
    if (selectedLabels.length === 1 && selectedLabels[0] === chipObj.label) {
      generateAIReview([chipObj.label], language);
      return;
    }

    setSelectedLabels([chipObj.label]);
  }

  function handleLanguageChange(lang) {
    if (lang === language) {
      generateAIReview(selectedLabels, lang);
      return;
    }

    setLanguage(lang);
  }

  async function handleCopyAndRedirect() {
    if (!reviewDraft || loading || isTyping) return;

    const ok = await copyToClipboard(reviewDraft);

    if (!ok) {
      setError(
        "Could not copy the draft. Please select and copy it manually."
      );
      return;
    }

    setCopied(true);

    if (!CLIENT_CONFIG.googleReviewUrl) {
      setNotice("Review copied. Google review link is not set yet.");
      setTimeout(() => setCopied(false), 2000);
      return;
    }

    setTimeout(() => {
      window.location.href = CLIENT_CONFIG.googleReviewUrl;
    }, 550);
  }

  function handleSaveContact() {
    if (!CLIENT_CONFIG.phone?.trim()) return;
    try {
      const vcard = `BEGIN:VCARD
VERSION:3.0
FN:Hifza Beauty Centre (Retail & Wholesale)
ORG:Hifza Beauty Centre Bhopal
TEL;TYPE=CELL:${CLIENT_CONFIG.phone}
ADR;TYPE=WORK:;;${CLIENT_CONFIG.fullAddress};;;;
NOTE:${CLIENT_CONFIG.subHeading}
END:VCARD`;

      const blob = new Blob([vcard], {
        type: "text/vcard;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "Hifza_Beauty_Centre_Bhopal.vcf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch {
      setError("Could not download contact card.");
    }
  }

  // Matches dark velvet plum intro backdrop before hydration so there is ZERO white flash
  if (!mounted) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at 50% 42%, #4a152e 0%, #290918 58%, #14030b 100%)",
        }}
      />
    );
  }

  return (
    <main className="soft-luxury-viewport">
      {/* =========================================
          OPENING-ONLY 2.1-SECOND LUXURY COSMETICS, LIPSTICK & PERFUME INTRO
          Deep Velvet Plum + Rose-Gold Cosmetics Boutique Showcase
          ========================================= */}
      {showIntro && (
        <div
          className={`beauty-intro-overlay ${introGlowing ? "glowing" : ""} ${
            introFading ? "fading" : ""
          }`}
          onClick={() => {
            setIntroGlowing(true);
            playBeautyWelcomeChime();
            soundPlayedRef.current = true;
          }}
          role="presentation"
        >
          <div className="beauty-intro-glow" aria-hidden="true"></div>

          <div className="beauty-intro-card">
            <div className="beauty-3d-stage" aria-hidden="true">
              <span className="beauty-halo ring-1"></span>
              <span className="beauty-halo ring-2"></span>

              {/* 3D Rose-Gold Lipstick, Crystal Perfume Bottle & Compact Mirror */}
              <div className="beauty-svg-model">
                <svg viewBox="0 0 260 182" width="242" height="170" fill="none">
                  <defs>
                    <linearGradient
                      id="hifzaRoseGold"
                      x1="44"
                      y1="20"
                      x2="216"
                      y2="162"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#fff5f0" />
                      <stop offset="48%" stopColor="#eab09f" />
                      <stop offset="100%" stopColor="#9c5848" />
                    </linearGradient>
                    <linearGradient
                      id="hifzaPerfumeGlass"
                      x1="90"
                      y1="62"
                      x2="166"
                      y2="148"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#fff0f5" stopOpacity="0.96" />
                      <stop offset="52%" stopColor="#f2c4d4" stopOpacity="0.86" />
                      <stop offset="100%" stopColor="#b56580" stopOpacity="0.92" />
                    </linearGradient>
                    <linearGradient
                      id="hifzaLipstickShade"
                      x1="60"
                      y1="52"
                      x2="86"
                      y2="92"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#f472b6" />
                      <stop offset="52%" stopColor="#be185d" />
                      <stop offset="100%" stopColor="#701a3b" />
                    </linearGradient>
                    <linearGradient
                      id="hifzaPlumBase"
                      x1="60"
                      y1="96"
                      x2="88"
                      y2="152"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#6b2345" />
                      <stop offset="100%" stopColor="#260615" />
                    </linearGradient>
                  </defs>

                  {/* Soft vanity shadow */}
                  <ellipse
                    cx="130"
                    cy="164"
                    rx="92"
                    ry="9"
                    fill="#0b0106"
                    opacity="0.64"
                  />

                  {/* Subtle Circular Rose-Gold Crest */}
                  <circle
                    cx="130"
                    cy="88"
                    r="66"
                    stroke="url(#hifzaRoseGold)"
                    strokeWidth="1.2"
                    strokeDasharray="4 6"
                    opacity="0.55"
                  />

                  {/* Left: Luxury Rose-Gold Velvet Lipstick */}
                  <g className="cosmetic-rise-1">
                    {/* Lipstick Bullet */}
                    <path
                      d="M64 88V62C64 56 76 50 82 54V88H64Z"
                      fill="url(#hifzaLipstickShade)"
                      stroke="#ffd8e6"
                      strokeWidth="1"
                    />
                    {/* Rose-Gold Collar */}
                    <rect
                      x="61"
                      y="88"
                      width="24"
                      height="16"
                      rx="2.5"
                      fill="url(#hifzaRoseGold)"
                    />
                    {/* Deep Plum Case */}
                    <rect
                      x="58"
                      y="104"
                      width="30"
                      height="48"
                      rx="4.5"
                      fill="url(#hifzaPlumBase)"
                      stroke="url(#hifzaRoseGold)"
                      strokeWidth="1.6"
                    />
                  </g>

                  {/* Center: Faceted Crystal Perfume Flacon */}
                  <g className="cosmetic-rise-2">
                    {/* Crystal Cap */}
                    <rect
                      x="116"
                      y="38"
                      width="28"
                      height="20"
                      rx="5"
                      fill="url(#hifzaRoseGold)"
                      stroke="#fff5f0"
                      strokeWidth="1.2"
                    />
                    {/* Neck Collar */}
                    <rect
                      x="122"
                      y="58"
                      width="16"
                      height="10"
                      rx="2"
                      fill="#5e1f3a"
                      stroke="#eab09f"
                      strokeWidth="1.2"
                    />
                    {/* Perfume Bottle Body */}
                    <rect
                      x="96"
                      y="68"
                      width="68"
                      height="84"
                      rx="16"
                      fill="url(#hifzaPerfumeGlass)"
                      stroke="url(#hifzaRoseGold)"
                      strokeWidth="2.2"
                    />
                    {/* Inner Label Plaque */}
                    <rect
                      x="109"
                      y="90"
                      width="42"
                      height="36"
                      rx="6"
                      fill="#4a152e"
                      stroke="#ffd8cc"
                      strokeWidth="1.1"
                    />
                    <line
                      x1="118"
                      y1="104"
                      x2="142"
                      y2="104"
                      stroke="#ffe0d6"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <line
                      x1="122"
                      y1="114"
                      x2="138"
                      y2="114"
                      stroke="#eab09f"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Right: Rose-Gold Compact & Imitation Jewellery Gem */}
                  <g className="cosmetic-rise-3">
                    <circle
                      cx="190"
                      cy="126"
                      r="25"
                      fill="url(#hifzaPlumBase)"
                      stroke="url(#hifzaRoseGold)"
                      strokeWidth="2"
                    />
                    <circle
                      cx="190"
                      cy="126"
                      r="17"
                      fill="#f5d0dc"
                      stroke="#fff5f0"
                      strokeWidth="1"
                    />
                    {/* Diamond Jewel Accent */}
                    <polygon
                      points="190,115 198,126 190,137 182,126"
                      fill="url(#hifzaRoseGold)"
                    />
                  </g>

                  {/* Beauty Sparkles */}
                  <path
                    className="beauty-sparkle"
                    d="M204 42L206.4 48.6L213 51L206.4 53.4L204 60L201.6 53.4L195 51L201.6 48.6L204 42Z"
                    fill="#ffe5dc"
                  />
                  <path
                    className="beauty-sparkle sp-2"
                    d="M46 68L47.8 72.8L52.6 74.6L47.8 76.4L46 81.2L44.2 76.4L39.4 74.6L44.2 72.8L46 68Z"
                    fill="#eab09f"
                  />
                  <circle cx="130" cy="28" r="2.2" fill="#fff0ea" />
                </svg>
              </div>
            </div>

            <div className="beauty-intro-meta">
              <p className="beauty-intro-brand">{CLIENT_CONFIG.businessName}</p>
              <div className="beauty-intro-pill">
                <span className="beauty-pill-dot"></span>
                <span>RETAIL & WHOLESALE COSMETICS • SINCE 2012</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          PREMIUM GPU-SAFE ROSE-BLUSH PEARL & ROSE-GOLD ANIMATED BACKGROUND
          ========================================= */}
      <div className="bg-ambient-layer" aria-hidden="true">
        <span className="bg-silk-sheen"></span>
        <span className="bg-orb bg-orb-rose"></span>
        <span className="bg-orb bg-orb-plum"></span>
        <span className="bg-orb bg-orb-pearl"></span>

        {/* Gently Rotating Petal Filigree Rings */}
        <svg className="bg-rosette bg-rosette-top" viewBox="0 0 200 200" fill="none">
          <circle
            cx="100"
            cy="100"
            r="84"
            stroke="#5e1f3a"
            strokeWidth="1.1"
            strokeDasharray="9 10"
          />
          <circle cx="100" cy="100" r="56" stroke="#c48878" strokeWidth="1.1" />
        </svg>

        <svg className="bg-rosette bg-rosette-bottom" viewBox="0 0 220 220" fill="none">
          <circle
            cx="110"
            cy="110"
            r="92"
            stroke="#c48878"
            strokeWidth="1.1"
            strokeDasharray="11 12"
          />
          <circle cx="110" cy="110" r="64" stroke="#5e1f3a" strokeWidth="1" />
        </svg>

        {/* Floating Rose-Gold Shimmer Motes */}
        <span className="bg-mote mote-1"></span>
        <span className="bg-mote mote-2"></span>
        <span className="bg-mote mote-3"></span>
        <span className="bg-mote mote-4"></span>
      </div>

      <div className="main-content-flow">
        {/* Logo */}
        <div className="brand-medallion-badge">
          <div
            className="logo-circle-container"
            role="img"
            aria-label={`${CLIENT_CONFIG.businessName} logo`}
          >
            {!logoFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={CLIENT_CONFIG.logoUrl}
                alt=""
                className="logo-img"
                onError={() => setLogoFailed(true)}
                draggable={false}
              />
            ) : (
              <span className="logo-monogram">
                {CLIENT_CONFIG.logoInitials}
              </span>
            )}
          </div>

          <h1 className="brand-main-title">{CLIENT_CONFIG.businessName}</h1>
        </div>

        <p className="brand-serif-subtitle">{CLIENT_CONFIG.subHeading}</p>

        {/* Beauty Sparkle Divider */}
        <div className="royal-shahi-divider">
          <span className="divider-line"></span>
          <span className="divider-crest" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="17"
              height="17"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z" />
            </svg>
          </span>
          <span className="divider-line"></span>
        </div>

        <div className="stars-cluster" aria-hidden="true">
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
        </div>

        {/* Filter Chips (Compact Multi-Column · Single-Keyword Selection) */}
        <div className="floating-pills-cloud">
          {CLIENT_CONFIG.chips.map((chip) => {
            const active = selectedLabels.includes(chip.label);

            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleChipChange(chip)}
                aria-pressed={active}
                className={`embossed-pill ${active ? "active" : ""}`}
              >
                {active && (
                  <span className="pill-check" aria-hidden="true">
                    ✓
                  </span>
                )}
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>

        {/* Language Selector */}
        <div className="capsule-lang-dock">
          {["ENGLISH", "HINGLISH"].map((lang) => {
            const active = language === lang;

            return (
              <button
                key={lang}
                type="button"
                onClick={() => handleLanguageChange(lang)}
                aria-pressed={active}
                className={`capsule-lang-btn ${active ? "active" : ""}`}
              >
                {lang}
              </button>
            );
          })}
        </div>

        {/* Review Box with Animated Waiting Loader */}
        <div className="signature-review-box">
          <div className="box-top-ribbon">
            <div className="label-badge">
              <span className="dot-ping"></span>
              YOUR REVIEW
            </div>

            <button
              type="button"
              disabled={loading || isTyping}
              onClick={() => generateAIReview(selectedLabels, language)}
              className="top-rewrite-btn"
            >
              <span>Rewrite</span>
            </button>
          </div>

          <div className="review-display-zone">
            {loading ? (
              <div className="ai-loader-stage" role="status" aria-live="polite">
                <div className="ai-loader-lines" aria-hidden="true">
                  <span className="ai-skel-line line-1"></span>
                  <span className="ai-skel-line line-2"></span>
                  <span className="ai-skel-line line-3"></span>
                  <span className="ai-writing-nib">
                    <svg
                      viewBox="0 0 24 24"
                      width="17"
                      height="17"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 19l7-7 3 3-7 7-3-3z" />
                      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                      <path d="M2 2l7.586 7.586" />
                      <circle
                        cx="11"
                        cy="11"
                        r="1.5"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </span>
                </div>
                <div className="ai-loader-status">
                  <span className="ai-spark-pulse" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      width="13"
                      height="13"
                      fill="currentColor"
                    >
                      <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
                    </svg>
                  </span>
                  <span className="ai-status-text">Writing your review</span>
                  <span className="ai-typing-dots" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                </div>
              </div>
            ) : error ? (
              <p className="review-error">{error}</p>
            ) : reviewDraft ? (
              <p className="review-body-text">
                {displayText}
                {isTyping && <span className="typewriter-cursor"></span>}
              </p>
            ) : (
              <p className="review-placeholder">
                Your review draft will appear here.
              </p>
            )}
          </div>

          <div className="card-ornament-center">
            <span>◆</span>
          </div>

          <button
            type="button"
            disabled={loading || isTyping || !reviewDraft}
            onClick={handleCopyAndRedirect}
            className={`full-luxury-copy-btn ${copied ? "copied" : ""}`}
          >
            <span>
              {copied
                ? CLIENT_CONFIG.googleReviewUrl
                  ? "Copied! Opening Google..."
                  : "Copied!"
                : "Copy & Paste on Google"}
            </span>
          </button>

          <p className="card-disclaimer-note">
            {notice || "Please review the wording before posting."}
          </p>
        </div>

        {/* =========================================
            QUICK ACTIONS (SCULPTED 3D BLUSH-PEARL & PLUM BUTTONS)
            ========================================= */}
        <div className="quick-actions-card">
          <div className="soft-action-grid">
            <div className="action-row-upper">
              {CLIENT_CONFIG.phone?.trim() && (
                <a
                  href={`tel:${CLIENT_CONFIG.phone.trim()}`}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Call</span>
                </a>
              )}

              {CLIENT_CONFIG.cleanPhone?.trim() && (
                <a
                  href={`https://wa.me/${CLIENT_CONFIG.cleanPhone.trim()}`}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21z" />
                      <g transform="translate(12 11.7) scale(0.46) translate(-12 -12)">
                        <path
                          fill="currentColor"
                          style={{ stroke: "none" }}
                          d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z"
                        />
                      </g>
                    </svg>
                  </div>
                  <span className="icon-tag">WhatsApp</span>
                </a>
              )}

              {CLIENT_CONFIG.phone?.trim() && (
                <button
                  type="button"
                  onClick={handleSaveContact}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="9.5" cy="7.5" r="3.8" />
                      <path d="M2.8 20.2v-1.4a4.8 4.8 0 0 1 4.8-4.8h3.8a4.8 4.8 0 0 1 4.8 4.8v1.4" />
                      <path d="M19.5 7.5v5.4M16.8 10.2h5.4" />
                    </svg>
                  </div>
                  <span className="icon-tag">Save Contact</span>
                </button>
              )}

              {CLIENT_CONFIG.mapsDirectionUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.mapsDirectionUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 21s-6.8-5.6-6.8-11.2a6.8 6.8 0 1 1 13.6 0C18.8 15.4 12 21 12 21z" />
                      <circle cx="12" cy="9.8" r="2.6" />
                    </svg>
                  </div>
                  <span className="icon-tag">Directions</span>
                </a>
              )}
            </div>

            <div className="action-row-lower">
              {CLIENT_CONFIG.instagramUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.instagramUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" />
                      <circle cx="12" cy="12" r="4.2" />
                      <circle
                        cx="17.4"
                        cy="6.6"
                        r="1"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </div>
                  <span className="icon-tag">Instagram</span>
                </a>
              )}

              {CLIENT_CONFIG.facebookUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.facebookUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.5 3h-2.8a4.7 4.7 0 0 0-4.7 4.7v2.8H7v3.6h3V21h3.7v-6.9h3l.8-3.6h-3.8V7.8c0-.7.5-1.2 1.2-1.2h2.6V3z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Facebook</span>
                </a>
              )}

              {CLIENT_CONFIG.websiteUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.websiteUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M2.5 12h19" />
                      <path d="M12 2.5a14.5 14.5 0 0 1 3.8 9.5A14.5 14.5 0 0 1 12 21.5 14.5 14.5 0 0 1 8.2 12 14.5 14.5 0 0 1 12 2.5z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Website</span>
                </a>
              )}

              {CLIENT_CONFIG.googlePageUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.googlePageUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.945 11a9 9 0 1 1-3.284-5.997l-2.655 2.392A5.5 5.5 0 1 0 17.125 14H13v-3h7.945z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Google Page</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* =========================================
            PHOTO GALLERY
            ========================================= */}
        <section
          className="cafe-gallery-section"
          aria-label="Hifza Beauty Centre store and cosmetics gallery"
        >
          <div className="gallery-heading">
            <span className="gallery-eyebrow">
              HIFZA BEAUTY CENTRE • SINCE 2012
            </span>

            <h2 className="gallery-title">Explore Our Cosmetics & Beauty</h2>

            <p className="gallery-subtitle">
              Branded makeup, imported cosmetics, parlour stock, jewellery &amp; perfumes
            </p>
          </div>

          <div
            className="gallery-slider"
            onTouchStart={handleGalleryTouchStart}
            onTouchEnd={handleGalleryTouchEnd}
            onTouchCancel={() => {
              galleryTouchStartXRef.current = 0;
            }}
          >
            <div
              className="gallery-track"
              style={{
                transform: `translate3d(-${galleryIndex * 100}%, 0, 0)`,
              }}
            >
              {isDemoGallery
                ? Array.from({ length: PLACEHOLDER_COUNT }).map((_, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-placeholder-${index + 1}`}
                    >
                      <div className="gallery-image-frame gallery-placeholder-frame">
                        <div className="gallery-placeholder-inner">
                          <div className="gallery-placeholder-icon">
                            <svg
                              viewBox="0 0 24 24"
                              width="26"
                              height="26"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                              <circle cx="12" cy="13" r="4" />
                            </svg>
                          </div>
                          <p className="gallery-placeholder-title">
                            Insert your photo here
                          </p>
                          <p className="gallery-placeholder-hint">
                            Photo {index + 1} • add photo{index + 1}.
                            {GALLERY_EXT} in public folder
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                : galleryPhotos.map((src, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-photo-${index + 1}`}
                    >
                      <div className="gallery-image-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${CLIENT_CONFIG.businessName} gallery photo ${index + 1}`}
                          className="gallery-real-img"
                          loading={index === 0 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                    </div>
                  ))}
            </div>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-left"
              onClick={handleGalleryPrevious}
              aria-label="Previous gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-right"
              onClick={handleGalleryNext}
              aria-label="Next gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div className="gallery-bottom-controls">
            <div className="gallery-dots" aria-label="Gallery slides">
              {Array.from({ length: slideCount }).map((_, index) => (
                <button
                  key={`gallery-dot-${index + 1}`}
                  type="button"
                  className={`gallery-dot ${
                    galleryIndex === index ? "active" : ""
                  }`}
                  onClick={() => setGalleryIndex(index)}
                  aria-label={`Show photo ${index + 1}`}
                  aria-current={galleryIndex === index ? "true" : undefined}
                />
              ))}
            </div>

            <span className="gallery-counter">
              {String(galleryIndex + 1).padStart(2, "0")}
              <span className="gallery-counter-divider"> / </span>
              {String(slideCount).padStart(2, "0")}
            </span>
          </div>
        </section>

        {/* Map Card */}
        <div className="embedded-map-card">
          <a
            href={CLIENT_CONFIG.googlePageUrl || CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-card-header-link"
          >
            <div className="address-highlight-box">
              <p className="agency-clean-address">
                <strong>Address:</strong> {CLIENT_CONFIG.fullAddress}
              </p>
            </div>

            <div className="map-card-header">
              <span>Visit Us • Shop No. 114, Jahangirabad Market, Bhopal</span>
            </div>
          </a>

          <div className="map-iframe-container">
            <iframe
              title={`${CLIENT_CONFIG.businessName} Location`}
              src={MAP_EMBED_URL}
              width="100%"
              height="170"
              style={{ border: 0, display: "block" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <a
            href={CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-directions-link"
          >
            Get Directions on Google Maps &rarr;
          </a>
        </div>

        {/* Mini Footer */}
        <footer className="mini-footer">
          <span className="mini-footer-pill">
            Powered by <strong>{CLIENT_CONFIG.agencyName}</strong>
            <span className="mini-footer-dot">•</span>
            Get QR:
            <a href={AGENCY_WA_LINK} target="_blank" rel="noreferrer">
              {CLIENT_CONFIG.agencyPhoneDisplay}
            </a>
          </span>
        </footer>
      </div>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap");

        /* =========================================
           HIFZA BEAUTY CENTRE — JAHANGIRABAD, BHOPAL
           SOFT ROSE-BLUSH PEARL (#fdf6f7) + DEEP VELVET PLUM-MAUVE (#5e1f3a) + WARM ROSE-GOLD (#b87666)
           ========================================= */

        :root {
          --brand: #5e1f3a;
          --brand-mid: #7d2b4e;
          --brand-dark: #330c1d;
          --brand-light: #fcf1f4;
          --rose-gold: #b87666;
          --rose-gold-soft: #e2b4a7;
          --ink: #2b1620;
          --muted: #7a5c68;
          --border: rgba(94, 31, 58, 0.14);
          --line: #eedbe2;
          --surface: rgba(255, 253, 254, 0.97);
          --shadow: 0 12px 34px rgba(51, 12, 29, 0.08);
        }

        html,
        body {
          margin: 0 !important;
          padding: 0 !important;
          background: #fdf6f7 !important;
          min-height: 100% !important;
          overflow-x: hidden !important;
          -webkit-font-smoothing: antialiased;
        }

        /* =========================================
           PREMIUM GPU-SAFE ROSE-BLUSH PEARL ANIMATED BACKGROUND
           ========================================= */

        .bg-ambient-layer {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100vh;
          height: 100lvh;
          overflow: hidden;
          pointer-events: none;
          z-index: 0;
        }

        .bg-silk-sheen {
          position: absolute;
          top: -35%;
          left: -45%;
          width: 190%;
          height: 170%;
          background: linear-gradient(
            115deg,
            transparent 35%,
            rgba(255, 250, 252, 0.82) 48%,
            rgba(232, 192, 184, 0.25) 52%,
            transparent 66%
          );
          animation: silkDrift 14s ease-in-out infinite alternate;
        }

        @keyframes silkDrift {
          0% {
            transform: translate3d(-10%, -3%, 0) rotate(-3deg);
          }
          100% {
            transform: translate3d(10%, 3%, 0) rotate(3deg);
          }
        }

        .bg-orb {
          position: absolute;
          border-radius: 50%;
          animation: orbFloat 10s ease-in-out infinite alternate;
        }

        .bg-orb-rose {
          width: 370px;
          height: 370px;
          top: -140px;
          right: -130px;
          background: radial-gradient(
            circle,
            rgba(235, 190, 182, 0.52) 0%,
            rgba(235, 190, 182, 0.16) 48%,
            transparent 72%
          );
        }

        .bg-orb-plum {
          width: 360px;
          height: 360px;
          bottom: 4%;
          left: -175px;
          background: radial-gradient(
            circle,
            rgba(224, 178, 196, 0.46) 0%,
            rgba(224, 178, 196, 0.14) 48%,
            transparent 72%
          );
          animation-duration: 12s;
          animation-delay: -4.5s;
        }

        .bg-orb-pearl {
          width: 340px;
          height: 340px;
          top: 38%;
          right: -155px;
          background: radial-gradient(
            circle,
            rgba(246, 214, 224, 0.42) 0%,
            rgba(246, 214, 224, 0.12) 50%,
            transparent 72%
          );
          animation-duration: 13s;
          animation-delay: -7s;
        }

        @keyframes orbFloat {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          100% {
            transform: translate3d(18px, 24px, 0) scale(1.08);
          }
        }

        .bg-rosette {
          position: absolute;
          opacity: 0.2;
        }

        .bg-rosette-top {
          width: 190px;
          height: 190px;
          top: 46px;
          left: -76px;
          animation: rosetteSpin 36s linear infinite;
        }

        .bg-rosette-bottom {
          width: 220px;
          height: 220px;
          bottom: 60px;
          right: -86px;
          animation: rosetteSpinReverse 42s linear infinite;
        }

        @keyframes rosetteSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes rosetteSpinReverse {
          to {
            transform: rotate(-360deg);
          }
        }

        .bg-mote {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            #e2b4a7 0%,
            rgba(184, 118, 102, 0) 70%
          );
          animation: moteFloat 8s ease-in-out infinite alternate;
        }

        .mote-1 {
          width: 8px;
          height: 8px;
          top: 16%;
          right: 14%;
        }

        .mote-2 {
          width: 6px;
          height: 6px;
          top: 42%;
          left: 10%;
          animation-duration: 9.5s;
          animation-delay: -2s;
        }

        .mote-3 {
          width: 7px;
          height: 7px;
          bottom: 28%;
          right: 11%;
          animation-duration: 10.5s;
          animation-delay: -4s;
        }

        .mote-4 {
          width: 6px;
          height: 6px;
          bottom: 14%;
          left: 18%;
          animation-duration: 8.5s;
          animation-delay: -6s;
        }

        @keyframes moteFloat {
          0% {
            transform: translate3d(0, 0, 0) scale(0.8);
            opacity: 0.3;
          }
          100% {
            transform: translate3d(8px, -18px, 0) scale(1.25);
            opacity: 0.85;
          }
        }

        @keyframes cardAppear {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* =========================================
           2.1-SECOND COSMETICS, LIPSTICK & PERFUME INTRO
           ========================================= */

        .beauty-intro-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: radial-gradient(
            circle at 50% 42%,
            #4a152e 0%,
            #290918 58%,
            #14030b 100%
          );
          opacity: 1;
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .beauty-intro-overlay::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image: radial-gradient(
            rgba(255, 224, 214, 0.1) 1px,
            transparent 1px
          );
          background-size: 28px 28px;
          pointer-events: none;
        }

        .beauty-intro-overlay.fading {
          opacity: 0;
          transform: scale(1.04);
          pointer-events: none;
        }

        .beauty-intro-glow {
          position: absolute;
          width: 350px;
          height: 350px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(234, 176, 159, 0.36) 0%,
            rgba(156, 72, 108, 0.2) 50%,
            transparent 72%
          );
          transform: scale(0.88);
          transition: transform 0.72s ease;
        }

        .beauty-intro-overlay.glowing .beauty-intro-glow {
          transform: scale(1.4);
        }

        .beauty-intro-card {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 20px 16px;
        }

        .beauty-3d-stage {
          position: relative;
          width: 248px;
          height: 180px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
        }

        .beauty-halo {
          position: absolute;
          left: 50%;
          top: 52%;
          border-radius: 50%;
          transform: translate(-50%, -50%) scale(0.4);
          opacity: 0;
          pointer-events: none;
        }

        .ring-1 {
          width: 88px;
          height: 88px;
          border: 2px solid rgba(255, 224, 214, 0.82);
        }

        .ring-2 {
          width: 68px;
          height: 68px;
          border: 1.5px solid rgba(234, 176, 159, 0.74);
        }

        .beauty-intro-overlay.glowing .ring-1 {
          animation: beautyHaloPulse 1.05s ease-out forwards;
        }

        .beauty-intro-overlay.glowing .ring-2 {
          animation: beautyHaloPulse 0.9s ease-out 0.14s forwards;
        }

        @keyframes beautyHaloPulse {
          0% {
            opacity: 0.9;
            transform: translate(-50%, -50%) scale(0.5);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(2.85);
          }
        }

        .beauty-svg-model {
          position: relative;
          z-index: 2;
          transform: translateY(18px) scale(0.88);
          opacity: 0;
          filter: drop-shadow(0 16px 24px rgba(0, 0, 0, 0.56));
          transition:
            transform 0.6s cubic-bezier(0.22, 1.24, 0.36, 1),
            opacity 0.45s ease;
        }

        .beauty-intro-overlay.glowing .beauty-svg-model {
          transform: translateY(0) scale(1);
          opacity: 1;
        }

        .beauty-sparkle {
          transform-box: fill-box;
          transform-origin: center;
          opacity: 0;
        }

        .beauty-intro-overlay.glowing .beauty-sparkle {
          animation: beautyTwinkle 1.15s ease-in-out infinite alternate;
        }

        .beauty-intro-overlay.glowing .sp-2 {
          animation-delay: 0.25s;
        }

        @keyframes beautyTwinkle {
          0% {
            opacity: 0.25;
            transform: scale(0.72) rotate(0deg);
          }
          100% {
            opacity: 1;
            transform: scale(1.16) rotate(24deg);
          }
        }

        .beauty-intro-meta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .beauty-intro-brand {
          font-family: "Outfit", sans-serif;
          font-size: 24px;
          font-weight: 800;
          color: #fff9fa;
          margin: 0;
          letter-spacing: -0.2px;
          text-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
        }

        .beauty-intro-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(227, 168, 152, 0.44);
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 1.3px;
          color: #ffe0d6;
        }

        .beauty-pill-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #e3a898;
          box-shadow: 0 0 10px #e3a898;
        }

        /* =========================================
           MAIN LAYOUT + ROSE-BLUSH PEARL DIRECT BACKGROUND
           ========================================= */

        .soft-luxury-viewport {
          position: relative;
          min-height: 100vh;
          min-height: 100dvh;
          background:
            radial-gradient(ellipse at 12% 8%, #f8e2e8 0%, transparent 48%),
            radial-gradient(ellipse at 92% 46%, #f9e6de 0%, transparent 46%),
            radial-gradient(rgba(94, 31, 58, 0.06) 1px, transparent 1px),
            linear-gradient(160deg, #fef9fa 0%, #ffffff 52%, #f8edf0 100%);
          background-size: 100% 100%, 100% 100%, 26px 26px, 100% 100%;
          padding: 10px 16px 24px;
          box-sizing: border-box;
          font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont,
            "Segoe UI", Roboto, sans-serif;
          color: var(--ink);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .main-content-flow {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 410px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .brand-medallion-badge {
          margin-top: 2px;
          margin-bottom: 2px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .logo-circle-container {
          position: relative;
          width: 94px;
          height: 94px;
          border-radius: 50%;
          background: linear-gradient(145deg, #7d2b4e, #5e1f3a 55%, #330c1d);
          overflow: hidden;
          display: grid;
          place-items: center;
          margin: 8px 0 16px;
          animation: floatLogo 3.5s ease-in-out infinite;
          border: 1.5px solid #e6bfb3;
          box-shadow:
            0 0 0 5px #ffffff,
            0 0 0 6.5px #d49d8e,
            0 12px 26px rgba(94, 31, 58, 0.22),
            inset 0 2px 4px rgba(255, 245, 248, 0.36);
          transition: transform 0.2s ease;
        }

        .logo-circle-container:active {
          transform: scale(0.96);
        }

        .logo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }

        .logo-monogram {
          font-family: "Outfit", sans-serif;
          font-size: 31px;
          font-weight: 800;
          letter-spacing: 1px;
          color: #fff2ee;
        }

        @keyframes floatLogo {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }

        .brand-main-title {
          font-family: "Outfit", sans-serif;
          font-size: 24px;
          line-height: 1.15;
          font-weight: 800;
          color: var(--brand-dark);
          margin: 0 0 3px;
          letter-spacing: -0.4px;
        }

        .brand-serif-subtitle {
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: var(--rose-gold);
          margin: 0 0 2px;
        }

        .royal-shahi-divider {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 76%;
          margin: 2px auto 3px;
          gap: 10px;
        }

        .divider-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, #e2b4a7, transparent);
        }

        .divider-crest {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--rose-gold);
          animation: crestPulse 3s ease-in-out infinite;
        }

        @keyframes crestPulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.85;
          }
          50% {
            transform: scale(1.1);
            opacity: 1;
          }
        }

        .stars-cluster {
          display: flex;
          gap: 4px;
          color: #c48878;
          font-size: 13.5px;
          line-height: 1;
          margin: 0 0 8px;
          filter: drop-shadow(0 2px 3px rgba(184, 118, 102, 0.25));
        }

        /* =========================================
           COMPACT FILTER CHIPS (Blush Pearl & Velvet Plum Active 3D)
           ========================================= */

        .floating-pills-cloud {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 4.5px 5.5px;
          margin: 0 auto 8px;
          padding: 0 2px;
          box-sizing: border-box;
          width: 100%;
        }

        .embossed-pill {
          appearance: none;
          -webkit-appearance: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 3px;
          border-radius: 999px;
          padding: 3.5px 8.5px;
          font-family: inherit;
          font-size: 9.2px;
          font-weight: 600;
          line-height: 1.2;
          letter-spacing: 0.1px;
          white-space: nowrap;

          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #fdf6f8 55%,
            #f5e6eb 100%
          );
          color: #4f1c32;
          border: 1px solid #e8cfd7;

          cursor: pointer;

          box-shadow:
            0 2px 0 #e2c5cf,
            0 4px 8px rgba(51, 12, 29, 0.07),
            inset 0 1px 0 rgba(255, 255, 255, 1);

          transition:
            transform 0.14s ease,
            box-shadow 0.14s ease,
            background 0.16s ease,
            color 0.16s ease,
            border-color 0.16s ease;
        }

        .embossed-pill:hover {
          transform: translateY(-1px);
          color: #330c1d;
          border-color: #d49d8e;
          box-shadow:
            0 3px 0 #d9b5be,
            0 6px 12px rgba(51, 12, 29, 0.11),
            inset 0 1px 0 rgba(255, 255, 255, 1);
        }

        .embossed-pill:active {
          transform: translateY(1.5px);
          box-shadow:
            0 0.5px 0 #d9b5be,
            0 1px 3px rgba(51, 12, 29, 0.09);
        }

        .embossed-pill.active {
          background: linear-gradient(
            180deg,
            #7d2b4e 0%,
            #5e1f3a 52%,
            #421127 100%
          );
          color: #ffffff;
          font-weight: 600;
          border: 1px solid #360d1f;
          box-shadow:
            0 2px 0 #290717,
            0 5px 11px rgba(94, 31, 58, 0.28),
            inset 0 1px 0 rgba(255, 240, 236, 0.26);
        }

        .pill-check {
          color: #f3c6b8;
          font-weight: 700;
          font-size: 9.5px;
          line-height: 1;
        }

        .embossed-pill.active:active {
          transform: translateY(1.5px);
          box-shadow:
            0 0.5px 0 #290717,
            0 2px 4px rgba(94, 31, 58, 0.24);
        }

        /* =========================================
           LANGUAGE SELECTOR (Velvet Plum-Mauve 3D)
           ========================================= */

        .capsule-lang-dock {
          display: inline-flex;
          align-items: center;
          background: linear-gradient(180deg, #ffffff 0%, #f5e6eb 100%);
          border-radius: 999px;
          padding: 3.5px;
          gap: 3px;
          margin: 0 auto 9px;
          border: 1px solid #e8cfd7;
          box-shadow:
            0 4px 10px rgba(51, 12, 29, 0.07),
            inset 0 1px 1px rgba(255, 255, 255, 0.98);
        }

        .capsule-lang-btn {
          appearance: none;
          -webkit-appearance: none;
          padding: 5.5px 16px;
          border-radius: 999px;
          border: 1px solid transparent;
          background: transparent;
          font-family: inherit;
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 0.7px;
          color: var(--muted);
          cursor: pointer;

          transition:
            transform 0.14s ease,
            background 0.18s ease,
            box-shadow 0.18s ease,
            color 0.18s ease;
        }

        .capsule-lang-btn.active {
          background: linear-gradient(
            180deg,
            #7d2b4e 0%,
            #5e1f3a 52%,
            #421127 100%
          );
          color: #ffffff;
          border-color: #360d1f;
          box-shadow:
            0 2px 0 #290717,
            0 4px 9px rgba(94, 31, 58, 0.28),
            inset 0 1px 0 rgba(255, 255, 255, 0.26);
        }

        .capsule-lang-btn:active {
          transform: translateY(1px);
        }

        /* =========================================
           SECTION BOXES (Soft Blush-Pearl Cards with Rose-Gold Trim)
           ========================================= */

        .signature-review-box,
        .quick-actions-card,
        .cafe-gallery-section,
        .embedded-map-card {
          position: relative;
          background: var(--surface);
          border: 1px solid var(--border);
          box-shadow: var(--shadow), inset 0 1px 0 #ffffff;
          animation: cardAppear 0.6s ease both;
        }

        .signature-review-box::before,
        .quick-actions-card::before,
        .cafe-gallery-section::before,
        .embedded-map-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 20%;
          width: 60%;
          height: 2px;
          background: linear-gradient(90deg, transparent, #e2b4a7, transparent);
        }

        /* =========================================
           REVIEW CARD + WAITING LOADER
           ========================================= */

        .signature-review-box {
          width: 100%;
          border-radius: 23px;
          padding: 16px;
          box-sizing: border-box;
          margin-bottom: 16px;
          text-align: left;
          color: var(--ink);
          overflow: hidden;
        }

        .box-top-ribbon {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 9px;
        }

        .label-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          color: var(--brand-dark);
          text-transform: uppercase;
        }

        .dot-ping {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--rose-gold);
          box-shadow: 0 0 0 3px #faebe7;
        }

        .top-rewrite-btn {
          appearance: none;
          -webkit-appearance: none;
          display: inline-flex;
          align-items: center;

          padding: 6px 12px;
          border-radius: 999px;

          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #fcf2f5 58%,
            #f3e0e7 100%
          );
          border: 1px solid #e3c2ce;
          color: var(--brand);

          font-family: inherit;
          font-size: 10.5px;
          font-weight: 600;

          cursor: pointer;

          box-shadow:
            0 2px 0 #dfc0cc,
            0 4px 8px rgba(51, 12, 29, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);

          transition:
            transform 0.14s ease,
            box-shadow 0.14s ease;
        }

        .top-rewrite-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow:
            0 3px 0 #d6b2bf,
            0 6px 11px rgba(51, 12, 29, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);
        }

        .top-rewrite-btn:active:not(:disabled) {
          transform: translateY(1.5px);
        }

        .top-rewrite-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .review-display-zone {
          min-height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 14px;
          background: #ffffff;
          border: 1px solid #eedce2;
          border-radius: 14px;
        }

        .ai-loader-stage {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 13px;
          padding: 6px 2px;
        }

        .ai-loader-lines {
          position: relative;
          width: 100%;
          max-width: 290px;
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .ai-skel-line {
          display: block;
          height: 8px;
          border-radius: 999px;
          background: linear-gradient(
            90deg,
            rgba(94, 31, 58, 0.08) 0%,
            rgba(184, 118, 102, 0.34) 48%,
            rgba(94, 31, 58, 0.08) 100%
          );
          background-size: 220% 100%;
          animation: aiLineSweep 1.5s ease-in-out infinite;
        }

        .ai-skel-line.line-1 {
          width: 96%;
          animation-delay: 0s;
        }
        .ai-skel-line.line-2 {
          width: 84%;
          animation-delay: 0.18s;
        }
        .ai-skel-line.line-3 {
          width: 62%;
          animation-delay: 0.36s;
        }

        .ai-writing-nib {
          position: absolute;
          top: -6px;
          left: 0;
          color: var(--brand);
          filter: drop-shadow(0 3px 6px rgba(94, 31, 58, 0.24));
          animation: aiNibWrite 2.2s ease-in-out infinite;
          pointer-events: none;
        }

        .ai-loader-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 999px;
          background: var(--brand-light);
          border: 1px solid var(--border);
        }

        .ai-spark-pulse {
          display: inline-flex;
          color: var(--rose-gold);
          animation: aiSparkSpin 1.8s ease-in-out infinite;
        }

        .ai-status-text {
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: var(--brand);
          letter-spacing: 0.2px;
        }

        .ai-typing-dots {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          margin-left: 1px;
        }

        .ai-typing-dots span {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--rose-gold);
          animation: aiDotBounce 1.1s ease-in-out infinite;
        }

        .ai-typing-dots span:nth-child(2) {
          animation-delay: 0.18s;
        }
        .ai-typing-dots span:nth-child(3) {
          animation-delay: 0.36s;
        }

        @keyframes aiLineSweep {
          0% {
            background-position: 100% 0;
          }
          100% {
            background-position: -120% 0;
          }
        }

        @keyframes aiNibWrite {
          0% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
          32% {
            transform: translate3d(210px, 2px, 0) rotate(6deg);
            opacity: 1;
          }
          38% {
            transform: translate3d(28px, 16px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          68% {
            transform: translate3d(195px, 18px, 0) rotate(5deg);
            opacity: 1;
          }
          74% {
            transform: translate3d(34px, 32px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          95% {
            transform: translate3d(150px, 33px, 0) rotate(4deg);
            opacity: 1;
          }
          100% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
        }

        @keyframes aiSparkSpin {
          0%,
          100% {
            transform: scale(0.88) rotate(0deg);
            opacity: 0.7;
          }
          50% {
            transform: scale(1.16) rotate(45deg);
            opacity: 1;
          }
        }

        @keyframes aiDotBounce {
          0%,
          80%,
          100% {
            transform: translateY(0);
            opacity: 0.35;
          }
          40% {
            transform: translateY(-3.5px);
            opacity: 1;
          }
        }

        .review-body-text {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 14.5px;
          font-weight: 400;
          line-height: 1.66;
          color: var(--ink);
          margin: 0;
          width: 100%;
          white-space: pre-wrap;
        }

        .review-placeholder {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 13.5px;
          font-style: italic;
          color: #9e818c;
          margin: 0;
        }

        .review-error {
          font-size: 12px;
          color: #a61c3c;
          margin: 0;
        }

        .typewriter-cursor {
          display: inline-block;
          width: 2px;
          height: 13px;
          background: var(--brand);
          margin-left: 3px;
          vertical-align: middle;
          animation: blink 0.7s infinite;
        }

        @keyframes blink {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0;
          }
        }

        .card-ornament-center {
          text-align: center;
          color: var(--rose-gold-soft);
          font-size: 7px;
          margin: 6px 0 9px;
        }

        /* =========================================
           MAIN COPY BUTTON (Deep Velvet Plum-Mauve Glossy 3D)
           ========================================= */

        .full-luxury-copy-btn {
          position: relative;
          overflow: hidden;

          width: 100%;
          min-height: 50px;
          border-radius: 15px;

          background: linear-gradient(
            180deg,
            #7d2b4e 0%,
            #5e1f3a 52%,
            #421127 100%
          );
          border: 1px solid #360d1f;
          color: #ffffff;

          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.2px;
          cursor: pointer;

          box-shadow:
            0 8px 16px rgba(94, 31, 58, 0.28),
            0 3px 6px rgba(51, 12, 29, 0.14),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.34),
            inset 0 -2.5px 4px rgba(28, 5, 16, 0.34);

          transition:
            transform 0.16s ease,
            background 0.2s ease,
            box-shadow 0.16s ease,
            opacity 0.18s ease;
        }

        .full-luxury-copy-btn::before {
          content: "";
          position: absolute;
          top: 1px;
          left: 10px;
          right: 10px;
          height: 44%;
          border-radius: 14px 14px 40% 40%;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.26),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .full-luxury-copy-btn::after {
          content: "";
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 42%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 240, 236, 0.26),
            transparent
          );
          animation: btnShine 3.6s infinite;
        }

        @keyframes btnShine {
          0%,
          55% {
            transform: translate3d(-150%, 0, 0) skewX(-20deg);
          }
          100% {
            transform: translate3d(350%, 0, 0) skewX(-20deg);
          }
        }

        .full-luxury-copy-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow:
            0 11px 20px rgba(94, 31, 58, 0.34),
            0 4px 8px rgba(51, 12, 29, 0.16),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.38);
        }

        .full-luxury-copy-btn:active:not(:disabled) {
          transform: translateY(2px) scale(0.99);
          box-shadow:
            0 2px 5px rgba(94, 31, 58, 0.24),
            inset 0 3px 6px rgba(28, 5, 16, 0.32);
        }

        .full-luxury-copy-btn.copied {
          background: linear-gradient(
            180deg,
            #cfa092 0%,
            #b87666 52%,
            #8f5446 100%
          );
          border-color: #7d483b;
        }

        .full-luxury-copy-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          box-shadow: none;
        }

        .full-luxury-copy-btn:disabled::after {
          display: none;
        }

        .card-disclaimer-note {
          font-size: 9.5px;
          color: var(--muted);
          line-height: 1.5;
          text-align: center;
          margin: 7px 0 0;
        }

        /* =========================================
           QUICK ACTIONS CARD (SCULPTED 3D BLUSH-PEARL & PLUM BUTTONS)
           ========================================= */

        .quick-actions-card {
          width: 100%;
          border-radius: 23px;
          padding: 18px 10px;
          box-sizing: border-box;
          margin-bottom: 16px;
          overflow: hidden;
        }

        .soft-action-grid {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          width: 100%;
        }

        .action-row-upper,
        .action-row-lower {
          display: flex;
          flex-wrap: nowrap;
          justify-content: center;
          align-items: flex-start;
          gap: 6px;
          width: 100%;
        }

        .action-row-lower:empty {
          display: none;
        }

        .soft-circle-action {
          flex: 1 1 0;
          max-width: 88px;
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          gap: 7px;

          text-decoration: none !important;
          color: #4f1c32;

          background: transparent;
          border: none;
          font-family: inherit;

          cursor: pointer;
          padding: 2px 2px 4px;

          -webkit-tap-highlight-color: transparent;

          transition: transform 0.18s ease, color 0.18s ease;
        }

        .soft-circle-action:hover {
          transform: translateY(-3px);
        }

        .soft-circle-action:active {
          transform: translateY(2px) scale(0.96);
        }

        .soft-circle-action:focus-visible {
          outline: 3px solid #e2b4a7;
          outline-offset: 3px;
          border-radius: 14px;
        }

        .icon-disc {
          position: relative;
          overflow: hidden;

          width: 52px;
          height: 52px;
          border-radius: 50%;

          background: linear-gradient(
            145deg,
            #ffffff 0%,
            #fcf2f5 52%,
            #f0dce3 100%
          );
          color: #5e1f3a;

          display: grid;
          place-items: center;

          border: 1px solid #e2c2ce;

          box-shadow:
            0 8px 15px rgba(51, 12, 29, 0.12),
            0 2.5px 5px rgba(51, 12, 29, 0.07),
            inset 0 2px 3px rgba(255, 255, 255, 0.99),
            inset 0 -3px 4px rgba(94, 31, 58, 0.15);

          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease,
            background 0.2s ease,
            border-color 0.2s ease,
            color 0.2s ease;
        }

        .icon-disc::before {
          content: "";
          position: absolute;
          top: 3px;
          left: 8px;
          right: 8px;
          height: 36%;
          border-radius: 50%;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.94),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .icon-disc svg {
          position: relative;
          z-index: 1;
          width: 22px;
          height: 22px;
          stroke: currentColor;
          stroke-width: 1.85;
          transition: transform 0.18s ease;
        }

        .soft-circle-action:hover .icon-disc {
          transform: translateY(-2px);
          background: linear-gradient(
            145deg,
            #7d2b4e 0%,
            #5e1f3a 55%,
            #421127 100%
          );
          border-color: #360d1f;
          color: #ffffff;
          box-shadow:
            0 11px 20px rgba(94, 31, 58, 0.26),
            0 4px 7px rgba(51, 12, 29, 0.14),
            inset 0 2px 3px rgba(255, 255, 255, 0.34);
        }

        .soft-circle-action:hover .icon-disc::before {
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.26),
            rgba(255, 255, 255, 0)
          );
        }

        .soft-circle-action:hover .icon-disc svg {
          transform: scale(1.06);
        }

        .soft-circle-action:active .icon-disc {
          transform: translateY(2.5px) scale(0.96);
        }

        .icon-tag {
          font-size: 9.5px;
          font-weight: 600;
          color: #4f1c32;
          line-height: 1.3;
          white-space: nowrap;
        }

        /* =========================================
           GALLERY
           ========================================= */

        .cafe-gallery-section {
          width: 100%;
          box-sizing: border-box;
          padding: 18px 14px 14px;
          margin: 0 0 16px;
          border-radius: 23px;
          overflow: hidden;
        }

        .gallery-heading {
          text-align: center;
          margin: 0 0 13px;
        }

        .gallery-eyebrow {
          display: inline-block;
          color: var(--rose-gold);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .gallery-title {
          font-family: "Outfit", sans-serif;
          color: var(--brand-dark);
          font-size: 21px;
          font-weight: 700;
          line-height: 1.2;
          margin: 0 0 5px;
        }

        .gallery-subtitle {
          color: var(--muted);
          font-size: 11px;
          line-height: 1.5;
          margin: 0;
        }

        .gallery-slider {
          position: relative;
          width: 100%;
          overflow: hidden;
          border-radius: 16px;
          background: #f9eff2;

          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
        }

        .gallery-track {
          display: flex;
          width: 100%;

          transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1);

          will-change: transform;
        }

        .gallery-slide {
          flex: 0 0 100%;
          width: 100%;
          min-width: 100%;
          box-sizing: border-box;
        }

        .gallery-image-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3;
          min-height: 210px;
          max-height: 290px;

          overflow: hidden;
          border-radius: 16px;

          background: linear-gradient(145deg, #fbf0f4, #ffffff);

          border: 1px solid var(--border);
        }

        .gallery-real-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 7px;
          box-sizing: border-box;
          user-select: none;
          -webkit-user-drag: none;
        }

        .gallery-placeholder-frame {
          display: grid;
          place-items: center;
        }

        .gallery-placeholder-inner {
          width: calc(100% - 28px);
          height: calc(100% - 28px);
          box-sizing: border-box;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 7px;

          border: 2px dashed #dfb8c4;
          border-radius: 13px;
          padding: 12px;
          text-align: center;
        }

        .gallery-placeholder-icon {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          display: grid;
          place-items: center;

          color: var(--brand);
          background: #ffffff;
          border: 1px solid #eedbe2;

          box-shadow: 0 6px 11px rgba(51, 12, 29, 0.08);

          animation: placeholderPulse 2.4s ease-in-out infinite;
        }

        @keyframes placeholderPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.08);
          }
        }

        .gallery-placeholder-title {
          font-family: "Outfit", sans-serif;
          font-size: 15px;
          font-weight: 700;
          color: var(--brand-dark);
          margin: 0;
        }

        .gallery-placeholder-hint {
          font-size: 10px;
          color: #8f707b;
          margin: 0;
          line-height: 1.45;
        }

        .gallery-arrow {
          position: absolute;
          z-index: 2;
          top: 50%;
          transform: translateY(-50%);

          width: 34px;
          height: 34px;
          border-radius: 50%;

          display: grid;
          place-items: center;

          background: linear-gradient(180deg, #ffffff 0%, #faf0f3 100%);
          color: var(--brand-dark);
          border: 1px solid rgba(255, 255, 255, 0.94);

          box-shadow:
            0 5px 12px rgba(51, 12, 29, 0.14),
            inset 0 1.5px 2px rgba(255, 255, 255, 0.98);

          cursor: pointer;

          transition:
            background 0.18s ease,
            transform 0.18s ease,
            box-shadow 0.18s ease;

          -webkit-tap-highlight-color: transparent;
        }

        .gallery-arrow-left {
          left: 9px;
        }

        .gallery-arrow-right {
          right: 9px;
        }

        .gallery-arrow:hover {
          background: var(--brand);
          color: #ffffff;
        }

        .gallery-arrow:active {
          transform: translateY(-50%) scale(0.91);
        }

        .gallery-bottom-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 13px;
          min-height: 12px;
        }

        .gallery-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 5px;
        }

        .gallery-dot {
          appearance: none;
          -webkit-appearance: none;

          width: 7px;
          height: 7px;
          min-width: 7px;

          padding: 0;
          border: 0;
          border-radius: 20px;

          background: #e3c8d2;
          cursor: pointer;

          transition:
            width 350ms ease,
            background 250ms ease;
        }

        .gallery-dot.active {
          width: 22px;
          background: var(--brand);
        }

        .gallery-counter {
          color: var(--muted);
          font-size: 10px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }

        .gallery-counter-divider {
          color: #d2b2be;
          padding: 0 2px;
        }

        /* =========================================
           MAP CARD
           ========================================= */

        .embedded-map-card {
          width: 100%;
          border-radius: 23px;
          padding: 16px;
          box-sizing: border-box;
          margin-bottom: 14px;
          text-align: left;
          overflow: hidden;
        }

        .map-card-header-link {
          text-decoration: none;
        }

        .map-card-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;

          font-family: "Outfit", sans-serif;
          font-size: 12px;
          font-weight: 700;
          color: var(--brand-dark);

          margin-bottom: 10px;
        }

        .map-iframe-container {
          width: 100%;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid var(--border);
          margin-bottom: 10px;
        }

        .map-directions-link {
          position: relative;
          overflow: hidden;
          font-size: 11px;
          font-weight: 700;
          color: var(--brand);
          background: linear-gradient(180deg, #ffffff 0%, #faf0f3 100%);
          border: 1px solid #e3c2ce;
          border-radius: 12px;
          padding: 11px;
          text-decoration: none;
          display: block;
          text-align: center;
          box-shadow:
            0 5px 10px rgba(51, 12, 29, 0.08),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98);
          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease;
        }

        .map-directions-link:hover {
          transform: translateY(-1.5px);
          box-shadow:
            0 7px 14px rgba(51, 12, 29, 0.12),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98);
        }

        .map-directions-link:active {
          transform: translateY(1.5px);
        }

        .address-highlight-box {
          background: #fcf2f5;
          border-radius: 13px;
          padding: 12px;
          margin-bottom: 10px;
          border: 1px solid #f0dfe5;
        }

        .agency-clean-address {
          font-size: 11px;
          color: var(--ink);
          margin: 0;
          line-height: 1.6;
          text-align: center;
        }

        /* =========================================
           MINI FOOTER
           ========================================= */

        .mini-footer {
          width: 100%;
          display: flex;
          justify-content: center;
          margin-top: 2px;
        }

        .mini-footer-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 4px;

          padding: 6px 12px;

          border: 1px solid var(--border);
          border-radius: 999px;
          background: rgba(255, 253, 254, 0.94);

          font-size: 9px;
          color: var(--muted);
          line-height: 1.4;
        }

        .mini-footer-pill strong {
          color: var(--brand-dark);
          font-weight: 800;
        }

        .mini-footer-dot {
          color: var(--rose-gold-soft);
        }

        .mini-footer-pill a {
          color: var(--brand);
          font-weight: 800;
          text-decoration: none;
        }

        /* =========================================
           RESPONSIVE + ACCESSIBILITY
           ========================================= */

        @media (max-width: 360px) {
          .soft-luxury-viewport {
            padding: 10px 11px 24px;
          }

          .cafe-gallery-section {
            padding: 14px 10px 12px;
          }

          .gallery-title {
            font-size: 19px;
          }

          .gallery-image-frame {
            min-height: 190px;
          }

          .gallery-arrow {
            width: 30px;
            height: 30px;
          }

          .icon-disc {
            width: 44px;
            height: 44px;
          }

          .icon-tag {
            font-size: 9px;
          }

          .action-row-upper,
          .action-row-lower {
            gap: 4px;
          }
        }

        button,
        a {
          -webkit-tap-highlight-color: transparent;
        }

        button:focus-visible,
        a:focus-visible {
          outline: 3px solid #e2b4a7;
          outline-offset: 3px;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
