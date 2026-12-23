# Pharma Distribution

**Pharmaceutical Distribution Planning**

*Poland regional distribution network · interactive rebuild of an SRH University university project (May–Jun 2024)*

Excel-style distribution plan for a pharmaceutical network in Poland: city-level demand, regional warehouses, delivery routes, transport lead times, operating costs and safety stock.

An interactive supply-chain planning studio on synthetic data. Seven linked modules show how zoning, inventory, delivery routes, fleet costs, warehouse processes and order flow connect, and how each assumption moves the numbers.

> **Learning prototype · synthetic data · independent 2026 rebuild of SRH University coursework (May–Jun 2024) · built with Lovable and AI assistance.** Every market, demand figure, position, cost, lead time and result is invented; the distributor is fictional and the map is schematic. Limitations are listed once, under [Limitations](#limitations).

**Live demo:** [pharma-distribution-planning.lovable.app](https://pharma-distribution-planning.lovable.app)

**Code:** [github.com/harshpatil01/pharma-distribution-planning](https://github.com/harshpatil01/pharma-distribution-planning)

**Built by** Harsh Patil · [LinkedIn](https://linkedin.com/in/harshpatil05) · [GitHub](https://github.com/harshpatil01)

## At a glance (for recruiters)

- **What it is:** a browser-based learning prototype that turns spreadsheet-style supply-chain reasoning into seven linked, explorable modules.
- **What it shows:** zoning and centre-of-gravity sites, safety stock, route sequencing, fleet cost categories, warehouse process trade-offs, a mock order flow and a live KPI scorecard with scenario presets.
- **Try it in a minute:** save the current settings as Scenario A, apply a preset, save Scenario B and compare them side by side with the differences highlighted; read the live key takeaway; download the warehouse assignments or the KPI table as CSV.
- **Skills shown:** spreadsheet-style modelling, supply-chain network reasoning, scenario analysis, and transparent, tested formulas with stated assumptions.
- **What it is not:** employment or professional supply-chain planning experience. It makes no claim of business impact.

## Context: source themes and this prototype

**Origin.** University coursework at SRH University, May–June 2024, completed in a coursework context.

**Course framework (lecture slides).** Themes from the course project framework, and where each appears in this prototype:

| Course framework theme | In this independent prototype |
| --- | --- |
| Company and strategy context | A fictional distributor and a summarised project question |
| Zoning concept | Network & zoning: four synthetic planning regions |
| Regional warehouse definition | Network & zoning: centre-of-gravity sites, or one central site |
| Inventory planning | Inventory: textbook safety stock and reorder point |
| Distribution planning | Distribution: editable stop sequences; Fleet cost module |
| Warehousing and packaging | Warehouse & packaging: qualitative process options |
| IT and ordering systems | IT & order flow: conceptual mock-up |
| KPIs | KPI & scenarios: live scorecard and comparison |
| Summary and literature | Formulas, assumptions and limitations; no literature reproduced |

**Project workbook themes.** The project-specific workbooks reviewed cover four regional demand and inventory schedules, delivery sequences with lead-time calculations, fleet operating-cost categories and safety-stock calculations. They are summarised here at theme level only.

**Boundaries.** This 2026 rebuild is an independent, simplified learning prototype by Harsh Patil, made with Lovable and AI assistance. It uses textbook heuristics chosen for the rebuild and invented data. It does **not** recreate the original route plans, workbook calculations, cost figures or conclusions. No source file, workbook, case, slide, value, route sequence, formula, result, city name or company name is uploaded, quoted or reproduced.

**Planning question:** How can a regional distributor assign market demand to regional warehouses while balancing delivery distance, illustrative operating cost, lead time and safety stock?

## Comparing delivery routes

**University Project (SRH University) · May–Jun 2024. Rebuilt as an interactive demo in 2026** with Lovable and Codex assistance. The route comparison is an independent extension.

Choose **Shorter routes** or **Earlier deliveries**. Switch the map to **Proposed**, inspect the stop sequences, then export both plans or apply one to the seven linked modules. Undo is available until the next model edit. Each route keeps the same depot and markets. Unassigned markets remain excluded.

On the synthetic starting network, the shorter plan covers 2,311.8 straight-line km per run and averages 256.0 minutes to delivery. Prioritising earlier arrivals covers 2,322.2 km and averages 221.1 minutes. These are illustrative model outputs. The two objectives favour different stop sequences.

The comparison checks all orders of up to six stops per route. Longer routes use up to 16 rounds of segment reversals, with no optimality guarantee. For ties, the other objective breaks the tie. Arrival time uses annual demand as a weight, counts service at previous stops, and excludes the return to the depot. Distance and fleet costs include the return leg. The export repeats network totals on each row, so do not sum them.

The schematic animation follows the selected plan, supports pause and respects reduced motion.

## Modules and how the interactions work

All modules read from one shared state, so a change anywhere updates every other module and the scorecard. The open module is kept in the URL (`?module=inventory`), so a view can be shared.

1. **Network & zoning.** Sixteen invented markets (N1–N4, W1–W4, E1–E4, S1–S4) sit in four synthetic regions on a schematic outline. You can edit each market's annual demand, switch between demand-weighted and equal centre-of-gravity weighting, and choose four regional warehouses or one central warehouse. Sites move live on the map. A warehouse assignments table shows which markets each site serves, its annual load, share of demand and average straight-line distance; **Download results (CSV)** exports one row per market.
2. **Inventory.** A live safety-stock calculator with editable service level (any value from 50 to 99.9%, plus quick buttons), working days, demand variability, average lead time and lead-time variability. It shows the formula with live numbers, per-region results, and the pooled stock for a single central warehouse. The model is an independently chosen textbook one, not a reproduction of the source workbook calculation.
3. **Distribution.** A route-sequence explorer per region. You can reorder stops with accessible up and down buttons, remove a stop, add any market not yet on a route, apply a nearest-neighbour ordering or reset the route. Straight-line segment distances and illustrative elapsed time recalculate. There is no road routing and there are no real travel times.
4. **Fleet cost.** An editable monthly breakdown covering fuel, vehicle lease, insurance, inspection, maintenance and tyres, plus route runs per month. Distance comes from the Distribution routes. All rates are invented; the model does not recreate the original cost calculation.
5. **Warehouse & packaging.** A process-flow explorer covering receiving, inspection, put-away and storage, picking, packing and dispatch. Each stage has three selectable textbook options with strengths and trade-offs. It is qualitative and makes no claims about any real facility design.
6. **IT & order flow.** A conceptual order-to-dispatch mock-up you step through with Back, Next and Restart. It reads live values from the other modules: allocated warehouse, reorder point, the chosen picking and packing options, and the stop position on a route. It is not a connected WMS or ERP and not a deployed workflow.
7. **KPI & scenarios.** A live scorecard showing total synthetic demand, warehouse sites, average distance, safety stock, route distance, monthly route km, monthly fleet cost and cost per km, plus a comparison table across presets. The presets are **Baseline**, **Service priority** (99% service level, 26 runs a month), **Network consolidation** (one central warehouse) and **Fuel-cost stress** (+50% fuel price). Presets set assumptions only and keep your demand, routes and warehouse choices.
   - **Key takeaway.** A live sentence under the scorecard names the most loaded warehouse (and its share of demand) and the largest fleet cost line (and its share of the monthly total).
   - **Scenario A vs B.** "Save as Scenario A" and "Save as Scenario B" (in the preset bar and in this module) store full copies of the studio. A side-by-side table compares settings, total monthly fleet cost, average delivery time, replenishment lead time, safety stock, route km and the load on each warehouse, with each difference (B − A, and % of A) highlighted. Until B is saved, A is compared with the current settings. Either scenario can be loaded back into the studio.
   - **Download results (CSV).** Exports the KPI table for the current settings, every preset and any saved scenarios.
   - The scorecard shows no business impact, accuracy, on-time delivery or adoption metrics.

## What is synthetic

Everything. Market labels are neutral codes, positions are invented schematic coordinates, and demand values are invented round numbers. Rates, speeds, lead times, the distributor ("Kestrel Regional Distribution") and the warehouse sites are all fictional. The Poland outline is a simplified schematic, not a survey border. Costs are in illustrative currency units (c.u.), not a real currency.

## Formulas and assumptions

- **Centre of gravity:** `x* = Σ(w·x) ÷ Σw`, `y* = Σ(w·y) ÷ Σw`, where `w` = annual demand (or 1 with equal weights).
- **Distance:** `√((x₁ − x₂)² + (y₁ − y₂)²)` on schematic km (straight-line).
- **Safety stock:** `d = annual demand ÷ working days`, `σd = d × CV`, `SS = z × √(L × σd² + d² × σL²)`, `ROP = d × L + SS`. `z` is the inverse standard normal of the service level (95% → 1.6449, 99% → 2.3263).
- **Pooling (central warehouse):** `σd pooled = √(Σ regional σd²)`, assuming independent regional demand.
- **Route time:** `drive = km ÷ speed × 60`; elapsed time on arrival = Σ drive + service time at earlier stops.
- **Nearest-neighbour order:** always visit the closest unvisited stop next (a construction heuristic, not an optimum).
- **Average delivery time:** `Σ(market demand × elapsed minutes on arrival) ÷ Σ demand` over every routed market.
- **Scenario difference:** `B − A`, and `(B − A) ÷ A × 100%`; site load share = site annual demand ÷ total demand.
- **Fleet cost (monthly):** `monthly km = Σ route km × runs`; `fuel = km × L/100 km ÷ 100 × price`; `maintenance = km × rate`; `tyres = km × rate`; `lease, insurance = vehicles × monthly rate`; `inspection = vehicles × annual rate ÷ 12`.

The model also assumes:
- One service level, CV, lead time and lead-time variability for every region.
- Unlimited warehouse capacity.
- One dedicated vehicle per route with stops, with every route running the same number of times a month.
- A flat speed and service time, with no time windows or traffic.
- No driver wages, tolls, depreciation or overheads.

## How to run

```sh
bun install    # or npm install
bun run dev    # or npm run dev
bun run test   # model tests (vitest)
```

Then open the local URL the dev server prints.

## Stack

TanStack Start (React 19, TypeScript, Vite), Tailwind CSS v4, shadcn/ui primitives (Radix Tabs) and lucide-react icons. All calculations run in the browser; there is no backend and no external data.

## Project structure

```text
src/
  lib/planner/
    data.ts                 Synthetic regions, markets, outline, defaults, presets
    model.ts                Every calculation as pure functions
    content.ts              Warehouse options, framework mapping (qualitative copy)
    export.ts               CSV builders (warehouse assignments)
  lib/download.ts           Browser file download helper
  components/planner/
    Planner.tsx             Page layout and the single shared studio state
    Studio.tsx              Presets, live scorecard and module tabs
    NetworkModule.tsx       1. Network & zoning
    InventoryModule.tsx     2. Inventory
    DistributionModule.tsx  3. Distribution
    FleetModule.tsx         4. Fleet cost
    WarehouseModule.tsx     5. Warehouse & packaging
    OrderFlowModule.tsx     6. IT & order flow
    KpiModule.tsx           7. KPI & scenarios, key takeaway, KPI CSV
    ScenarioCompare.tsx     Scenario A / B save controls and comparison table
    SchematicMap.tsx        Schematic SVG map
    ModelPulse.tsx          Illustrative looping route animation in the header
    Intro.tsx               Top banner, header, route comparison, coursework context
    Method.tsx              Formulas and limitations, footer
  routes/index.tsx          Single page route (?module= search param)
  test/planner-model.test.ts
  test/planner-scenarios.test.ts  Scenario comparison, key takeaway and CSV tests
```

## Limitations

- All inputs are synthetic; results say nothing about any real network, market or company.
- Geography is schematic. Distances are straight-line estimates, not road distances, and elapsed times are illustrations, not travel-time estimates.
- Centre of gravity and nearest-neighbour ordering are educational heuristics, not facility-location or vehicle-routing optimisers.
- Fleet cost is a simplified monthly proxy with invented rates; it does not recreate the original cost calculation.
- The safety-stock model is a single textbook form, with independent regional demand assumed when pooling.
- The warehouse and order-flow modules are qualitative and conceptual; they model no capacity, throughput, stock on hand or real systems.
- The formal assignment brief, final student presentation, original project title, exact company and final conclusions were not located, so none is claimed.

## What this prototype demonstrates

These notes describe what the current prototype visibly does. They are not personal experiences or conclusions from the original coursework.

- **Planning assumptions are explicit.** Every input (demand, service level, working days, demand variability, lead times, route stops and fleet cost rates) is an editable, labelled synthetic value, and the formulas behind each result are shown in the app and listed above.
- **Service level and lead-time variation stay visible in safety stock.** The Inventory module shows the z value, demand variability and both average lead time and lead-time variability as separate terms, so changing any one of them visibly changes the regional safety-stock results.
- **Heuristic location estimates are distinguished from optimisation.** Centre-of-gravity sites and nearest-neighbour route ordering are labelled as educational heuristics, and distances as straight-line estimates, not as facility-location or vehicle-routing optimisation.
- **One shared synthetic scenario drives consistent views.** A single scenario state feeds every module and the KPI scorecard, so a demand edit, route change or preset updates the related figures everywhere at once.

The 2026 rebuild was made independently by Harsh Patil with Lovable and AI assistance, informed by SRH University coursework themes.

## License

MIT License © 2026 Harsh Patil. The licence covers this independent rebuild only, not any course content. See [LICENSE](./LICENSE).
