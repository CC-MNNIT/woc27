import { organisersPage } from "@/content/organisers";
import { indiaTime } from "./rows";

// Both downloads answer with these. next.config.ts adds the headers against caching and search engines.

export const needLogin = () => new Response(organisersPage.needLogin, { status: 401 });

/** `ending` comes after the date, such as `-devjam.csv`. */
export function download(body: BodyInit, ending: string, type: string) {
  const day = indiaTime(new Date()).slice(0, 10);
  return new Response(body, {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `attachment; filename="${organisersPage.fileName}-${day}${ending}"`,
    },
  });
}
