import { TriangleAlert } from "lucide-react";
import { useSearchParams } from "react-router";
import { ModuleView } from "@/components/metrics/module-view";
import { PageSkeleton, StatePanel } from "@/components/metrics/panels";
import { Button } from "@/components/ui/button";
import { getModule } from "@/data/module";
import { useAsync } from "@/data/use-async";
import { parseRange, type ModuleKey } from "@/lib/metrics";
import { useTitle } from "@/lib/use-title";

export default function ModulePage({ moduleKey, title }: { moduleKey: ModuleKey; title: string }) {
  useTitle(title);
  const [params] = useSearchParams();
  const range = parseRange(params.get("range") ?? undefined);
  const result = useAsync(() => getModule(moduleKey, range), [moduleKey, range.key]);

  if (result.status === "loading") return <PageSkeleton />;
  if (result.status === "error") {
    return (
      <StatePanel icon={TriangleAlert} title="Figures could not be loaded" action={<Button variant="outline" onClick={result.reload}>Try again</Button>}>
        <p>{result.message}</p>
      </StatePanel>
    );
  }
  return <ModuleView data={result.data.data} demo={result.data.demo} />;
}
