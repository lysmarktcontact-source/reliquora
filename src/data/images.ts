import type { ProductImage } from "./types";

/**
 * Local brand / demo imagery helpers.
 * Generated Reliquora studio assets live under /public/brand and /public/demo.
 * Remote Unsplash helpers remain available for optional atmospheric shots.
 */
export function localImage(
  path: string,
  alt: string,
  size: { width: number; height: number } = { width: 1200, height: 1600 },
): ProductImage {
  return {
    src: path,
    alt,
    width: size.width,
    height: size.height,
    credit: { name: "Reliquora studio", url: "/", source: "Reliquora" },
  };
}

export function unsplash(
  photoId: string,
  alt: string,
  photographer: string,
  size: { width: number; height: number } = { width: 1600, height: 2000 },
): ProductImage {
  return {
    src: `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${size.width}&h=${size.height}&q=80`,
    alt,
    width: size.width,
    height: size.height,
    credit: {
      name: `@${photographer}`,
      url: `https://unsplash.com/@${photographer}?utm_source=reliquora&utm_medium=referral`,
      source: "Unsplash",
    },
  };
}

const portrait = { width: 1200, height: 1600 };
const landscape = { width: 1920, height: 1080 };

export const brandImages = {
  hero: localImage("/brand/hero.jpg", "Premium collectibles display with soft gold lighting in a charcoal boutique setting", landscape),
  display: localImage("/brand/display.jpg", "Glass collector shelves with soft spotlighting in a Reliquora boutique", landscape),
  statue: localImage("/demo/statue.jpg", "Premium resin statue silhouette on a charcoal pedestal", portrait),
  graded: localImage("/demo/graded-card.jpg", "Graded trading card sealed in a clear protective slab", portrait),
  sealed: localImage("/demo/sealed-box.jpg", "Sealed premium collector box with gold foil accents", portrait),
  diorama: localImage("/demo/diorama.jpg", "Limited-edition diorama base under museum lighting", portrait),
};
