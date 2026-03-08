import { useQuery } from "@tanstack/react-query";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Package,
  ClipboardList,
  CalendarClock,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Pill,
  Leaf,
  Cpu,
} from "lucide-react";
import { Link } from "wouter";
import type { Product, Application, Renewal, License } from "@shared/schema";
import { divisionConfig } from "@/lib/divisions";
import type { Division } from "@/lib/divisions";

function StatCard({
  title,
  value,
  icon: Icon,
  subtitle,
  loading,
  testId,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  subtitle?: string;
  loading?: boolean;
  testId: string;
}) {
  if (loading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-4" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-16 mb-1" />
          <Skeleton className="h-3 w-32" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid={testId}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold" data-testid={`${testId}-value`}>{value}</div>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </CardContent>
    </Card>
  );
}

function getDaysUntilExpiry(dateStr: string | null | undefined): number {
  if (!dateStr) return Infinity;
  const expiry = new Date(dateStr);
  const now = new Date();
  return Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function ExpiryStatusBadge({ days }: { days: number }) {
  if (days < 0) return <Badge variant="destructive">Expired</Badge>;
  if (days <= 30) return <Badge variant="destructive">Expires in {days}d</Badge>;
  if (days <= 90) return <Badge variant="outline" className="text-orange-600 dark:text-orange-400 border-orange-300 dark:border-orange-600">Expires in {days}d</Badge>;
  if (days <= 180) return <Badge variant="secondary">Expires in {days}d</Badge>;
  return <Badge variant="secondary">Valid</Badge>;
}

function StageIcon({ stage }: { stage: string }) {
  switch (stage) {
    case "approved":
    case "closed":
      return <CheckCircle className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />;
    case "deficiency_raised":
      return <AlertTriangle className="w-3.5 h-3.5 text-orange-500" />;
    case "draft":
      return <Clock className="w-3.5 h-3.5 text-muted-foreground" />;
    default:
      return <TrendingUp className="w-3.5 h-3.5 text-blue-500" />;
  }
}

const divisionIcons: Record<Division, React.ElementType> = {
  pharma: Pill,
  nutra: Leaf,
  devices: Cpu,
};

export default function Dashboard() {
  useDocumentTitle("Dashboard");
  const { data: products, isLoading: loadingProducts } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });
  const { data: applications, isLoading: loadingApps } = useQuery<Application[]>({
    queryKey: ["/api/applications"],
  });
  const { data: renewals, isLoading: loadingRenewals } = useQuery<Renewal[]>({
    queryKey: ["/api/renewals"],
  });
  const { data: licenses, isLoading: loadingLicenses } = useQuery<License[]>({
    queryKey: ["/api/licenses"],
  });

  const loading = loadingProducts || loadingApps || loadingRenewals || loadingLicenses;

  const activeProducts = products?.filter((p) => p.status === "active").length || 0;
  const pendingApps = applications?.filter(
    (a) => !["approved", "closed"].includes(a.stage)
  ).length || 0;

  const expiringItems = renewals?.filter((r) => {
    const days = getDaysUntilExpiry(r.currentExpiryDate);
    return days <= 90 && days >= 0;
  }).length || 0;

  const expiredItems = renewals?.filter((r) => {
    const days = getDaysUntilExpiry(r.currentExpiryDate);
    return days < 0;
  }).length || 0;

  const activeLicenses = licenses?.filter((l) => l.status === "active").length || 0;

  const recentApplications = applications
    ?.sort((a, b) => (b.lastUpdated || "").localeCompare(a.lastUpdated || ""))
    .slice(0, 5);

  const urgentRenewals = renewals
    ?.filter((r) => getDaysUntilExpiry(r.currentExpiryDate) <= 90)
    .sort((a, b) => getDaysUntilExpiry(a.currentExpiryDate) - getDaysUntilExpiry(b.currentExpiryDate))
    .slice(0, 5);

  const divisionBreakdown = (["pharma", "nutra", "devices"] as Division[]).map((div) => {
    const config = divisionConfig[div];
    const divProducts = products?.filter((p) => config.productTypes.includes(p.productType)) || [];
    const activeCount = divProducts.filter((p) => p.status === "active").length;
    const productIds = new Set(divProducts.map((p) => p.id));
    const divApps = applications?.filter((a) => a.productId && productIds.has(a.productId)) || [];
    const pendingCount = divApps.filter((a) => !["approved", "closed"].includes(a.stage)).length;
    return {
      division: div,
      label: config.label,
      Icon: divisionIcons[div],
      totalProducts: divProducts.length,
      activeProducts: activeCount,
      pendingApps: pendingCount,
      prefix: config.urlPrefix,
    };
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-dashboard-title">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Regulatory compliance overview at a glance
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Products"
          value={activeProducts}
          icon={Package}
          subtitle={`${products?.length || 0} total products`}
          loading={loading}
          testId="stat-active-products"
        />
        <StatCard
          title="Pending Applications"
          value={pendingApps}
          icon={ClipboardList}
          subtitle={`${applications?.length || 0} total submissions`}
          loading={loading}
          testId="stat-pending-apps"
        />
        <StatCard
          title="Expiring Soon"
          value={expiringItems}
          icon={CalendarClock}
          subtitle={expiredItems > 0 ? `${expiredItems} already expired` : "Within 90 days"}
          loading={loading}
          testId="stat-expiring"
        />
        <StatCard
          title="Active Licenses"
          value={activeLicenses}
          icon={Shield}
          subtitle={`${licenses?.length || 0} total licenses`}
          loading={loading}
          testId="stat-licenses"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {divisionBreakdown.map((div) => (
          <Card key={div.division} className="hover-elevate" data-testid={`card-division-${div.division}`}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-md bg-primary/10">
                  <div.Icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{div.label}</p>
                  <p className="text-xs text-muted-foreground">{div.totalProducts} products registered</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div>
                  <span className="font-medium">{div.activeProducts}</span>
                  <span className="text-muted-foreground ml-1 text-xs">active</span>
                </div>
                <div>
                  <span className="font-medium">{div.pendingApps}</span>
                  <span className="text-muted-foreground ml-1 text-xs">pending</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t">
                <Link href={`${div.prefix}/products`} className="text-xs text-primary hover:underline" data-testid={`link-division-${div.division}`}>
                  View {div.label} &rarr;
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-base font-semibold">Recent Applications</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentApplications?.length ? (
              <div className="space-y-3">
                {recentApplications.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-start gap-3 p-3 rounded-md bg-muted/50"
                    data-testid={`card-application-${app.id}`}
                  >
                    <div className="mt-0.5">
                      <StageIcon stage={app.stage} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{app.title}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <Badge variant="secondary" className="text-xs">
                          {app.applicationType.replace(/_/g, " ")}
                        </Badge>
                        <span className="text-xs text-muted-foreground capitalize">
                          {app.stage.replace(/_/g, " ")}
                        </span>
                      </div>
                    </div>
                    {app.priority === "high" && (
                      <Badge variant="destructive" className="text-xs shrink-0">High</Badge>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <ClipboardList className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No applications yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-base font-semibold">Urgent Renewals</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : urgentRenewals?.length ? (
              <div className="space-y-3">
                {urgentRenewals.map((renewal) => {
                  const days = getDaysUntilExpiry(renewal.currentExpiryDate);
                  return (
                    <div
                      key={renewal.id}
                      className="flex items-start justify-between gap-3 p-3 rounded-md bg-muted/50"
                      data-testid={`card-renewal-${renewal.id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{renewal.itemName}</p>
                        <p className="text-xs text-muted-foreground mt-1 capitalize">
                          {renewal.renewalType.replace(/_/g, " ")}
                        </p>
                      </div>
                      <ExpiryStatusBadge days={days} />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <CalendarClock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No urgent renewals</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
