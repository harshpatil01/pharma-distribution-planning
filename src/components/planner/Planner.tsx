import { useMemo, useState } from "react";
import { computeStudio, initialState, type StudioState } from "@/lib/planner/model";
import { Footer, Method } from "./Method";
import { ContextSection, Intro, NoticeBar } from "./Intro";
import { Studio } from "./Studio";
import type { ModuleId, SavedScenarios } from "./studio-types";

export function Planner({
  module,
  onModuleChange,
}: {
  module: ModuleId;
  onModuleChange: (m: ModuleId) => void;
}) {
  const [state, setState] = useState<StudioState>(initialState);
  const [scenarios, setScenarios] = useState<SavedScenarios>({});
  const result = useMemo(() => computeStudio(state), [state]);
  const openModule = (m: ModuleId) => {
    onModuleChange(m);
    document.getElementById("studio-tabs")?.scrollIntoView({ block: "start" });
  };
  return (
    <div className="min-h-screen bg-background">
      <NoticeBar />
      <Intro state={state} setState={setState} result={result} onOpenModule={openModule} />
      <main>
        <Studio
          module={module}
          onModuleChange={onModuleChange}
          state={state}
          setState={setState}
          result={result}
          scenarios={scenarios}
          setScenarios={setScenarios}
        />
        <ContextSection onOpenModule={openModule} />
        <Method state={state} result={result} />
      </main>
      <Footer />
    </div>
  );
}
