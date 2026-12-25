import SpellTrial from "@/sections/SpellTrial";
import Reveal from "@/components/effects/Reveal";
import WandCursor from "@/components/effects/WandCursor";
import Rules from "@/sections/Rules";
import Patrons from "@/sections/Patrons";
import Team from "@/sections/Team";
import Navbar from "@/components/Navbar";
import Hero from "@/sections/Hero";
import Story from "@/sections/Story";
import Challenges from "@/sections/Challenges";
import Journey from "@/sections/Journey";
import FAQ from "@/sections/FAQ";
import Invitation from "@/sections/Invitation";

export default function Home() {
  return (
    <main>
      <Reveal />
      <WandCursor />
      <Navbar />
      <Hero />
      <Story />
      <Challenges />
      <Journey />
      <SpellTrial />
      <Rules />
      <Patrons />
      <Team />
      <FAQ />
      <Invitation />
    </main>
  );
}
