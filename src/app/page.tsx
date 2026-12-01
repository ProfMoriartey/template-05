import { Hero } from "@/components/sections/hero/Hero";
import { Audiences } from "@/components/sections/audiences/Audiences";
import { Journey } from "@/components/sections/journey/Journey";
import { Advantage } from "@/components/sections/advantage/Advantage";
import { Insights } from "@/components/sections/insights/Insights";
import { Doors } from "@/components/sections/doors/Doors";
import { Contact } from "@/components/sections/contact/Contact";

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      <Audiences />
      <Journey />
      <Advantage />
      <Insights />
      <Doors />
      <Contact />
    </main>
  );
}
