import { AppLink } from "@/components/common/AppLink";
import { HomePhoto } from "@/components/common/HomePhoto";
import { Button } from "@/components/ui/button";
import { useCatalog } from "@/lib/catalog-context";
import { useSession } from "@/lib/session";
import { homeHero as homeHeroSeed } from "@/lib/site-data";

export function Hero() {
  const { content } = useCatalog();
  const { user } = useSession();
  const homeHero = content.hero;

  return (
    <section className="bg-card">
      <div className="container-page grid items-center gap-5 py-4 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-6">
        <div className="relative order-2 overflow-hidden rounded-3xl shadow-lift lg:order-2">
          <div className="aspect-[2/1] sm:aspect-[16/10] lg:aspect-[4/3]">
            <HomePhoto src={homeHeroSeed.image} alt="Learners on IQmath" />
          </div>
        </div>
        <div className="order-1 lg:order-1">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">IQmath Technologies</p>
          <h1 className="mt-3 font-display text-[1.75rem] font-extrabold tracking-tight text-navy sm:text-4xl lg:text-5xl">
            {homeHero.lead} <span className="text-primary">{homeHero.accent}</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">{homeHero.description}</p>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">{homeHero.note}</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <img src="/icons/hero-learning.png" alt="" className="size-16 object-contain sm:size-24" />
            <div className="flex flex-wrap gap-2">
              <Button asChild className="h-11 rounded-full">
                <AppLink href={user ? "/dashboard" : "/learn/courses"}>
                  {user ? "Open dashboard" : "Browse courses"}
                </AppLink>
              </Button>
              <Button asChild variant="outline" className="h-11 rounded-full">
                <AppLink href={user ? "/dashboard/catalog/practice/skills" : "/practice"}>Start practice</AppLink>
              </Button>
              {user ? null : (
                <Button asChild variant="outline" className="h-11 rounded-full">
                  <AppLink href="/#contact">Get a free demo</AppLink>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
