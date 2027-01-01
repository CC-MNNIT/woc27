// The problem statements for Turing's Playground. The PS book builds itself from this list, whatever its length.
// The words around them are in problems-page.ts. How to edit safely: README.md in this folder.
//
// This repo is public. Never put a real one here, on any branch, before the club announces it.

/** Each part is a list. One entry reads as a paragraph, several as a list. Web addresses become links. */
export type Problem = {
  /** What teams type in the registration form. Never reuse or change one after launch. */
  number: number;
  title: string;
  /** One or two lines of story. Nothing a team needs to know goes here. */
  story: string[];
  /** The problem in plain, exact words, one entry for each paragraph. */
  body: string[];
  output?: string[];
  data?: string[];
  constraints?: string[];
  judging?: string[];
  /** A file in public/, with its size in pixels. `alt` says what it shows. */
  picture?: { src: string; alt: string; width: number; height: number };
};

// Empty until the club announces them: then /ps shows a sleeping book, and Turing's final submission can't ask which one a team has solved. Fill it before that opens. The first entry here wakes
// the book. It looks like this, and everything after `body` can be left out:
//   {
//     number: 1,
//     title: "The title",
//     story: ["One line of story."],
//     body: ["First paragraph.", "Second paragraph."],
//     output: ["What a finished project has to produce."],
//     data: ["Which data to use, with a link like https://example.com/data."],
//     constraints: ["One limit.", "Another limit."],
//     judging: ["What the judges look at."],
//     picture: { src: "/book/wheels.webp", alt: "Three cog wheels, painted in brown and blue", width: 870, height: 615 },
//   },
export const problems: Problem[] = [];
