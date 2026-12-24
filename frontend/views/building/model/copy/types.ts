export type Picture = { alt: string; caption: string; credit: string };

export type BuildingCopy = {
  address: string;
  type?: string;
  about: string[];
  image: (id: string) => Picture | undefined;
};
