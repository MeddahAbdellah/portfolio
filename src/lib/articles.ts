// The articles page (src/pages/articles/index.astro): pieces hosted here, then earlier ones published elsewhere.

export type Article = { title: string; href: string; kicker: string; description: string; cover: string; coverAlt: string; cta: string };
export type ElsewhereArticle = { title: string; subTitle: string; description: string; link: string };

export const ARTICLES: Article[] = [
  {
    title: "The Little Square",
    href: "/articles/little-square/",
    kicker: "Essay · December 2026",
    description:
      "An interview cuts a little square out of an engineer’s day: one hour, one small problem, someone watching. Doing well inside it is a skill of its own, one the job never asks for and LLMs already have. With three figures you can change, and room for the engineer you imagine.",
    cover: "/articles/little-square/cover.jpg",
    coverAlt: "Two lines leave the same corner: a jagged one crosses the top of a small coral square and goes flat, a smooth one passes under it and climbs far above",
    cta: "Read the article",
  },
  {
    title: "The Invisible Maze",
    href: "/articles/invisible-maze/",
    kicker: "Interactive · December 2026",
    description:
      "Your team builds a path through a maze it can’t see, toward users it can’t see. Make one bet at a time (AI, architecture, capacity, security, generic design, KPIs) and watch why robustness built before you know where your users are is mostly wasted, and what AI changed. A guide beside the maze answers your questions and can set the knobs for you.",
    cover: "/articles/invisible-maze/cover.jpg",
    coverAlt: "A blue path winding through a pale maze toward a red dot, beside a circle of green dots it hasn’t reached",
    cta: "Open the maze",
  },
];

export const ELSEWHERE: ElsewhereArticle[] = [
  {
    title: "Flux Architecture Demystified",
    subTitle: "Redux and NGRX Aren't That Hard",
    description:
      "My goal in this article is to show how simple this architecture can be, and how in less than 40 lines of code we can make such an architecture work.",
    link: "https://javascript.plainenglish.io/flux-architecture-demystified-redux-and-ngrx-arent-that-hard-2a79247bbb4d",
  },
  {
    title: "Demystifying the Angular Router",
    subTitle: "It's simpler than you think",
    description:
      "Angular routing may seem like a mysterious black box, but actually, it's simple. It listens to URL changes to render the correct component and changes the URL when navigation occurs. That's about it.",
    link: "https://javascript.plainenglish.io/demystifying-the-angular-router-fcee20ce8c5f",
  },
  {
    title: "Object Mutation vs TypeScript",
    subTitle: "Why You Should Avoid Object Mutation",
    description:
      "We use TypeScript to make assumptions on what a variable contains and when a code is well-typed we trust it blindly, as we are supposed to. But there is a trap.",
    link: "https://javascript.plainenglish.io/object-mutation-vs-typescript-why-you-should-avoid-object-mutation-92e956e45297",
  },
  {
    title: "Suggestion for enums",
    subTitle: "Something needs to be done",
    description:
      "enums are useful, it's a way to accept only certain values. But their behavior at runtime is unpredictable. This article suggests a way to make them safer.",
    link: "https://meddahabdallah.medium.com/typescript-suggestion-for-enums-16ce6578f9b2",
  },
];
