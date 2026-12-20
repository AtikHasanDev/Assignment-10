import { OpenHarvests } from "@/components/home/open-harvests";
import { HarvestHero } from "@/components/home/harvest-hero";

export default function Home() {
  return (
    <main>
      <HarvestHero />
      <OpenHarvests />
    </main>
  );
}
