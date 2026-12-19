/**
 * CSV exports of studio results. Pure string builders: the download itself is
 * triggered by the component (see src/lib/download.ts).
 */
import { avgDeliveryMinutes, siteAssignments, type StudioResult } from "./model";

export type CsvCell = string | number;

function cell(v: CsvCell): string {
  const s = typeof v === "number" ? (Number.isFinite(v) ? String(v) : "") : v;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** RFC 4180 style CSV: quoted when a cell holds a comma, quote or line break; CRLF line ends. */
export function toCsv(rows: CsvCell[][]): string {
  return rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

export const round = (n: number, dp = 0) => {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
};

/** One row per market: the warehouse it is assigned to and that warehouse's load. */
export function hubAssignmentCsv(result: StudioResult): string {
  const sites = siteAssignments(result);
  const rows: CsvCell[][] = [
    [
      "Market",
      "Region",
      "Assigned warehouse",
      "Annual demand (units, synthetic)",
      "Straight-line distance to warehouse (schematic km)",
      "Warehouse annual load (units)",
      "Warehouse share of total demand (%)",
    ],
  ];
  for (const r of result.regions) {
    const site = sites.find((s) => s.regions.includes(r.region.id));
    for (const n of r.nodes) {
      rows.push([
        n.node.id,
        r.region.name,
        r.siteLabel,
        round(n.demand),
        round(n.distanceToSite, 1),
        site ? round(site.demand) : "",
        site ? round(site.share * 100, 1) : "",
      ]);
    }
  }
  return toCsv(rows);
}

export function tourComparisonCsv(
  before: StudioResult,
  after: StudioResult,
  goal: string,
  demand: Record<string, number>,
) {
  const rows: CsvCell[][] = [
    [
      "Plan",
      "Goal",
      "Region",
      "Depot",
      "Stop sequence",
      "Straight-line km (schematic)",
      "Round trip minutes",
      "Network demand-weighted arrival (minutes)",
      "Monthly network fleet cost (c.u.)",
      "Unassigned markets",
    ],
  ];
  for (const [name, plan] of [
    ["Current", before],
    ["Proposed", after],
  ] as const) {
    for (const route of plan.routes)
      rows.push([
        name,
        goal,
        route.region.name,
        route.depotLabel,
        route.stops.map((s) => s.id).join(" > "),
        round(route.km, 2),
        round(route.totalMin, 2),
        plan.routes.some((r) => r.stops.some((s) => (demand[s.id] ?? 0) > 0))
          ? round(avgDeliveryMinutes(plan, demand), 2)
          : "",
        round(plan.kpi.monthlyFleetCost, 2),
        plan.unrouted.map((n) => n.id).join(" "),
      ]);
  }
  return toCsv(rows);
}
