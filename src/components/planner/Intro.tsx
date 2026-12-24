import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import {
  ArrowDown,
  ArrowRight,
  Download,
  Route,
  Timer,
  Undo2,
  Waypoints,
  Check,
  SlidersHorizontal,
} from "lucide-react";
import { FRAMEWORK } from "@/lib/planner/content";
import {
  fmt,
  routeProposal,
  type Goal,
  type StudioResult,
  type StudioState,
} from "@/lib/planner/model";
import { tourComparisonCsv } from "@/lib/planner/export";
import { downloadCsv } from "@/lib/download";
import { DispatchBoard } from "./DispatchBoard";
import { ModelPulse } from "./ModelPulse";
import { isModuleId, type ModuleId } from "./studio-types";
import { tone } from "./tones";
import "./dispatch.css";

export function NoticeBar() {
  return (
    <div className="ph-top">
      <div className="ph-wrap">
        <a href="#overview" className="ph-brand">
          <Waypoints />
          Pharma <span>Distribution</span>
        </a>
        <nav>
          <a href="#compare">Routes</a>
          <a href="#context">Project context</a>
          <a href="#method">Method</a>
        </nav>
        <a className="ph-cta" href="#studio">
          <SlidersHorizontal />
          Plan scenarios
        </a>
      </div>
      <p role="note">
        University Project (SRH University) · May–Jun 2024 · Rebuilt as an interactive demo in 2026
        with AI assistance · Synthetic data
      </p>
    </div>
  );
}

type Props = {
  state: StudioState;
  result: StudioResult;
  setState: Dispatch<SetStateAction<StudioState>>;
  onOpenModule: (m: ModuleId) => void;
};
export function Intro({ state, result, setState, onOpenModule }: Props) {
  const [goal, choose] = useState<Goal>("distance");
  const [undo, setUndo] = useState<{ before: StudioState; applied: StudioState }>();
  const [preview, setPreview] = useState(false);
  const next = useMemo(() => routeProposal(state, goal), [state, goal]);
  const alt = next.alternative;
  const canUndo = undo?.applied === state;
  function apply() {
    const applied = { ...state, routes: next.routes };
    setUndo({ before: state, applied });
    setState(applied);
    setPreview(false);
  }
  return (
    <header className="ph-wrap dispatch" id="overview">
      <section className="ph-hero">
        <div>
          <p className="ph-label">
            <span /> Regional logistics · Poland
          </p>
          <h1>
            Pharma distribution
            <br />
            planning
          </h1>
          <p>
            Compare delivery routes, test warehouse locations and see how each decision changes
            fleet costs.
          </p>
          <div className="ph-actions">
            <a className="ph-cta" href="#compare">
              Compare routes <ArrowDown />
            </a>
            <button className="ph-cta light" onClick={() => onOpenModule("network")}>
              Explore network <ArrowRight />
            </button>
          </div>
        </div>
        <DispatchBoard result={result} serviceMinutes={state.params.serviceMinutes} />
      </section>
      <div className="ph-grid" id="compare">
        <section className="ph-card ph-review">
          <div className="ph-title">
            <h2>Route comparison</h2>
            <button
              className="ph-link"
              onClick={() =>
                downloadCsv(
                  tourComparisonCsv(result, alt, goal, state.demand),
                  "route-comparison.csv",
                )
              }
            >
              <Download />
              Export CSV
            </button>
          </div>
          <div className="ph-switch">
            {(["distance", "arrival"] as const).map((g) => (
              <button key={g} aria-pressed={goal === g} onClick={() => choose(g)}>
                {g === "distance" ? (
                  <>
                    <Route />
                    Shorter routes
                  </>
                ) : (
                  <>
                    <Timer />
                    Earlier deliveries
                  </>
                )}
              </button>
            ))}
          </div>
          <p className="ph-note">
            {goal === "distance"
              ? "Minimise straight-line distance for each round trip."
              : "Minimise average arrival time, giving higher-demand stops more weight."}{" "}
            Stops and depots stay fixed.
          </p>
          {result.unrouted.length > 0 && (
            <button className="ph-link" onClick={() => onOpenModule("distribution")}>
              {result.unrouted.length} unassigned markets excluded · Edit stops
            </button>
          )}
          <div className="ph-metrics" aria-live="polite">
            <div>
              <span>Metric</span>
              <span>Current</span>
              <span>Proposed</span>
            </div>
            {[
              [
                "Distance / run",
                fmt.dp1(result.kpi.cycleKm) + " km",
                fmt.dp1(alt.kpi.cycleKm) + " km",
              ],
              [
                "Avg. delivery",
                next.now === null ? "—" : fmt.dp1(next.now) + " min",
                next.after === null ? "—" : fmt.dp1(next.after) + " min",
              ],
              [
                "Monthly fleet cost",
                fmt.money2(result.kpi.monthlyFleetCost),
                fmt.money2(alt.kpi.monthlyFleetCost),
              ],
            ].map(([label, a, b]) => (
              <div key={label}>
                <span>{label}</span>
                <span>{a}</span>
                <strong>{b}</strong>
              </div>
            ))}
          </div>
          <div className="ph-callout" role="status">
            {canUndo && <b>Routes updated. </b>}
            {next.changed ? (
              <>
                {next.changed} of {result.routes.length} routes change.{" "}
                {Math.abs(result.fleet.total - alt.fleet.total) < 0.005
                  ? "Monthly cost is unchanged."
                  : fmt.money2(Math.abs(result.fleet.total - alt.fleet.total)) +
                    (alt.fleet.total > result.fleet.total ? " more" : " less") +
                    " per month."}
              </>
            ) : (
              "No better stop order found for this goal."
            )}
          </div>
          <div className="ph-actions">
            <button className="ph-cta" disabled={!next.changed} onClick={apply}>
              <Check />
              Apply route plan
            </button>
            {canUndo ? (
              <button
                className="ph-link"
                onClick={() => {
                  setState(undo.before);
                  setUndo(undefined);
                  setPreview(false);
                }}
              >
                <Undo2 />
                Undo changes
              </button>
            ) : (
              <button className="ph-link" onClick={() => onOpenModule("distribution")}>
                Edit stops <ArrowRight />
              </button>
            )}
          </div>
          <details>
            <summary>Compare stop sequences</summary>
            {result.routes.map((r, i) => (
              <div className="ph-detail" key={r.region.id}>
                <b>{r.region.name}</b>
                <p>Current · {r.stops.map((x) => x.id).join(" → ") || "No stops"}</p>
                <p>Proposed · {alt.routes[i]?.stops.map((x) => x.id).join(" → ") || "No stops"}</p>
              </div>
            ))}
            <p className="ph-note">
              {next.approximate
                ? "Tours over six stops use a segment reversal heuristic, limited to 16 passes."
                : "Every stop order was checked."}{" "}
              Each trip starts and ends at its warehouse. Delivery time is the demand-weighted mean
              arrival from departure. Monthly cost includes all runs and fixed vehicle costs.
            </p>
          </details>
        </section>
        <section className="ph-card ph-map">
          <div className="ph-title">
            <h2>Delivery network</h2>
            <select
              aria-label="Map plan"
              value={preview ? "proposed" : "current"}
              onChange={(e) => setPreview(e.target.value === "proposed")}
            >
              <option value="current">Current</option>
              <option value="proposed">Proposed</option>
            </select>
          </div>
          <ModelPulse result={preview ? alt : result} />
          <div className="ph-legend">
            {result.regions.map((r) => (
              <span key={r.region.id}>
                <i className={tone(r.region).bg} />
                {r.region.name.split(" ")[0]}
              </span>
            ))}
          </div>
        </section>
      </div>
    </header>
  );
}

