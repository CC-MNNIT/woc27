import type { EventId } from "./types";

// The registration form, with its error messages. How to edit safely: README.md in this folder.

// Words in {braces} are filled in by the form. Keep them when you change a sentence.
export const registerSection = {
  title: "Sign the admission book", // draft
  seal: "Click the seal to open the book.",
  notOpen: "Registration opens on 7 January and closes on 13 January at 5\u00a0PM, for all three events.",
  closes: "Registration closes on 13 January at 5\u00a0PM, for all three events.",
  closesToday: "Registration closes today at 5\u00a0PM, for all three events.",
  closed: "Registration is closed. It ended on 13 January 2027 at 5\u00a0PM.",
  noScript: "The form needs JavaScript. Turn it on and reload this page.",

  // The left page of the book, and the line above each step on a phone
  progress: "Step {step} of {total}",
  stepsLabel: "Steps",
  edit: "Edit",
  steps: {
    leader: "Leader",
    event: "Event",
    team: "Team",
    question: { codestart: "Codeforces handles", turing: "Problem statement", none: "Event question" },
    check: "Check and sign",
  },

  buttons: {
    next: "Next",
    back: "Back",
    toCheck: "Back to check",
    submit: "Submit",
    submitting: "Submitting…",
    another: "Register for another event",
  },

  fields: {
    name: { label: "Full name" },
    collegeEmail: { label: "College email", hint: "name.20260000@mnnit.ac.in" },
    personalEmail: { label: "Personal email" },
    phone: { label: "WhatsApp number", hint: "10 digits" },
    year: { label: "Year", options: { 1: "1st year", 2: "2nd year" } },
    codeforces: { label: "Codeforces handle of {name}" },
    teamName: { label: "Team name" },
    psNumber: { label: "PS number", hint: "For PS 03, type 3" },
  },

  leader: { intro: "The leader is the person we contact first." },
  event: { legend: "Pick one event", members: "{who}, {size} members", chosen: "You are registering for {event}." },
  team: {
    intro: "{event} teams have {size} members, counting the leader.",
    teammate: "Teammate {number}",
    add: "Add teammate",
    remove: "Remove",
    removeLabel: "Remove teammate {number}",
  },
  question: {
    codestart: "The contest is on Codeforces, so every member needs a handle.",
    turing: "Choose a problem statement first, then type its number here.",
    readPs: { label: "Read the problem statements", href: "/ps" },
    psFound: "PS {number}: {title}",
    psShort: "PS {number}",
  },
  check: {
    intro: "Read everything once more. You can't edit it after you submit.",
    privacy: "We use these details only to run Weekend of Code and to contact your team.",
    handle: "Codeforces",
  },

  done: {
    title: "You are in the book", // draft
    idLabel: "Your team ID",
    note: "Take a screenshot of this page. You need the team ID if you contact an organiser.",
    window: "A new window is lit in the castle. That is your team.", // draft
    seeWindow: "See your window",
    whatsapp: "Join the WhatsApp group",
    // Empty links are not shown. Add them when we have them.
    whatsappLinks: { devjam: "", codestart: "", turing: "" } as Record<EventId, string>,
  },

  portal: {
    intro: "Sign in with your MNNIT Google account (@mnnit.ac.in, batch 2025 or 2026) to create a team, verify invitations, and submit your abstract.",
    button: "Sign in with Google",
    authRequired: "Sign in with your MNNIT Google account on /dashboard to register your team.",
    note: "All teammates verify from their own account before registration is confirmed.",
  },
  // Written under the castle at sunrise, for someone who registered in this browser
  castleNote: { one: "The lit window is your team.", many: "The lit windows are your teams." }, // draft

  errors: {
    name: "Type the full name.",
    collegeEmail: "Type the college email.",
    collegeEmailEnding: "This must be a college email that ends with @mnnit.ac.in.",
    personalEmail: "Type the personal email.",
    personalEmailForm: "This is not a full email address.",
    personalEmailSame: "Use a different email from the college one.",
    phone: "Type the WhatsApp number.",
    phoneForm: "This must be a 10-digit Indian mobile number.",
    year: "Choose the year.",
    yearNotAllowed: "{event} is for {who}.",
    event: "Pick an event.",
    eventNotAllowed: "{event} is for {who}, and you chose {year}. Pick another event.",
    teamName: "Type a team name.",
    teamSmall: "{event} needs at least {min} members. Add a teammate.",
    teamBig: "{event} allows at most {max} members. Remove a teammate.",
    psNumber: "Type the PS number.",
    psNumberUnknown: "There is no PS with this number.",
    codeforces: "Type the Codeforces handle.",
    codeforcesForm: "Use 3 to 24 letters, numbers, dots, _ or -.",
    repeatedEmail: "Another member of this team already has this email.",
    repeatedPhone: "Another member of this team already has this number.",
    repeatedHandle: "Another member of this team already has this handle.",
    tooLong: "This is too long.",
    // From the server
    teamNameTaken: "Another {event} team already has this name.",
    memberTaken: "{name} is already in a {event} team.",
    tooMany: "Too many tries. Wait 10 minutes, then press Submit again.",
    busy: "We could not save your team just now. Wait a minute, then press Submit again.",
    offline: "We could not reach the server. Check your internet, then press Submit again. It will not make two teams.",
  },
};
