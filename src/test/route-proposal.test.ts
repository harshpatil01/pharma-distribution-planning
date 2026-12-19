import { describe, it, expect } from "vitest";
import { computeStudio, initialState, routeProposal } from "@/lib/planner/model";
import { tourComparisonCsv } from "@/lib/planner/export";
describe("Stop sequence comparison", () => {
  it("reduces sample distance without changing depots, inputs or stops", () => {
    const state = initialState(),
      before = computeStudio(state),
      p = routeProposal(state, "distance");
    expect(p.alternative.kpi.cycleKm).toBeLessThan(before.kpi.cycleKm);
    expect(p.alternative.fleet.total).toBeLessThan(before.fleet.total);
    expect(p.alternative.sites).toEqual(before.sites);
    expect(state).toEqual(initialState());
    for (const r of before.routes)
      expect([...p.routes[r.region.id]].sort()).toEqual([...state.routes[r.region.id]].sort());
    expect(routeProposal({ ...state, routes: p.routes }, "distance").changed).toBe(0);
  });
  it("prioritises delivery time when requested", () => {
    const s = initialState(),
      time = routeProposal(s, "arrival"),
      km = routeProposal(s, "distance");
    expect(time.after!).toBeLessThan(time.now!);
    expect(time.after!).toBeLessThanOrEqual(km.after!);
    expect(km.alternative.kpi.cycleKm).toBeLessThanOrEqual(time.alternative.kpi.cycleKm);
  });
  it("keeps unrouted markets visible and handles zero demand", () => {
    const s = initialState();
    s.routes.north = [];
    s.demand = {};
    const p = routeProposal(s, "arrival");
    expect(p.after).toBeNull();
    expect(p.alternative.unrouted.length).toBe(4);
    expect(p.routes.north).toEqual([]);
  });
  it("bounds search on long user-created tours", () => {
    const s = initialState();
    s.routes.north = Object.values(s.routes).flat();
    s.routes.east = [];
    s.routes.west = [];
    s.routes.south = [];
    const p = routeProposal(s, "distance");
    expect(p.approximate).toBe(true);
    expect(p.alternative.kpi.cycleKm).toBeLessThanOrEqual(computeStudio(s).kpi.cycleKm);
    expect(new Set(p.routes.north).size).toBe(16);
  });
  it("includes both scenarios and illustrative units in the export", () => {
    const s = initialState();
    const csv = tourComparisonCsv(
      computeStudio(s),
      routeProposal(s, "arrival").alternative,
      "arrival",
      s.demand,
    );
    expect(csv.trim().split("\r\n")).toHaveLength(9);
    expect(csv).toContain("c.u.");
    expect(csv).toContain("Proposed,arrival");
  });
});
