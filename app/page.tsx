import Castle from "@/sections/Castle";
import Events from "@/sections/Events";
import Faq from "@/sections/Faq";
import Register from "@/sections/Register";
import SiteFooter from "@/sections/SiteFooter";
import Speaker from "@/sections/Speaker";
import Sponsors from "@/sections/Sponsors";
import Team from "@/sections/Team";
import Timeline from "@/sections/Timeline";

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
        {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
        <img className="sunrise-picture" src="/art/sunrise.webp" alt="" width={1920} height={1330} loading="lazy" decoding="async" />
        <Register />
        <SiteFooter />
      </div>
    </>
  );
}
