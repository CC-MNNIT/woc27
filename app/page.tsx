import Sunrise from "@/components/register/Sunrise";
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
        <Sunrise />
        <Register />
        <SiteFooter />
      </div>
    </>
  );
}
