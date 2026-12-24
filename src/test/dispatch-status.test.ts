import { describe, expect, it } from "vitest";
import { dispatchStatus, routeLegs } from "@/lib/planner/model";

const depot = { x: 0, y: 0 };
const stops = [
  { id: "a", label: "A1", region: "north" as never, x: 60, y: 0 },
  { id: "b", label: "B1", region: "north" as never, x: 60, y: 60 },
];
// 60 km/h so minutes equal km; 10 min service at each stop.
const legs = routeLegs(depot, "Depot", stops, 60, 10);
const route = { legs, depotLabel: "Depot", totalMin: legs.at(-1)!.arriveMin };

describe("dispatch replay status", () => {
  it("is loading before departure", () => {
    expect(dispatchStatus(route, 5, 10, 20)).toMatchObject({ phase: "loading", stopsDone: 0 });
  });
  it("drives to, then serves, each stop in order", () => {
    expect(dispatchStatus(route, 20 + 30, 10, 20)).toMatchObject({ phase: "en-route", at: "A1" });
    expect(dispatchStatus(route, 20 + 65, 10, 20)).toMatchObject({ phase: "on-site", at: "A1" });
    expect(dispatchStatus(route, 20 + 100, 10, 20)).toMatchObject({ phase: "en-route", at: "B1", stopsDone: 1 });
  });
  it("returns to the depot and finishes at full progress", () => {
    expect(dispatchStatus(route, 20 + 150, 10, 20)).toMatchObject({ phase: "returning", at: "Depot" });
    expect(dispatchStatus(route, 20 + route.totalMin + 1, 10, 20)).toMatchObject({ phase: "back", progress: 1 });
  });
});
