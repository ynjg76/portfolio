export type Article = {
  title: string;
  slug: string;
  date: string;
  category: string;
  description: string;
  figure?: string;
  body: string;
};
export const articles: Article[] = [];
