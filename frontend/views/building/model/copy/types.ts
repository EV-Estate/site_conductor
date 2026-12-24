export type BuildingCopy = {
  address: string;
  type?: string;
  about: string[];
  images: Record<string, { alt: string; caption: string; credit: string }>;
};
