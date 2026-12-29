import { events } from "@/content/events";
import { mentorNames, readTeams } from "@/db/queries/organisers";
import { organiserSession } from "@/lib/organisers/access";
import { csvFile } from "@/lib/organisers/csv";
import { download, needLogin } from "@/lib/organisers/reply";
import { headingsOf, teamRows } from "@/lib/organisers/rows";

export async function GET(_request: Request, { params }: RouteContext<"/organisers/csv/[event]">) {
  if (!(await organiserSession())) return needLogin();

  const { event: id } = await params;
  const event = events.find((one) => one.id === id);
  if (!event) return new Response(null, { status: 404 });

  return download(csvFile(teamRows(await readTeams(event.id), event, await mentorNames()), headingsOf(event.id)), `-${event.id}.csv`, "text/csv; charset=utf-8");
}
