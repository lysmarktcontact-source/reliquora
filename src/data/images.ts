import type { ProductImage } from "./types";

/**
 * Remote image helper. All demo photography is licensed under the Unsplash License
 * (free for commercial use, attribution appreciated). Swap `src` for your own product
 * photography at any time — any https URL allowed in next.config.ts, or a /public path.
 */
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
      url: `https://unsplash.com/@${photographer}?utm_source=almavik&utm_medium=referral`,
      source: "Unsplash",
    },
  };
}

const landscape = { width: 2000, height: 1400 };
const tall = { width: 1600, height: 2000 };

export const brandImages = {
  hero: unsplash("1572853566597-b83cde546912", "Two white ceramic vases resting on draped natural linen", "wariontaipei", tall),
  livingRoom: unsplash("1609081144289-eacc3108cd03", "A bright, calm living room with a linen sofa, wooden chairs and a woven rug", "jakobowens1", landscape),
  coast: unsplash("1674900880131-30c499fc4e5c", "A woven basket on a weathered wooden deck overlooking the sea", "_1antonella", tall),
  studio: unsplash("1610206349499-c932c3b3aacb", "Shelves of handmade ceramic cups and bowls in a pottery studio", "kimdonkey", landscape),
  wheel: unsplash("1595351298020-038700609878", "Hands shaping clay on a spinning pottery wheel", "taylorheeryphoto", landscape),
};
