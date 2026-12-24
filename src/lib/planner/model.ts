/**
 * Pharma Distribution Planning: every calculation in the studio.
 *
 * Pure functions on synthetic inputs (see data.ts). These are independently
 * chosen textbook models for a learning prototype; they are not a reproduction
 * of any coursework workbook calculation. Distances are straight-line on the
 * schematic coordinates, not road routing.
 */
import {
  CURRENCY_LABEL,
  DEFAULT_DEMAND,
  DEFAULT_PARAMS,
  DEFAULT_ROUTES,
  NODES,
  PRESETS,
  REGIONS,
  type MarketNode,
  type Preset,
  type Params,
  type Point,
  type PresetId,
  type Region,
  type RegionId,
  type WeightMode,
} from "./data";
import { DEFAULT_WAREHOUSE, type WarehouseChoices } from "./content";

export interface StudioState {
  params: Params;
  demand: Record<string, number>;
  routes: Record<RegionId, string[]>;
  weightMode: WeightMode;
  warehouse: WarehouseChoices;
  presetId: PresetId | null;
}

export function initialState(): StudioState {
  return {
    params: { ...DEFAULT_PARAMS },
    demand: { ...DEFAULT_DEMAND },
    routes: {
      north: [...DEFAULT_ROUTES.north],
      west: [...DEFAULT_ROUTES.west],
      east: [...DEFAULT_ROUTES.east],
      south: [...DEFAULT_ROUTES.south],
    },
    weightMode: "demand",
    warehouse: { ...DEFAULT_WAREHOUSE },
    presetId: "baseline",
  };
}

/** Straight-line (Euclidean) distance on the schematic coordinates, in approx. km. */
export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Centre of gravity: x* = Σ(w·x) / Σw, y* = Σ(w·y) / Σw.
 * Falls back to equal weights when every weight is zero. Returns null for no points.
 */
export function centerOfGravity(points: { x: number; y: number; w: number }[]): Point | null {
  if (points.length === 0) return null;
  const total = points.reduce((s, p) => s + Math.max(0, p.w), 0);
  const ws = total > 0 ? points.map((p) => Math.max(0, p.w)) : points.map(() => 1);
  const sum = ws.reduce((s, w) => s + w, 0);
  return {
    x: points.reduce((s, p, i) => s + p.x * (ws[i] ?? 0), 0) / sum,
    y: points.reduce((s, p, i) => s + p.y * (ws[i] ?? 0), 0) / sum,
  };
}

