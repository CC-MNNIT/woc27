import writeExcelFile, { type CellObject } from "write-excel-file/node";
import { events } from "@/content/events";
import { mentorNames, readTeams } from "@/db/queries/organisers";
import { organiserSession } from "@/lib/organisers/access";
import { download, needLogin } from "@/lib/organisers/reply";
import { type Column, columnsOf, headingsOf, teamRows } from "@/lib/organisers/rows";

const WIDTHS: Record<Column, number> = {
  teamId: 11,
  team: 26,
  event: 22,
  status: 13,
  leader: 8,
  name: 26,
  collegeEmail: 34,
  personalEmail: 32,
  phone: 18,
  year: 6,
  verified: 14,
  codeforces: 20,
  github: 20,
  psNumber: 11,
  stack: 24,
  mentor: 20,
  abstractUrl: 36,
  finalPptUrl: 36,
  finalRepoUrl: 36,
  finalLiveUrl: 36,
  registered: 23,
};

// Text cells never run as formulas. The "@" format keeps them text even after someone edits one.
const cell = (value: string | number): CellObject =>
  typeof value === "number" ? { value, type: Number } : { value, type: String, format: "@" };

export async function GET() {
  if (!(await organiserSession())) return needLogin();

  const mentors = await mentorNames();
  const sheets = await Promise.all(
    events.map(async (event) => ({
      sheet: event.name,
      columns: columnsOf(event.id).map((column) => ({ width: WIDTHS[column] })),
      stickyRowsCount: 1,
      data: [
        headingsOf(event.id).map((value) => ({ value, type: String, fontWeight: "bold" as const })),
        ...teamRows(await readTeams(event.id), event, mentors).map((row) => row.map((value) => (value === "" ? null : cell(value)))),
      ],
    })),
  );
  const file = await writeExcelFile(sheets).toArrayBuffer();
  return download(file, ".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
}
