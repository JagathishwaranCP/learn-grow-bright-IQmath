import { Link } from "@tanstack/react-router";

import logo from "@/assets/iqmath-logo.png.asset.json";
import { areas } from "@/lib/site-data";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <span className="inline-flex rounded-xl bg-card px-3 py-2">
            <img
              src={logo.url}
              alt="IQmath Technologies"
              width={1266}
              height={458}
              loading="lazy"
              className="h-8 w-auto"
            />
          </span>
          <p className="mt-4 max-w-xs text-sm text-navy-muted">
            Learn, practise, compete and get job-ready in one place.
          </p>
        </div>
        {areas.map((area) => (
          <div key={area.id}>
            <h3 className="text-sm font-semibold">
              <Link to="/" hash={area.id} className="hover:text-brand-green">
                {area.title}
              </Link>
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-navy-muted">
              {area.items.map((item) => (
                <li key={item.name}>{item.name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-navy-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© IQmath Technologies. All rights reserved.</p>
          <p>
            <Link to="/" hash="trust" className="hover:text-navy-foreground">
              Refund policy and contact
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