/** Inverse standard normal CDF (Acklam's rational approximation, about 1e-9 accuracy). */
export function zScore(serviceLevelPct: number): number {
  const p = Math.min(0.9999, Math.max(0.5, serviceLevelPct / 100));
  const a = [
    -39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716,
    2.506628277459239,
  ] as const;
  const b = [
    -54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972,
    -13.28068155288572,
  ] as const;
  const c = [
    -0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734,
    4.374664141464968, 2.938163982698783,
  ] as const;
  const d = [
    0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416,
  ] as const;
  const high = 1 - 0.02425;
  if (p <= high) {
    const q = p - 0.5;
    const r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  }
  const q = Math.sqrt(-2 * Math.log(1 - p));
  return (
    -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

/**
 * Safety stock with demand and lead-time variability (textbook form):
 *   SS = z × √(L × σd² + d² × σL²)
 */
export function safetyStock(
  z: number,
  d: number,
  sigmaD: number,
  L: number,
  sigmaL: number,
): number {
  return z * Math.sqrt(L * sigmaD * sigmaD + d * d * sigmaL * sigmaL);
}

export interface NodeResult {
  node: MarketNode;
  demand: number;
  distanceToSite: number;
}

export interface RegionResult {
  region: Region;
  nodes: NodeResult[];
  annualDemand: number;
  cog: Point;
  site: Point;
  siteLabel: string;
  avgDistance: number;
  dailyDemand: number;
  dailySigma: number;
  safetyStock: number;
  reorderPoint: number;
}

export interface Leg {
  from: string;
  to: string;
  km: number;
  driveMin: number;
  /** Elapsed minutes from depot departure on arrival at "to". */
  arriveMin: number;
}

export interface RouteResult {
  region: Region;
  depot: Point;
  depotLabel: string;
  stops: MarketNode[];
  legs: Leg[];
  km: number;
  driveMin: number;
  serviceMin: number;
  totalMin: number;
}

export function routeLegs(
  depot: Point,
  depotLabel: string,
  stops: MarketNode[],
  speedKmh: number,
  serviceMinutes: number,
): Leg[] {
  if (stops.length === 0) return [];
  const path: { label: string; p: Point; stop: boolean }[] = [
    { label: depotLabel, p: depot, stop: false },
    ...stops.map((s) => ({ label: s.label, p: s as Point, stop: true })),
    { label: depotLabel, p: depot, stop: false },
  ];
  const legs: Leg[] = [];
  let clock = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    const km = distance(a.p, b.p);
    const driveMin = speedKmh > 0 ? (km / speedKmh) * 60 : 0;
    clock += driveMin;
    legs.push({ from: a.label, to: b.label, km, driveMin, arriveMin: clock });
    if (b.stop) clock += serviceMinutes;
  }
  return legs;
}

export interface FleetItem {
  key: "fuel" | "maintenance" | "tyres" | "lease" | "insurance" | "inspection";
  label: string;
  basis: string;
  value: number;
}

export interface FleetResult {
  vehicles: number;
  monthlyKm: number;
  items: FleetItem[];
  variable: number;
  fixed: number;
  total: number;
  costPerKm: number;
}

/**
 * Monthly illustrative fleet cost:
 *   monthly km  = Σ route km × runs per month
 *   fuel        = monthly km × litres/100 km ÷ 100 × fuel price
 *   maintenance = monthly km × rate;  tyres = monthly km × rate
 *   lease, insurance = vehicles × monthly rate;  inspection = vehicles × annual rate ÷ 12
 */
export function fleetCost(cycleKm: number, vehicles: number, p: Params): FleetResult {
  const monthlyKm = cycleKm * p.runsPerMonth;
  const items: FleetItem[] = [
    {
      key: "fuel",
      label: "Fuel",
      basis: "per km driven",
      value: (monthlyKm * p.fuelUse * p.fuelPrice) / 100,
    },
    {
      key: "maintenance",
      label: "Maintenance",
      basis: "per km driven",
      value: monthlyKm * p.maintenance,
    },
    { key: "tyres", label: "Tyres", basis: "per km driven", value: monthlyKm * p.tyres },
    { key: "lease", label: "Vehicle lease", basis: "per vehicle", value: vehicles * p.lease },
    { key: "insurance", label: "Insurance", basis: "per vehicle", value: vehicles * p.insurance },
    {
      key: "inspection",
      label: "Inspection",
      basis: "per vehicle",
      value: (vehicles * p.inspection) / 12,
    },
  ];
  const variable = items.slice(0, 3).reduce((s, i) => s + i.value, 0);
  const fixed = items.slice(3).reduce((s, i) => s + i.value, 0);
  const total = variable + fixed;
  return {
    vehicles,
    monthlyKm,
    items,
    variable,
    fixed,
    total,
    costPerKm: monthlyKm > 0 ? total / monthlyKm : 0,
  };
}

export interface Kpis {
  annualDemand: number;
  warehouses: number;
  safetyStock: number;
  avgDistance: number;
  cycleKm: number;
  monthlyKm: number;
  monthlyFleetCost: number;
  costPerKm: number;
}

export interface StudioResult {
  z: number;
  regions: RegionResult[];
  central: Point;
  sites: { label: string; point: Point; regions: RegionId[] }[];
  inventory: {
    regionalSafetyStock: number;
    pooledDaily: number;
    pooledSigma: number;
    pooledSafetyStock: number;
    heldSafetyStock: number;
  };
  routes: RouteResult[];
  unrouted: MarketNode[];
  fleet: FleetResult;
  kpi: Kpis;
}

export const CENTRAL_LABEL = "Central warehouse";

export function siteLabelFor(region: Region) {
  return `Warehouse ${region.code}`;
}

export function computeStudio(state: StudioState): StudioResult {
  const { params: p, demand, weightMode } = state;
  const z = zScore(p.serviceLevel);
  const q = (id: string) => Math.max(0, demand[id] ?? 0);
  const w = (id: string) => (weightMode === "equal" ? 1 : q(id));

  const central = centerOfGravity(NODES.map((n) => ({ x: n.x, y: n.y, w: w(n.id) }))) ?? {
    x: 0,
    y: 0,
  };
  const consolidated = p.hubMode === "consolidated";

  const regions: RegionResult[] = REGIONS.map((region) => {
    const members = NODES.filter((n) => n.region === region.id);
    const cog = centerOfGravity(members.map((n) => ({ x: n.x, y: n.y, w: w(n.id) }))) ?? central;
    const site = consolidated ? central : cog;
    const nodes = members.map((node) => ({
      node,
      demand: q(node.id),
      distanceToSite: distance(node, site),
    }));
    const annualDemand = nodes.reduce((s, n) => s + n.demand, 0);
    const avgDistance =
      annualDemand > 0
        ? nodes.reduce((s, n) => s + n.demand * n.distanceToSite, 0) / annualDemand
        : 0;
    const dailyDemand = p.workingDays > 0 ? annualDemand / p.workingDays : 0;
    const dailySigma = dailyDemand * p.cv;
    const ss = safetyStock(z, dailyDemand, dailySigma, p.leadTimeDays, p.leadTimeSdDays);
    return {
      region,
      nodes,
      annualDemand,
      cog,
      site,
      siteLabel: consolidated ? CENTRAL_LABEL : siteLabelFor(region),
      avgDistance,
      dailyDemand,
      dailySigma,
      safetyStock: ss,
      reorderPoint: dailyDemand * p.leadTimeDays + ss,
    };
  });

  const regionalSafetyStock = regions.reduce((s, r) => s + r.safetyStock, 0);
  const pooledDaily = regions.reduce((s, r) => s + r.dailyDemand, 0);
  const pooledSigma = Math.sqrt(regions.reduce((s, r) => s + r.dailySigma * r.dailySigma, 0));
  const pooledSafetyStock = safetyStock(
    z,
    pooledDaily,
    pooledSigma,
    p.leadTimeDays,
    p.leadTimeSdDays,
  );

  const sites = consolidated
    ? [{ label: CENTRAL_LABEL, point: central, regions: REGIONS.map((r) => r.id) }]
    : regions.map((r) => ({ label: r.siteLabel, point: r.site, regions: [r.region.id] }));

  const byId = new Map(NODES.map((n) => [n.id, n]));
  const routed = new Set<string>();
  const routes: RouteResult[] = regions.map((r) => {
    const stops = (state.routes[r.region.id] ?? [])
      .map((id) => byId.get(id))
      .filter((n): n is MarketNode => n !== undefined);
    stops.forEach((s) => routed.add(s.id));
    const legs = routeLegs(r.site, r.siteLabel, stops, p.speedKmh, p.serviceMinutes);
    const km = legs.reduce((s, l) => s + l.km, 0);
    const driveMin = legs.reduce((s, l) => s + l.driveMin, 0);
    const serviceMin = stops.length * p.serviceMinutes;
    return {
      region: r.region,
      depot: r.site,
      depotLabel: r.siteLabel,
      stops,
      legs,
      km,
      driveMin,
      serviceMin,
      totalMin: driveMin + serviceMin,
    };
  });
  const unrouted = NODES.filter((n) => !routed.has(n.id));

  const cycleKm = routes.reduce((s, r) => s + r.km, 0);
  const vehicles = routes.filter((r) => r.stops.length > 0).length;
  const fleet = fleetCost(cycleKm, vehicles, p);

  const annualDemand = regions.reduce((s, r) => s + r.annualDemand, 0);
  const heldSafetyStock = consolidated ? pooledSafetyStock : regionalSafetyStock;

  return {
    z,
    regions,
    central,
    sites,
    inventory: {
      regionalSafetyStock,
      pooledDaily,
      pooledSigma,
      pooledSafetyStock,
      heldSafetyStock,
    },
    routes,
    unrouted,
    fleet,
    kpi: {
      annualDemand,
      warehouses: sites.length,
      safetyStock: heldSafetyStock,
      avgDistance:
        annualDemand > 0
          ? regions.reduce((s, r) => s + r.avgDistance * r.annualDemand, 0) / annualDemand
          : 0,
      cycleKm,
      monthlyKm: fleet.monthlyKm,
      monthlyFleetCost: fleet.total,
      costPerKm: fleet.costPerKm,
    },
  };
}

/** KPIs for every preset, keeping the current demand, routes, weighting and warehouse choices. */
export function comparePresets(state: StudioState): { preset: Preset; kpi: Kpis }[] {
  return PRESETS.map((preset) => ({
    preset,
    kpi: computeStudio({ ...state, params: { ...preset.params } }).kpi,
  }));
}

/* ---------- Warehouse assignments, saved scenarios and key takeaway ---------- */

export interface SiteAssignment {
  label: string;
  regions: RegionId[];
  /** Market codes served by this site. */
  markets: string[];
  /** Annual demand assigned to the site (units). */
  demand: number;
  /** Share of total annual demand, 0 to 1. */
  share: number;
  /** Demand-weighted straight-line distance from its markets to the site (km). */
  avgDistance: number;
}

/** Which markets each warehouse site serves, and the load that puts on it. */
export function siteAssignments(result: StudioResult): SiteAssignment[] {
  const total = result.kpi.annualDemand;
  return result.sites.map((site) => {
    const nodes = result.regions
      .filter((r) => site.regions.includes(r.region.id))
      .flatMap((r) => r.nodes);
    const demand = nodes.reduce((s, n) => s + n.demand, 0);
    return {
      label: site.label,
      regions: site.regions,
      markets: nodes.map((n) => n.node.id),
      demand,
      share: total > 0 ? demand / total : 0,
      avgDistance:
        demand > 0 ? nodes.reduce((s, n) => s + n.demand * n.distanceToSite, 0) / demand : 0,
    };
  });
}

/**
 * Average delivery time to a market: demand-weighted elapsed minutes from warehouse
 * departure to arrival at each routed market (straight-line drive + earlier service time).
 */
export function avgDeliveryMinutes(result: StudioResult, demand: Record<string, number>): number {
  let weight = 0;
  let sum = 0;
  for (const route of result.routes) {
    route.stops.forEach((stop, i) => {
      const leg = route.legs[i];
      if (!leg) return;
      const q = Math.max(0, demand[stop.id] ?? 0);
      weight += q;
      sum += q * leg.arriveMin;
    });
  }
  return weight > 0 ? sum / weight : 0;
}

export interface ScenarioMetrics {
  annualDemand: number;
  monthlyFleetCost: number;
  avgDeliveryMin: number;
  leadTimeDays: number;
  safetyStock: number;
  cycleKm: number;
  monthlyKm: number;
  sites: SiteAssignment[];
}

/** The figures a saved scenario is compared on. */
export function scenarioMetrics(state: StudioState): ScenarioMetrics {
  const r = computeStudio(state);
  return {
    annualDemand: r.kpi.annualDemand,
    monthlyFleetCost: r.kpi.monthlyFleetCost,
    avgDeliveryMin: avgDeliveryMinutes(r, state.demand),
    leadTimeDays: state.params.leadTimeDays,
    safetyStock: r.kpi.safetyStock,
    cycleKm: r.kpi.cycleKm,
    monthlyKm: r.kpi.monthlyKm,
    sites: siteAssignments(r),
  };
}

export interface Delta {
  /** b − a, treating a missing value as 0. */
  delta: number;
  /** Percentage change from a, or null when a is missing or zero. */
  pct: number | null;
  changed: boolean;
}

/** Difference of scenario B against scenario A for one figure. */
export function scenarioDelta(a: number | null, b: number | null): Delta {
  const av = a ?? 0;
  const bv = b ?? 0;
  const delta = bv - av;
  const changed =
    (a === null) !== (b === null) ||
    Math.abs(delta) > 1e-6 * Math.max(1, Math.abs(av), Math.abs(bv));
  return {
    delta,
    pct: a !== null && b !== null && Math.abs(a) > 1e-9 ? (delta / a) * 100 : null,
    changed,
  };
}

/** Per-site loads of two scenarios side by side; a site missing from one side is null. */
export function compareSiteLoads(a: SiteAssignment[], b: SiteAssignment[]) {
  const labels = [...a.map((s) => s.label), ...b.map((s) => s.label)].filter(
    (l, i, all) => all.indexOf(l) === i,
  );
  return labels.map((label) => {
    const sa = a.find((s) => s.label === label) ?? null;
    const sb = b.find((s) => s.label === label) ?? null;
    return {
      label,
      a: sa,
      b: sb,
      delta: scenarioDelta(sa ? sa.demand : null, sb ? sb.demand : null),
    };
  });
}

export interface Takeaway {
  /** Most loaded site, or null when there is no demand. */
  topSite: SiteAssignment | null;
  siteCount: number;
  /** Largest fleet cost line, or null when there is no fleet cost. */
  topCost: FleetItem | null;
  /** Share of the monthly fleet total, 0 to 1. */
  topCostShare: number;
  /** Share of the fleet total from per-km lines (fuel, maintenance, tyres), 0 to 1. */
  distanceShare: number;
}

/** Inputs for the one-line takeaway under the scorecard: busiest site and biggest cost driver. */
export function keyTakeaway(result: StudioResult): Takeaway {
  const sites = siteAssignments(result);
  const top = sites.reduce<SiteAssignment | null>(
    (best, s) => (best === null || s.demand > best.demand ? s : best),
    null,
  );
  const f = result.fleet;
  const topCost =
    f.total > 0
      ? f.items.reduce<FleetItem | null>(
          (best, i) => (best === null || i.value > best.value ? i : best),
          null,
        )
      : null;
  return {
    topSite: top && top.demand > 0 ? top : null,
    siteCount: sites.length,
    topCost,
    topCostShare: topCost && f.total > 0 ? topCost.value / f.total : 0,
    distanceShare: f.total > 0 ? f.variable / f.total : 0,
  };
}

/* ---------- Route editing (pure helpers) ---------- */

export function moveStop(list: string[], index: number, delta: -1 | 1): string[] {
  const j = index + delta;
  if (index < 0 || index >= list.length || j < 0 || j >= list.length) return list;
  const next = [...list];
  const a = next[index]!;
  next[index] = next[j]!;
  next[j] = a;
  return next;
}

/** Nearest-neighbour ordering from the depot: a simple construction heuristic, not an optimum. */
export function nearestNeighbourOrder(depot: Point, ids: string[]): string[] {
  const byId = new Map(NODES.map((n) => [n.id, n]));
  const left = ids.filter((id) => byId.has(id));
  const out: string[] = [];
  let at: Point = depot;
  while (left.length > 0) {
    let best = 0;
    let bestD = Infinity;
    left.forEach((id, i) => {
      const d = distance(at, byId.get(id)!);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    const [id] = left.splice(best, 1);
    if (id === undefined) break;
    out.push(id);
    at = byId.get(id)!;
  }
  return out;
}

/* ---------- Formatting ---------- */

const intFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const oneDp = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
});
const twoDp = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

export const fmt = {
  int: (n: number) => intFmt.format(Math.round(n)),
  dp1: (n: number) => oneDp.format(n),
  dp2: (n: number) => twoDp.format(n),
  money: (n: number) => `${intFmt.format(Math.round(n))} ${CURRENCY_LABEL}`,
  money2: (n: number) => `${twoDp.format(n)} ${CURRENCY_LABEL}`,
  duration: (min: number) => {
    const m = Math.round(min);
    const h = Math.floor(m / 60);
    const r = m % 60;
    return h > 0 ? `${h} h ${String(r).padStart(2, "0")} min` : `${r} min`;
  },
};

export type Goal = "distance" | "arrival";

// Keep depots and stop membership fixed. Compare every ordering on the
// default four-stop tours. Bound work for user-built tours by reversing
// segments until there is no further improvement or 16 passes have run.
export function routeProposal(state: StudioState, goal: Goal) {
  const current = computeStudio(state);
  const routes = { ...state.routes };
  const { speedKmh, serviceMinutes } = state.params;
  for (const route of current.routes) {
    function score(stops: MarketNode[]) {
      const legs = routeLegs(route.depot, route.depotLabel, stops, speedKmh, serviceMinutes);
      const km = legs.reduce((s, l) => s + l.km, 0);
      const arrival = stops.reduce(
        (s, n, i) => s + Math.max(0, state.demand[n.id] ?? 0) * legs[i]!.arriveMin,
        0,
      );
      return goal === "distance" ? ([km, arrival] as const) : ([arrival, km] as const);
    }
    let best = route.stops;
    let rank = score(best);
    function consider(stops: MarketNode[]) {
      const next = score(stops);
      if (
        next[0] < rank[0] - 1e-7 ||
        (Math.abs(next[0] - rank[0]) < 1e-7 && next[1] < rank[1] - 1e-7)
      ) {
        best = stops;
        rank = next;
      }
    }
    function enumerate(prefix: MarketNode[], remaining: MarketNode[]) {
      if (!remaining.length) consider(prefix);
      else
        remaining.forEach((stop, i) =>
          enumerate(
            [...prefix, stop],
            remaining.filter((_, j) => j !== i),
          ),
        );
    }
    if (best.length <= 6) enumerate([], best);
    else
      for (let pass = 0; pass < 16; pass++) {
        const start = best;
        for (let i = 0; i < start.length; i++)
          for (let j = i + 2; j <= start.length; j++)
            consider([...start.slice(0, i), ...start.slice(i, j).reverse(), ...start.slice(j)]);
        if (best === start) break;
      }
    routes[route.region.id] = best.map((n) => n.id);
  }
  const alternative = computeStudio({ ...state, routes });
  const changed = current.routes.filter((r) =>
    routes[r.region.id].some((id, i) => r.stops[i]?.id !== id),
  ).length;
  const arrival = (result: StudioResult) =>
    result.routes.some((r) => r.stops.some((s) => (state.demand[s.id] ?? 0) > 0))
      ? avgDeliveryMinutes(result, state.demand)
      : null;
  return {
    routes,
    alternative,
    changed,
    now: arrival(current),
    after: arrival(alternative),
    approximate: current.routes.some((r) => r.stops.length > 6),
  };
}

export type DispatchPhase = "loading" | "en-route" | "on-site" | "returning" | "back";

export interface DispatchStatus {
  phase: DispatchPhase;
  /** Label of the stop being driven to or served; the depot when returning. */
  at: string;
  stopsDone: number;
  /** Share of the route's total time elapsed, 0 to 1. */
  progress: number;
}

/**
 * Where one planned route would be after `elapsedMin` minutes, for the
 * illustrative dispatch replay. Uses the same legs as the studio, with
 * `loadMin` of loading before departure. Display only: no figure here
 * feeds back into the plan.
 */
export function dispatchStatus(
  route: Pick<RouteResult, "legs" | "depotLabel" | "totalMin">,
  elapsedMin: number,
  serviceMinutes: number,
  loadMin = 0,
): DispatchStatus {
  const legs = route.legs;
  const span = loadMin + route.totalMin;
  const progress = span > 0 ? Math.min(1, Math.max(0, elapsedMin / span)) : 1;
  if (legs.length === 0) return { phase: "back", at: route.depotLabel, stopsDone: 0, progress: 1 };
  if (elapsedMin < loadMin) return { phase: "loading", at: legs[0]!.to, stopsDone: 0, progress };
  const t = elapsedMin - loadMin;
  for (let i = 0; i < legs.length; i++) {
    const leg = legs[i]!;
    const last = i === legs.length - 1;
    if (t < leg.arriveMin)
      return { phase: last ? "returning" : "en-route", at: leg.to, stopsDone: i, progress };
    if (!last && t < leg.arriveMin + serviceMinutes)
      return { phase: "on-site", at: leg.to, stopsDone: i, progress };
  }
  return { phase: "back", at: route.depotLabel, stopsDone: legs.length - 1, progress: 1 };
}