const WORKBOOK_THEMES = [
  "Demand and inventory schedules for four regions",
  "Delivery sequences with lead-time calculations",
  "Fleet operating-cost categories",
  "Safety-stock calculations",
];

export function ContextSection({ onOpenModule }: { onOpenModule: (m: ModuleId) => void }) {
  return (
    <section
      id="context"
      aria-labelledby="context-heading"
      className="scroll-mt-16 border-t border-border"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="context-heading" className="text-3xl font-medium">
          Coursework themes and this rebuild
        </h2>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div>
            <h3 className="text-xl font-medium">The fictional scenario</h3>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Kestrel Regional Distribution is an invented company. It serves sixteen markets,
              labelled by region code, across four planning regions on a schematic outline of
              Poland.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Planning question
            </p>
            <p className="mt-3 font-serif text-2xl leading-snug text-foreground">
              How can a regional distributor assign market demand to regional warehouses while
              balancing delivery distance, operating cost, lead time and safety stock?
            </p>
          </div>
        </div>

        <h3 className="mt-12 text-xl font-medium">Course framework and where it appears here</h3>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Themes from the course project framework, and where each one appears in this prototype.
        </p>
        <div
          className="relative mt-4 overflow-x-auto rounded-md border border-border"
          role="region"
          aria-label="Course framework mapping"
          tabIndex={0}
        >
          <table className="w-full text-sm">
            <caption className="sr-only">
              Course framework themes mapped to modules in this prototype
            </caption>
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th
                  scope="col"
                  className="px-3 py-2 text-left text-xs font-medium text-muted-foreground"
                >
                  Course framework theme
                </th>
                <th
                  scope="col"
                  className="px-3 py-2 text-left text-xs font-medium text-muted-foreground"
                >
                  In this independent prototype
                </th>
                <th
                  scope="col"
                  className="px-3 py-2 text-left text-xs font-medium text-muted-foreground"
                >
                  Module
                </th>
              </tr>
            </thead>
            <tbody>
              {FRAMEWORK.map((f) => (
                <tr key={f.theme} className="border-b border-border last:border-0">
                  <th scope="row" className="px-3 py-2 text-left font-medium whitespace-nowrap">
                    {f.theme}
                  </th>
                  <td className="min-w-64 px-3 py-2 text-muted-foreground">{f.prototype}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {f.module && isModuleId(f.module) ? (
                      <button
                        type="button"
                        onClick={() => onOpenModule(f.module as ModuleId)}
                        className="text-sm font-medium text-primary underline underline-offset-4 hover:no-underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                      >
                        Open
                      </button>
                    ) : (
                      <span className="text-muted-foreground">Context and method</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-5">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Project workbook themes
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm marker:text-primary">
              {WORKBOOK_THEMES.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-primary/40 bg-primary/5 p-5">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              This 2026 rebuild
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm marker:text-primary">
              <li>Simplified, interactive learning prototype</li>
              <li>Textbook heuristics chosen for this rebuild</li>
              <li>Invented markets, values, rates and routes</li>
              <li>Scenario comparison and CSV export</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
