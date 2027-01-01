// The words around the problem statements, in the PS book. The problems themselves are in problems.ts.
// How to edit safely: README.md in this folder.
// Kept apart from problems.ts because the browser needs these words, but not the whole list.
export const psPage = {
  title: "Problem Statements",
  metaTitle: "Problem Statements | Weekend of Code 10.0",
  description: "The problem statements for Turing's Playground, the AI/ML event of Weekend of Code 10.0 at MNNIT Allahabad.",
  number: "PS {number}", // how a problem's number is written. {number} is filled in by the page, such as 03
  event: "For Turing's Playground",
  story: "One of these pages is meant for you.", // draft
  note: "Your team chooses one. The team leader says which one in the final submission, under My Team.",
  contents: "Contents",
  back: { label: "Back", href: "/#turing" }, // goes to where people came from. `href` is for those who opened the book directly
  // Headings on a PS page, in reading order
  parts: { body: "The problem", output: "Expected output", data: "Data", constraints: "Constraints", judging: "Judging" },
  nav: { label: "Turn the page", previous: "Previous", next: "Next", close: "Close" },
  // While problems.ts is empty: a book that is still asleep
  soon: {
    title: "Coming soon",
    story: "Shh. This book is still asleep.", // draft
    text: "The problem statements for Turing's Playground will be announced on {problems}.",
    note: "You don't need one to register.",
    book: "Wake the book", // for screen readers: it can be pressed
    awake: ["Not yet. Let me sleep.", "Is it {problemsDay} already? No.", "Five more minutes.", "You again."], // draft. What it says, one after another
    snore: "z",
  },
  missing: {
    title: "This page is missing", // draft
    text: "There is no problem statement with this number.",
    link: "See all problem statements",
  },
};
