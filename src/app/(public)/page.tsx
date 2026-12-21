import { SeasonalCrops } from "@/components/home/seasonal-crops";
import { HowItWorks } from "@/components/home/how-it-works";
import { OpenHarvests } from "@/components/home/open-harvests";
import { HarvestHero } from "@/components/home/harvest-hero";

export default function Home() {
  return (
    <main>
      <HarvestHero />
      <OpenHarvests />
      <HowItWorks />
      <SeasonalCrops />
    </main>
  );
}
