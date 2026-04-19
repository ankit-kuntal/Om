import * as React from "react";
import { Link } from "react-router";
import { Search, ArrowLeft, CheckCircle2, Clock3, Lightbulb, Wrench } from "lucide-react";
import { KimuLogo } from "~/components/ui/KimuLogo";
import { allFeatureItems, featureStats, type FeatureStatus } from "~/lib/feature-blueprint";

const statusCopy: Record<FeatureStatus, { label: string; tone: string; icon: React.ReactNode }> = {
  implemented: {
    label: "Implemented",
    tone: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    icon: <CheckCircle2 className="w-4 h-4" />,
  },
  partial: {
    label: "Partial",
    tone: "bg-sky-500/15 text-sky-300 border-sky-400/30",
    icon: <Wrench className="w-4 h-4" />,
  },
  planned: {
    label: "Planned",
    tone: "bg-amber-500/15 text-amber-300 border-amber-400/30",
    icon: <Clock3 className="w-4 h-4" />,
  },
  research: {
    label: "Research",
    tone: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/30",
    icon: <Lightbulb className="w-4 h-4" />,
  },
};

export default function FeaturesPage() {
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<FeatureStatus | "all">("all");

  const filteredItems = allFeatureItems.filter((item) => {
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const text = `${item.name} ${item.summary} ${item.category} ${item.source} ${item.phase}`.toLowerCase();
    const matchesQuery = query.trim().length === 0 || text.includes(query.trim().toLowerCase());
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/10 sticky top-0 z-50 bg-background/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <KimuLogo className="w-6 h-6 text-foreground" />
            <span className="font-medium text-foreground">Feature Catalog</span>
          </Link>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link to="/roadmap" className="hover:text-foreground transition-colors">
              Roadmap
            </Link>
            <Link to="/" className="hover:text-foreground transition-colors flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <section className="max-w-3xl">
          <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">
            Om feature system
          </h1>
          <p className="mt-4 text-muted-foreground">
            Har requested feature ko project ke andar structured catalog ke form mein add kiya gaya hai.
            Yeh page batata hai kya already editor mein hai, kya partial hai, aur kya next build phases mein aana chahiye.
          </p>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total features" value={String(featureStats.total)} />
          <StatCard label="Implemented" value={String(featureStats.implemented)} />
          <StatCard label="Partial" value={String(featureStats.partial)} />
          <StatCard label="Planned + research" value={String(featureStats.planned + featureStats.research)} />
        </section>

        <section className="mt-8 rounded-3xl border border-border/20 bg-muted/10 p-4 md:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xl">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search trim, captions, AI mask, LUT, proxy..."
                className="w-full rounded-2xl border border-border/20 bg-background/80 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-foreground/30"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(["all", "implemented", "partial", "planned", "research"] as const).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-full border px-4 py-2 text-sm transition ${
                      active
                        ? "border-foreground/30 bg-foreground text-background"
                        : "border-border/20 bg-background/70 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {status === "all" ? "All" : statusCopy[status].label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 lg:grid-cols-2">
          {filteredItems.map((item) => {
            const statusMeta = statusCopy[item.status];
            return (
              <article
                key={`${item.category}-${item.name}`}
                className="rounded-3xl border border-border/20 bg-muted/10 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      {item.category}
                    </div>
                    <h2 className="mt-2 text-xl font-semibold">{item.name}</h2>
                  </div>
                  <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${statusMeta.tone}`}>
                    {statusMeta.icon}
                    <span>{statusMeta.label}</span>
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  {item.summary}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <span className="rounded-full border border-border/20 px-3 py-1">
                    Source: {item.source}
                  </span>
                  <span className="rounded-full border border-border/20 px-3 py-1">
                    Build: {item.phase}
                  </span>
                </div>
              </article>
            );
          })}
        </section>

        {filteredItems.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-border/30 p-10 text-center text-muted-foreground">
            Koi feature match nahi hua. Search ya filter thoda broaden karke dekhiye.
          </div>
        ) : null}
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-border/20 bg-muted/10 p-5">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-2 text-3xl font-semibold tracking-tight">{value}</div>
    </div>
  );
}
