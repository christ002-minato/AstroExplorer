export type GalleryCategory = "galaxies" | "nebulae" | "planets" | "stars" | "deep-sky" | "solar-system";

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  description: string;
  source: string;
  objectType: string;
  thumbnail: string;
  full: string;
}
