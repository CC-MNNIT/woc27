// The problem statements for Turing's Playground. The PS book builds itself from this list, whatever its length.
// The words around them are in problems-page.ts. How to edit safely: README.md in this folder.
//
// These five are samples, only here to show every kind of page. Replace them all with the real ones, and keep the real
// ones out of this public repo until the club agrees they can be seen.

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

export const problems: Problem[] = [
  {
    number: 1,
    title: "Sample problem with every part filled in",
    story: [
      "This is where one or two lines of story will go.",
      "They set the mood and nothing else, so a hurried reader can skip them.",
    ],
    body: [
      "This is a sample, not a real problem statement. It is here to show what a full page of the book looks like, with a picture beside the title and every part filled in.",
      "The real text will say exactly what a team has to build, in plain words. It can run to several paragraphs, and it never mixes with the story above.",
    ],
    output: ["Sample text. This part will say what a finished project has to produce."],
    data: ["Sample text. This part will say which data to use and where to get it, with a link like https://example.com/sample-data."],
    constraints: [
      "Sample text. Each limit gets its own line.",
      "A second sample line, to show how a list looks.",
      "A third sample line, a little longer than the others, to show what happens when one has to wrap.",
    ],
    judging: ["Sample text. This part will say what the judges look at.", "Each point gets its own line here too."],
    picture: { src: "/book/wheels.webp", alt: "Three cog wheels, painted in brown and blue", width: 870, height: 615 },
  },
  {
    number: 2,
    title: "Short sample",
    story: ["One line of sample story."],
    body: ["This is a sample, not a real problem statement. It shows that a very short problem still makes a good page."],
  },
  {
    number: 3,
    title: "Sample problem with only an expected output",
    story: ["A sample story line, for a problem that needs very little explaining."],
    body: [
      "This is a sample, not a real problem statement. Some problems will have only one or two of the extra parts.",
      "Parts that are left out of the list don't appear on the page at all, so there is never an empty heading.",
    ],
    output: ["Sample text. The expected output goes here."],
  },
  {
    number: 4,
    title: "Sample problem with a much longer title, to see how it wraps over several lines",
    story: ["A sample story line under a long title."],
    body: ["This is a sample, not a real problem statement. It checks that a long title still leaves room for the number in the corner."],
    constraints: ["Sample text. One limit on its own reads as a sentence."],
    judging: ["Sample text. One point on its own does too."],
  },
  {
    number: 5,
    title: "Long sample problem",
    story: ["A sample story line at the top of a long page.", "The number in the corner stays in view while you read down."],
    body: [
      "This is a sample, not a real problem statement. It is long on purpose, to show how a page reads when there is a lot to say.",
      "The first paragraph of a long problem will usually give the setting: what exists today, and what is missing. This one only fills the space where that will go.",
      "The second will describe the task. A reader should be able to stop here and know what to build. This sentence and the ones around it are filler, and there is nothing in them to solve.",
      "The third might explain a term that first-year students have not met yet. Plain words come first, and the technical name follows once the idea is clear.",
      "The fourth might describe an example from start to finish: what goes in, what happens to it, and what comes out. Examples settle more questions than definitions do.",
      "The last might say what is outside the problem, so that nobody spends a week on something that will not be judged. This is still sample text.",
    ],
    output: ["Sample text for the first thing to hand in.", "Sample text for the second.", "Sample text for the third."],
    data: ["Sample text. Some problems will ask teams to collect their own data, and this part will say so."],
    constraints: ["Sample text for a first limit.", "Sample text for a second limit."],
    judging: ["Sample text for a first point.", "Sample text for a second point.", "Sample text for a third point."],
  },
];
