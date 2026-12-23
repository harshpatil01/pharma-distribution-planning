import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { Planner } from "@/components/planner/Planner";
import { isModuleId } from "@/components/planner/studio-types";

const TITLE = "Pharma Distribution · Pharmaceutical Distribution Planning";
const DESCRIPTION =
  "A supply-chain planning studio on fully synthetic data: zoning, safety stock, route sequences, fleet cost, warehouse options, a mock order flow and a live scorecard. An independent 2026 rebuild informed by SRH University coursework.";

// Selected studio module lives in the URL (?module=inventory) so a view can be shared.
// Hand-written validator: the project uses zod 4, which the zod adapter does not support.
type Search = { module?: string };
function validateSearch(search: Record<string, unknown>): Search {
  const m = search["module"];
  return typeof m === "string" ? { module: m } : {};
}

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch,
  search: { middlewares: [stripSearchParams({ module: "network" })] },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "twitter:title", content: "Pharma Distribution" },
      { property: "og:title", content: "Pharma Distribution" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { module } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <Planner
      module={module && isModuleId(module) ? module : "network"}
      onModuleChange={(m) =>
        navigate({ search: (prev) => ({ ...prev, module: m }), replace: true, resetScroll: false })
      }
    />
  );
}
