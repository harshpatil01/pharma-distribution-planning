import { useId, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { NODES, OUTLINE, REGIONS } from "@/lib/planner/data";
import { fmt, type StudioResult } from "@/lib/planner/model";
import { tone } from "./tones";

/**
 * A small looping illustration of the shared synthetic model: one pulse travels
 * each region's current route sequence. Paths come from the same StudioResult as
 * the studio, so editing a route changes the animation. Motion stops for visitors
 * who prefer reduced motion and can be paused by anyone.
 */
export function ModelPulse({ result }: { result: StudioResult }) {
  const [paused, setPaused] = useState(false);
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;
  const outline = OUTLINE.map((p) => `${p.x},${p.y}`).join(" ");
  const regionOf = new Map(REGIONS.map((r) => [r.id, r]));
  const routes = result.routes.filter((r) => r.stops.length > 0);
  const stops = routes.reduce((n, r) => n + r.stops.length, 0);

  return (
    <figure
      data-paused={paused}
      className="group m-0 flex h-full min-w-0 flex-col rounded-lg border border-border bg-card p-4 sm:p-5"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Illustrative animation
          </p>
          <p className="mt-1 text-sm font-medium text-foreground">Straight-line routes</p>
        </div>
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-input bg-card px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden motion-reduce:hidden"
        >
          {paused ? (
            <Play aria-hidden="true" className="size-3.5" />
          ) : (
            <Pause aria-hidden="true" className="size-3.5" />
          )}
          {paused ? "Play animation" : "Pause animation"}
        </button>
      </div>

      <svg
        viewBox="-10 -10 720 680"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        className="mx-auto mt-2 h-auto w-full max-w-md max-h-72"
      >
        <title id={titleId}>Illustrative animation of the four synthetic delivery routes</title>
        <desc id={descId}>
          A pulse loops along each region&apos;s current stop sequence on the schematic outline.
          Drawn from the synthetic studio routes; not a real-time feed.
        </desc>
        <polygon
          points={outline}
          className="fill-map-land stroke-map-edge"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeDasharray="6 4"
        />

        <g aria-hidden="true">
          {NODES.map((n) => {
            const r = regionOf.get(n.region);
            return r ? (
              <circle key={n.id} cx={n.x} cy={n.y} r={8} className={tone(r).fill} fillOpacity={1} />
            ) : null;
          })}
        </g>

        {routes.map((route, i) => {
          const points = [route.depot, ...route.stops, route.depot]
            .map((p) => `${p.x},${p.y}`)
            .join(" ");
          const t = tone(route.region);
          return (
            <g key={route.region.id} aria-hidden="true">
              <polyline
                points={points}
                className={cn(t.stroke, "fill-none")}
                strokeWidth={4}
                strokeOpacity={0.72}
                strokeLinejoin="round"
              />
              <polyline
                points={points}
                pathLength={100}
                className={cn(
                  t.stroke,
                  "fill-none animate-route-pulse group-data-[paused=true]:[animation-play-state:paused] motion-reduce:hidden",
                )}
                strokeWidth={7}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="6 94"
                style={{ animationDelay: `${-i * 1.6}s` }}
              />
              <rect
                x={route.depot.x - 11}
                y={route.depot.y - 11}
                width={22}
                height={22}
                rx={2}
                transform={`rotate(45 ${route.depot.x} ${route.depot.y})`}
                className={cn(
                  result.sites.length === 1 ? "fill-foreground" : t.fill,
                  "stroke-card",
                )}
                strokeWidth={3}
              />
            </g>
          );
        })}
      </svg>

      <figcaption className="text-center text-sm text-muted-foreground">
        {routes.length} routes · {stops} stops · {fmt.dp1(result.kpi.cycleKm)} km per run
      </figcaption>
    </figure>
  );
}
