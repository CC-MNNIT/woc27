import type { TeamMember } from "./types";

// The team, and the words around every portrait. How to edit safely: README.md in this folder.
// Until `team` below is filled in, the section shows placeholders. Add only what the club has confirmed.

// The words around the names, for the team and the speaker. {name} and {site} are filled in by the page. Draft
export const people = {
  photo: "Portrait of {name}", // read out by screen readers
  link: "{name} on {site}", // read out by screen readers
  sites: { linkedin: "LinkedIn", instagram: "Instagram", github: "GitHub" },
  open: "See {name} up close", // read out by screen readers
  close: "Hang the portrait back", // the button beside an opened portrait
};

export const teamSection = {
  title: "The portrait stair", // draft
  intro: "The Computer Coding Club members who run Weekend of Code 10.0.", // draft
  placeholder: "Team member", // on every frame while the list below is empty, with the club's own LinkedIn and Instagram
};

// HOW TO ADD THE TEAM: one line per person. The first half of the list hangs larger and in front. Phones keep the order.
//   { name: "Full Name", photo: "full-name.webp", linkedin: "https://...", instagram: "https://...", github: "https://..." },
// The placeholder frames disappear as soon as the first person is here.
// Only `name` is needed. Leave out every link a person has not given you; don't look it up for them.
//
// HOW TO ADD A PHOTO
// 1. Ask the person. This repo and the site are public, so use a photo only if they agree.
// 2. Run `node art/people/photo.mjs ~/Downloads/photo.jpg full-name`. It cuts the photo to shape, makes it small,
//    removes hidden details such as the place it was taken, and saves public/people/full-name.webp.
//    For the speaker, add the word speaker at the end: `node art/people/photo.mjs ~/Downloads/photo.jpg full-name speaker`.
//    That saves three pictures (an ink sketch, a watercolour and the photo). Commit all three.
// 3. Write `photo: "full-name.webp"` in the person's line. The page adds the ink-wash colours itself.
// No photo, or not sure? Leave `photo` out, and a painted candle hangs in the frame.
export const team: TeamMember[] = [
  { name: "Ayush Jadaun", photo: "ayush-jadaun.webp", linkedin: "https://www.linkedin.com/in/ayush-jadaun-677199311/", instagram: "https://www.instagram.com/ayush_jadaun/", github: "https://github.com/ayush-jadaun" },
  { name: "Akshay Yadav", photo: "akshay-yadav.webp", linkedin: "https://www.linkedin.com/in/akshay-b94729343/", instagram: "https://www.instagram.com/akshay_x0.1", github: "https://github.com/MNNITAK" },
  { name: "Abhay Agarwal", photo: "abhay-agarwal.webp", linkedin: "https://www.linkedin.com/in/abhay-agarwal-mnnit/", instagram: "https://www.instagram.com/itsabhay.me/", github: "https://github.com/Abhay030405" },
  { name: "Aryan Gupta", photo: "aryan-gupta.webp", linkedin: "https://www.linkedin.com/in/aryan-gupta-278376313/", instagram: "https://www.instagram.com/aryan28_28", github: "https://github.com/Aryan0628" },
  { name: "Anmol Saxena", photo: "anmol-saxena.webp", linkedin: "https://www.linkedin.com/in/anmolsaxena25", instagram: "https://www.instagram.com/__saxena__anmol__", github: "https://github.com/anmolsaxena20" },
  { name: "Ishwar", photo: "ishwar.webp", linkedin: "https://www.linkedin.com/in/ishwarkumawat/", instagram: "https://www.instagram.com/ishwarkumawat_156/", github: "https://github.com/Ishwar6376" },
  { name: "Aditya Jaipuriar", photo: "aditya-jaipuriar.webp", linkedin: "https://www.linkedin.com/in/aditya-jaipuriar-422174384/", instagram: "https://www.instagram.com/aditya_jaipuriar", github: "https://github.com/AdityaJaipuriar" },
  { name: "Varun Avinashi", photo: "varun-avinashi.webp", linkedin: "https://www.linkedin.com/in/varun-avinashi-28b071375/", instagram: "https://www.instagram.com/varun_0604/", github: "https://github.com/varunavinashi" },
  { name: "Siddhant Roy", photo: "siddhant-roy.webp", linkedin: "https://www.linkedin.com/in/siddhant-r-475682326/", instagram: "https://www.instagram.com/wakeupsid716/", github: "https://github.com/Sid-LD" },
  { name: "Krishna Mittal", photo: "krishna-mittal.webp", linkedin: "https://www.linkedin.com/in/krishna-mittal-0b1964323/", instagram: "https://www.instagram.com/krish.nahahaha", github: "https://github.com/krishnaMittal23" },
  { name: "Rahul Kumar", photo: "rahul-kumar.webp", linkedin: "https://www.linkedin.com/in/rahul-kumar-39a742382/", instagram: "https://www.instagram.com/rahul549328/", github: "https://github.com/rahul3228" },
  { name: "Anupama Saroj", photo: "anupama-saroj.webp", linkedin: "https://www.linkedin.com/in/anupama-saroj-6a042832b/", instagram: "https://www.instagram.com/anupama.sindhu.saroj/", github: "https://github.com/anupama-sindhu-saroj" },
  { name: "Mahi Kalwani", photo: "mahi-kalwani.webp", linkedin: "https://www.linkedin.com/in/mahi-kalwani", instagram: "https://www.instagram.com/__mahi_kalwani", github: "https://github.com/kalwani977" },
  { name: "Anmol Kumar", photo: "anmol-kumar.webp", linkedin: "https://www.linkedin.com/in/anmolkumar8755", instagram: "https://www.instagram.com/anmol_kumar_shaharwal", github: "https://github.com/anmolkumar875511" },
  { name: "Lucky Sharma", photo: "lucky-sharma.webp", linkedin: "https://www.linkedin.com/in/lucky-sharma-9a298a323/", instagram: "https://www.instagram.com/lucky1426shrma/", github: "https://github.com/lucky1426shrma" },
];
