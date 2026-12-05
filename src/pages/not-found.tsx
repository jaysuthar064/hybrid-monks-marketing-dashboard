import { SearchX } from "lucide-react";
import { Link } from "react-router";
import { StatePanel } from "@/components/metrics/panels";
import { Button } from "@/components/ui/button";
import { useTitle } from "@/lib/use-title";

export function NotFoundPage() {
  useTitle("Page not found");
  return (
    <StatePanel
      icon={SearchX}
      title="Page not found"
      action={
        <Button asChild variant="outline">
          <Link to="/">Back to the dashboard</Link>
        </Button>
      }
    >
      <p>This address does not match a page in MarketingHub.</p>
    </StatePanel>
  );
}
