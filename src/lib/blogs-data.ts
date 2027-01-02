export interface BlogPost {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  author: string;
  publishedAt: string; // ISO YYYY-MM-DD
  publishedLabel: string;
  readTime: string;
  category: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "cmat-mat-cuet-pg-mock-test-2027",
    title: "CMAT, MAT and CUET PG 2027 Mock Test: Pattern, Dates and Practice Plan",
    seoTitle: "CMAT, MAT & CUET PG 2027 Mock Test: Dates & Pattern",
    metaDescription:
      "Compare CMAT, Feb MAT and CUET PG 2027 exam patterns and dates, then take a free mock test with a real exam timer.",
    author: "Mohit Jain",
    publishedAt: "2027-01-02",
    publishedLabel: "2 January 2027",
    readTime: "4 min read",
    category: "MBA Entrance Exams",
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
