import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { dispatchStatus, fmt, type DispatchPhase, type StudioResult } from "@/lib/planner/model";
import { tone } from "./tones";

/** Replay starts at 06:00 with 20 minutes of loading before departure. */
const START_MIN = 6 * 60;
const LOAD_MIN = 20;
/** One replay minute per 70 ms, then a short hold before it loops. */
const TICK_MS = 70;
const HOLD_MIN = 40;

const PHASE_LABEL: Record<DispatchPhase, string> = {
  loading: "Loading",
  "en-route": "En route",
  "on-site": "At stop",
  returning: "Returning",
  back: "Back at depot",
};

function clock(min: number) {
  const m = Math.floor(min) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(q.matches);
    const on = () => setReduced(q.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return reduced;
}

/**
 * Dispatch board for the current plan. Rows come from the same StudioResult
 * as the studio. The status column is an illustrative replay of one run on a
 * simulated clock, not a live feed; it can be paused and is off under
 * reduced motion.
 */
export function DispatchBoard({
  result,
  serviceMinutes,
}: {
  result: StudioResult;
  serviceMinutes: number;
}) {
  const routes = result.routes.filter((r) => r.legs.length > 0);
  const span = LOAD_MIN + Math.max(0, ...routes.map((r) => r.totalMin));
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(LOAD_MIN + 45);
  const live = !reduced && !paused;

  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(
      () => setElapsed((e) => (e + 1 > span + HOLD_MIN ? 0 : e + 1)),
      TICK_MS,
    );
    return () => window.clearInterval(id);
  }, [live, span]);

  const shown = Math.min(elapsed, span);
  const out = routes.filter((r) => {
    const s = dispatchStatus(r, shown, serviceMinutes, LOAD_MIN);
    return s.phase !== "back" && s.phase !== "loading";
  }).length;

  return (
    <section className="ph-board" aria-labelledby="board-title">
      <div className="ph-board-head">
        <div>
          <p className="ph-board-kicker">
            {!reduced && <i aria-hidden="true" className={live ? "on" : ""} />}
            Dispatch board · illustrative replay
          </p>
          <h2 id="board-title">Today&apos;s runs</h2>
        </div>
        {!reduced && (
          <div className="ph-board-clock">
            <strong aria-hidden="true">{clock(START_MIN + shown)}</strong>
            <span>{out} of {routes.length} vans out</span>
          </div>
        )}
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Route</th>
            <th scope="col">Stops</th>
            <th scope="col">Distance</th>
            <th scope="col">Run time</th>
            <th scope="col">{reduced ? "Back by" : "Status"}</th>
          </tr>
        </thead>
        <tbody>
          {routes.map((r) => {
            const s = dispatchStatus(r, shown, serviceMinutes, LOAD_MIN);
            const t = tone(r.region);
            return (
              <tr key={r.region.id}>
                <th scope="row">
                  <span className={`ph-dot ${t.bg}`} aria-hidden="true" />
                  {r.region.code}
                  <small>{r.depotLabel}</small>
                </th>
                <td>{r.legs.length - 1}</td>
                <td>{fmt.dp1(r.km)} km</td>
                <td>{fmt.duration(r.totalMin)}</td>
                <td>
                  {reduced ? (
                    clock(START_MIN + LOAD_MIN + r.totalMin)
                  ) : (
                    <div className="ph-status" data-phase={s.phase}>
                      <span>
                        {PHASE_LABEL[s.phase]}
                        {(s.phase === "en-route" || s.phase === "on-site") && <em> · {s.at}</em>}
                      </span>
                      <span className="ph-track" aria-hidden="true">
                        <i className={t.bg} style={{ width: `${s.progress * 100}%` }} />
                      </span>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="ph-board-foot">
        <span>
          Synthetic plan · departs {clock(START_MIN + LOAD_MIN)} · straight-line estimates
        </span>
        {!reduced && (
          <span className="ph-board-controls">
            <button type="button" onClick={() => setElapsed(0)} aria-label="Restart replay">
              <RotateCcw aria-hidden="true" />
            </button>
            <button type="button" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
              {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              {paused ? "Play replay" : "Pause replay"}
            </button>
          </span>
        )}
      </div>
    </section>
  );
}
