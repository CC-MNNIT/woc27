import type { Metadata } from "next";
import { io } from "next/cache";
import Sunrise from "@/components/register/Sunrise";
import { meta } from "@/content/site";
import { getSchedule } from "@/db/queries/schedule";
import { fillDates } from "@/lib/teams/words";
import Castle from "@/sections/Castle";
import Events from "@/sections/Events";
import Faq from "@/sections/Faq";
import Register from "@/sections/Register";
import SiteFooter from "@/sections/SiteFooter";
import Speaker from "@/sections/Speaker";
import Sponsors from "@/sections/Sponsors";
import Team from "@/sections/Team";
import Timeline from "@/sections/Timeline";

/** What search engines and link previews show, with the dates from /organisers */
export async function generateMetadata(): Promise<Metadata> {
  await io();
  const schedule = await getSchedule();
  return {
    description: fillDates(meta.description, schedule),
    openGraph: { title: meta.ogTitle, description: fillDates(meta.ogDescription, schedule), type: "website" },
  };
}

export default function Home() {
  return (
    <>
      <div className="sky">
        <Castle />
        <Events />
        <Timeline />
        <Speaker />
        <Team />
        <Sponsors />
        <Faq />
      </div>
      <div className="sunrise">
        <Sunrise />
        <Register />
        <SiteFooter />
      </div>
    </>
  );
}
