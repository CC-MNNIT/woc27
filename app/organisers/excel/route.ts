import writeExcelFile, { type CellObject } from "write-excel-file/node";
import { events } from "@/content/events";
import { mentorNames, readTeams } from "@/db/queries/organisers";
import { organiserSession } from "@/lib/organisers/access";
import { download, needLogin } from "@/lib/organisers/reply";
import { headings, teamRows } from "@/lib/organisers/rows";

const WIDTHS = [11, 26, 22, 13, 8, 26, 34, 32, 18, 6, 14, 20, 20, 11, 24, 20, 36, 36, 36, 36, 23];

// Text cells never run as formulas. The "@" format keeps them text even after someone edits one.
const cell = (value: string | number): CellObject =>
  typeof value === "number" ? { value, type: Number } : { value, type: String, format: "@" };

export async function GET() {
  if (!(await organiserSession())) return needLogin();

  const mentors = await mentorNames();
  const sheets = await Promise.all(
    events.map(async (event) => ({
      sheet: event.name,
      columns: WIDTHS.map((width) => ({ width })),
      stickyRowsCount: 1,
      data: [
        headings.map((value) => ({ value, type: String, fontWeight: "bold" as const })),
        ...teamRows(await readTeams(event.id), event, mentors).map((row) => row.map((value) => (value === "" ? null : cell(value)))),
      ],
    })),
  );
  const file = await writeExcelFile(sheets).toArrayBuffer();
  return download(file, ".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
}
