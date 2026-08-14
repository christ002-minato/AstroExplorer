import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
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
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape")     onClose();
      if (e.key === "ArrowLeft")  onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose, onPrev, onNext]);

  const idx = items.findIndex((i) => i.id === item.id);

  return (
    <div className="lightbox-overlay" onClick={onClose}>
      <div
        className="relative w-full max-w-4xl glass-heavy rounded-2xl overflow-hidden scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image */}
        <div className="relative bg-[#030508]" style={{ maxHeight: "60vh" }}>
          <img
            src={item.full}
            alt={item.title}
            className="w-full object-contain"
            style={{ maxHeight: "60vh" }}
          />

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
              <h3 className="font-display font-bold text-lg text-[#e6f0fa] mb-1">{item.title}</h3>
              <span className="text-xs font-mono text-[#38bdf8] bg-[#38bdf8]/10 border border-[#38bdf8]/20 px-2 py-0.5 rounded">
                {item.objectType}
              </span>
            </div>
            <span className="text-xs font-mono text-[#354d74] text-right shrink-0">
              {idx + 1} / {items.length}
            </span>
          </div>
          <p className="text-sm text-[#84a8d8] leading-relaxed mt-3">{item.description}</p>
          <p className="text-[10px] font-mono text-[#354d74] mt-3">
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
      {/* Header */}
      <div className="px-6 pt-6 pb-4">
        <h1 className="font-display font-bold text-2xl text-[#e6f0fa] mb-1">Galerie astronomique</h1>
        <p className="text-sm text-[#5474a4]">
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
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-150 ${
                activeCategory === cat.id
                  ? "bg-[#38bdf8]/15 border-[#38bdf8]/40 text-[#38bdf8]"
                  : "glass border-transparent text-[#84a8d8] hover:text-[#c0d6f0] hover:border-[#354d74]"
              }`}
            >
              <span>{cat.emoji}</span>
              {cat.label}
              {activeCategory === cat.id && (
                <span className="text-[10px] font-mono text-[#38bdf8]/70 ml-1">
                  {filtered.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="px-4 pb-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-[#354d74]">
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
                  className="group relative w-full overflow-hidden rounded-xl glass border border-transparent hover:border-[#354d74] transition-all duration-300 block text-left"
                >
                  {/* Thumbnail */}
                  <div className="relative overflow-hidden bg-[#0a0f1e]" style={{ aspectRatio: "4/3" }}>
                    {!imagesLoaded.has(item.id) && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-6 h-6 border-2 border-[#243350] border-t-[#38bdf8] rounded-full animate-spin" />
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
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                      <span className="text-xs font-mono text-[#38bdf8] bg-[#38bdf8]/15 border border-[#38bdf8]/30 px-2 py-0.5 rounded">
                        {item.objectType}
                      </span>
                    </div>
                  </div>

                  {/* Caption */}
                  <div className="p-3">
                    <p className="text-sm font-semibold text-[#c0d6f0] group-hover:text-white transition-colors leading-tight">
                      {item.title}
                    </p>
                    <p className="text-[10px] font-mono text-[#354d74] mt-1 line-clamp-1">{item.source}</p>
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
