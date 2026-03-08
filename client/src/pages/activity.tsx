import { useQuery } from "@tanstack/react-query";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, FileText, Package, Building2, Shield, ClipboardList, CalendarClock } from "lucide-react";
import type { ActivityLog } from "@shared/schema";

const entityIcons: Record<string, React.ElementType> = {
  company: Building2,
  product: Package,
  document: FileText,
  application: ClipboardList,
  renewal: CalendarClock,
  license: Shield,
};

const actionColors: Record<string, string> = {
  created: "bg-green-500/10 text-green-600 dark:text-green-400",
  updated: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  deleted: "bg-red-500/10 text-red-600 dark:text-red-400",
};

export default function ActivityPage() {
  useDocumentTitle("Activity Log");
  const { data: logs, isLoading } = useQuery<ActivityLog[]>({
    queryKey: ["/api/activity-logs"],
  });

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-activity-title">Activity Log</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Track all changes and actions across the system
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-start gap-3 p-3">
              <Skeleton className="h-8 w-8 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : logs?.length ? (
        <div className="space-y-1">
          {logs.map((log, idx) => {
            const Icon = entityIcons[log.entityType] || Activity;
            const colorClass = actionColors[log.action] || "bg-muted text-muted-foreground";
            return (
              <div
                key={log.id}
                className="flex items-start gap-3 p-3 rounded-md hover-elevate"
                data-testid={`row-activity-${log.id}`}
              >
                <div className={`flex items-center justify-center w-8 h-8 rounded-md shrink-0 ${colorClass}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-medium capitalize">{log.action}</span>{" "}
                    <span className="text-muted-foreground">{log.entityType}</span>
                  </p>
                  {log.details && (
                    <p className="text-xs text-muted-foreground mt-0.5">{log.details}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(log.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Activity className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground text-sm">No activity recorded yet</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
