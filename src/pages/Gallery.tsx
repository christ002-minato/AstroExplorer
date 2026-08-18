import { useState, useEffect, useCallback, useRef } from "react";
import { X, ChevronLeft, ChevronRight, Image as ImageIcon, Plus, Minus, Maximize2, Move } from "lucide-react";
import galleryData from "@/data/gallery.json";
import type { GalleryItem, GalleryCategory } from "@/types/gallery";

const items = galleryData as GalleryItem[];

const CATEGORIES: { id: GalleryCategory | "all"; label: string; emoji: string }[] = [
  { id: "all",          label: "Tout",          emoji: "🌌" },
  { id: "galaxies",     label: "Galaxies",      emoji: "🌀" },
  { id: "nebulae",      label: "Nébuleuses",    emoji: "✨" },
  { id: "planets",      label: "Planètes",      emoji: "🪐" },
  { id: "stars",        label: "Étoiles",       emoji: "⭐" },
  { id: "deep-sky",     label: "Ciel profond",  emoji: "🔭" },
  { id: "solar-system", label: "Système solaire", emoji: "☀️" },
];
const MIN_ZOOM = 1;
const MAX_ZOOM = 8;

interface ImgView {
  scale: number;
  x: number;
  y: number;
}

const BASE_VIEW: ImgView = { scale: 1, x: 0, y: 0 };

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function Lightbox({
  item,
  items,
  onClose,
  onPrev,
  onNext,
}: {
  item: GalleryItem;
  items: GalleryItem[];
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const [view, setView] = useState<ImgView>(BASE_VIEW);
  const viewRef = useRef(view);
  viewRef.current = view;
  const flyRef = useRef<number>(0);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; view: ImgView } | null>(null);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape")     onClose();
      if (e.key === "ArrowLeft")  onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose, onPrev, onNext]);

  useEffect(() => () => cancelAnimationFrame(flyRef.current), []);

  // Fly-to animation on open (smooth zoom from 0.9 to 1).
  useEffect(() => {
    if (reducedMotion) {
      setView(BASE_VIEW);
      return;
    }
    const start = { scale: 0.92, x: 0, y: 0 };
    const t0 = performance.now();
    const duration = 500;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = ease(p);
      setView({
        scale: start.scale + (1 - start.scale) * e,
        x: start.x + (0 - start.x) * e,
        y: start.y + (0 - start.y) * e,
      });
      if (p < 1) flyRef.current = requestAnimationFrame(step);
    };
    flyRef.current = requestAnimationFrame(step);
  }, [reducedMotion, item.id]);

  function flyTo(target: ImgView, duration = 400) {
    cancelAnimationFrame(flyRef.current);
    if (reducedMotion) {
      setView(target);
      return;
    }
    const start = viewRef.current;
    const t0 = performance.now();
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = ease(p);
      setView({
        scale: start.scale + (target.scale - start.scale) * e,
        x: start.x + (target.x - start.x) * e,
        y: start.y + (target.y - start.y) * e,
      });
      if (p < 1) flyRef.current = requestAnimationFrame(step);
    };
    flyRef.current = requestAnimationFrame(step);
  }

  // Wheel zoom toward the cursor (mapbox flyToBounds style).
  function handleWheel(e: React.WheelEvent) {
    e.preventDefault();
    const el = imgWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const v = viewRef.current;
    const factor = Math.exp(-e.deltaY * 0.002);
    const newScale = clamp(v.scale * factor, MIN_ZOOM, MAX_ZOOM);
    // Keep the cursor-fixed image point anchored while scaling.
    const wx = (px - v.x) / v.scale;
    const wy = (py - v.y) / v.scale;
    const nx = px - wx * newScale;
    const ny = py - wy * newScale;
    setView({ scale: newScale, x: nx, y: ny });
  }

  function handlePointerDown(e: React.PointerEvent) {
    dragRef.current = { x: e.clientX, y: e.clientY, view: viewRef.current };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent) {
    const drag = dragRef.current;
    if (!drag) return;
    setView({
      scale: drag.view.scale,
      x: drag.view.x + (e.clientX - drag.x),
      y: drag.view.y + (e.clientY - drag.y),
    });
  }

  function handlePointerUp() {
    dragRef.current = null;
  }

  function zoomBy(factor: number) {
    const v = viewRef.current;
    const el = imgWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = rect.width / 2;
    const py = rect.height / 2;
    const newScale = clamp(v.scale * factor, MIN_ZOOM, MAX_ZOOM);
    const wx = (px - v.x) / v.scale;
    const wy = (py - v.y) / v.scale;
    flyTo({ scale: newScale, x: px - wx * newScale, y: py - wy * newScale });
  }

  function resetZoom() {
    flyTo(BASE_VIEW);
  }

  const idx = items.findIndex((i) => i.id === item.id);
  const isZoomed = view.scale > 1.001;

  return (
    <div className="lightbox-overlay" onClick={onClose}>
      <div
        className="relative w-full max-w-4xl glass-heavy rounded-2xl overflow-hidden scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image */}
        <div className="relative bg-[#030508]" style={{ maxHeight: "60vh" }}>
          <div
            ref={imgWrapRef}
            className="relative overflow-hidden"
            style={{ maxHeight: "60vh", touchAction: "none" }}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={() => (isZoomed ? resetZoom() : zoomBy(2))}
          >
            <img
              src={item.full}
              alt={item.title}
              draggable={false}
              className="w-full object-contain select-none"
              style={{
                maxHeight: "60vh",
                transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
                transformOrigin: "0 0",
                cursor: isZoomed ? "grab" : "zoom-in",
                transition: "transform 0.05s linear",
              }}
            />
          </div>

          {/* Zoom controls */}
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
            <button
              onClick={() => zoomBy(1.5)}
              aria-label="Zoomer"
              className="w-8 h-8 rounded-lg glass flex items-center justify-center text-white/70 hover:text-white hover:border-[#38bdf8]/50 transition-colors"
            >
              <Plus size={16} />
            </button>
            <button
              onClick={() => zoomBy(1 / 1.5)}
              aria-label="Dézoomer"
              className="w-8 h-8 rounded-lg glass flex items-center justify-center text-white/70 hover:text-white hover:border-[#38bdf8]/50 transition-colors"
            >
              <Minus size={16} />
            </button>
            <button
              onClick={resetZoom}
              aria-label="Réinitialiser le zoom"
              className="w-8 h-8 rounded-lg glass flex items-center justify-center text-white/70 hover:text-white hover:border-[#38bdf8]/50 transition-colors"
            >
              <Maximize2 size={14} />
            </button>
          </div>

          <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 text-[10px] font-mono text-[#6f8ab8] bg-[#0d1730]/80 px-2 py-1 rounded-full border border-[#148eFF]/25 pointer-events-none">
            <Move size={12} className="text-[#7dd3fc]" />
            Molette · Glisser · Double-clic
          </div>

          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full glass flex items-center justify-center text-white/70 hover:text-white transition-colors z-10"
          >
            <X size={16} />
          </button>

          {/* Nav arrows */}
          <button
            onClick={(e) => { e.stopPropagation(); onPrev(); }}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center text-white/70 hover:text-white transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onNext(); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center text-white/70 hover:text-white transition-colors"
          >
            <ChevronRight size={20} />
          </button>

          {/* Counter */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {items.map((_, i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 rounded-full transition-colors"
                style={{ background: i === idx ? "#38bdf8" : "rgba(255,255,255,0.25)" }}
              />
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-lg text-[#f4f8ff] mb-1">{item.title}</h3>
              <span className="text-xs font-mono text-[#7dd3fc] bg-[#38bdf8]/10 border border-[#38bdf8]/25 px-2 py-0.5 rounded-full">
                {item.objectType}
              </span>
            </div>
            <span className="text-xs font-mono text-[#6f8ab8] text-right shrink-0">
              {idx + 1} / {items.length}
            </span>
          </div>
          <p className="text-sm text-[#a3bcdc] leading-relaxed mt-3">{item.description}</p>
          <p className="text-[10px] font-mono text-[#6f8ab8] mt-3">
            Source : {item.source} · Images de démonstration, non scientifiques
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory | "all">("all");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [imagesLoaded, setImagesLoaded] = useState<Set<string>>(new Set());

  const filtered = activeCategory === "all"
    ? items
    : items.filter((i) => i.category === activeCategory);

  const openLightbox = (item: GalleryItem) => setLightboxItem(item);

  const closeLightbox = useCallback(() => setLightboxItem(null), []);

  const prevItem = useCallback(() => {
    if (!lightboxItem) return;
    const idx = filtered.findIndex((i) => i.id === lightboxItem.id);
    setLightboxItem(filtered[(idx - 1 + filtered.length) % filtered.length]);
  }, [lightboxItem, filtered]);

  const nextItem = useCallback(() => {
    if (!lightboxItem) return;
    const idx = filtered.findIndex((i) => i.id === lightboxItem.id);
    setLightboxItem(filtered[(idx + 1) % filtered.length]);
  }, [lightboxItem, filtered]);

  function markLoaded(id: string) {
    setImagesLoaded((prev) => new Set([...prev, id]));
  }

  return (
    <div className="min-h-full pb-20 lg:pb-0">
      <div className="ambiance ambiance-gallery" aria-hidden="true" />

      {/* Header */}
      <div className="px-6 pt-6 pb-4">
        <h1 className="font-display font-bold text-2xl mb-1 page-title">Galerie astronomique</h1>
        <p className="page-subtitle">
          Images illustratives issues d'Unsplash · Pas des photographies scientifiques originales
        </p>
      </div>

      {/* Category filter tabs */}
      <div className="px-4 pb-4">
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`nav-pill flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
                activeCategory === cat.id ? "nav-pill-active" : ""
              }`}
            >
              <span>{cat.emoji}</span>
              {cat.label}
              {activeCategory === cat.id && (
                <span className="text-[10px] font-mono text-[#7dd3fc]/70 ml-1">{filtered.length}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="px-4 pb-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-[#6f8ab8]">
            <ImageIcon size={32} />
            <p className="text-sm font-mono">Aucune image dans cette catégorie</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
            {filtered.map((item, i) => (
              <div
                key={item.id}
                className="break-inside-avoid fade-in-up"
                style={{ animationDelay: `${i * 0.05}s`, opacity: 0, animationFillMode: "forwards" }}
              >
                <button
                  onClick={() => openLightbox(item)}
                  className="group relative w-full overflow-hidden rounded-2xl glass border border-[#148eFF]/10 card-hover block text-left"
                >
                  {/* Thumbnail */}
                  <div className="relative overflow-hidden bg-[#0a1230]" style={{ aspectRatio: "4/3" }}>
                    {!imagesLoaded.has(item.id) && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-6 h-6 border-2 border-[#2b416f] border-t-[#38bdf8] rounded-full animate-spin" />
                      </div>
                    )}
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      onLoad={() => markLoaded(item.id)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      style={{ opacity: imagesLoaded.has(item.id) ? 1 : 0, transition: "opacity 0.3s, transform 0.5s" }}
                    />
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                      <span className="text-xs font-mono text-[#7dd3fc] bg-[#38bdf8]/15 border border-[#38bdf8]/30 px-2 py-0.5 rounded-full">
                        {item.objectType}
                      </span>
                    </div>
                  </div>

                  {/* Caption */}
                  <div className="p-3">
                    <p className="text-sm font-semibold text-[#cddcf0] group-hover:text-white transition-colors leading-tight">
                      {item.title}
                    </p>
                    <p className="text-[10px] font-mono text-[#6f8ab8] mt-1 line-clamp-1">{item.source}</p>
                  </div>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxItem && (
        <Lightbox
          item={lightboxItem}
          items={filtered}
          onClose={closeLightbox}
          onPrev={prevItem}
          onNext={nextItem}
        />
      )}
    </div>
  );
}
