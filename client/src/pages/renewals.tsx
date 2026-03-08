import { useQuery, useMutation } from "@tanstack/react-query";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CalendarClock, Plus, AlertTriangle, Clock } from "lucide-react";
import type { Renewal, Company, Product } from "@shared/schema";
import { insertRenewalSchema } from "@shared/schema";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import type { Division } from "@/lib/divisions";
import { divisionConfig } from "@/lib/divisions";

const renewalTypes = [
  "product_registration",
  "enlistment",
  "import_license",
  "export_license",
  "establishment_license",
  "free_sale_certificate",
  "iso_certification",
  "ce_certificate",
  "gmp_certificate",
];

const renewalStatuses = ["pending", "submitted", "approved", "expired"];

function getDaysUntilExpiry(dateStr: string): number {
  const expiry = new Date(dateStr);
  const now = new Date();
  return Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function ExpiryIndicator({ days }: { days: number }) {
  if (days < 0) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-2 h-2 rounded-full bg-red-500" />
        <span className="text-xs font-medium text-red-600 dark:text-red-400">Expired {Math.abs(days)}d ago</span>
      </div>
    );
  }
  if (days <= 30) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        <span className="text-xs font-medium text-red-600 dark:text-red-400">{days} days left</span>
      </div>
    );
  }
  if (days <= 90) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-2 h-2 rounded-full bg-orange-500" />
        <span className="text-xs font-medium text-orange-600 dark:text-orange-400">{days} days left</span>
      </div>
    );
  }
  if (days <= 180) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-2 h-2 rounded-full bg-yellow-500" />
        <span className="text-xs text-muted-foreground">{days} days left</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-2 h-2 rounded-full bg-green-500" />
      <span className="text-xs text-muted-foreground">{days} days left</span>
    </div>
  );
}

const formSchema = insertRenewalSchema.extend({
  renewalType: z.string().min(1, "Renewal type is required"),
  itemName: z.string().min(1, "Item name is required"),
  currentExpiryDate: z.string().min(1, "Expiry date is required"),
  companyId: z.string().min(1, "Company is required"),
});

export default function RenewalsPage({ division }: { division?: Division }) {
  const divLabel = division ? divisionConfig[division].label : "All";
  useDocumentTitle(division ? `${divLabel} Renewals` : "Renewals & Expiry");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const { toast } = useToast();

  const { data: renewals, isLoading } = useQuery<Renewal[]>({
    queryKey: ["/api/renewals"],
  });
  const { data: companies } = useQuery<Company[]>({
    queryKey: ["/api/companies"],
  });
  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const divisionProductIds = division
    ? new Set(products?.filter((p) => divisionConfig[division].productTypes.includes(p.productType)).map((p) => p.id))
    : null;

  const divisionRenewals = divisionProductIds
    ? renewals?.filter((r) => !r.productId || divisionProductIds.has(r.productId))
    : renewals;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyId: "",
      productId: "",
      licenseId: "",
      renewalType: "",
      itemName: "",
      currentExpiryDate: "",
      renewalStatus: "pending",
      submittedDate: "",
      approvedDate: "",
      newExpiryDate: "",
      notes: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const res = await apiRequest("POST", "/api/renewals", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/renewals"] });
      setDialogOpen(false);
      form.reset();
      toast({ title: "Renewal tracking added" });
    },
    onError: (e: Error) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const openNewDialog = () => {
    form.reset({
      companyId: companies?.[0]?.id || "",
      productId: "",
      licenseId: "",
      renewalType: "",
      itemName: "",
      currentExpiryDate: "",
      renewalStatus: "pending",
      submittedDate: "",
      approvedDate: "",
      newExpiryDate: "",
      notes: "",
    });
    setDialogOpen(true);
  };

  const sorted = divisionRenewals
    ?.filter((r) => filterStatus === "all" || r.renewalStatus === filterStatus)
    .sort((a, b) => getDaysUntilExpiry(a.currentExpiryDate) - getDaysUntilExpiry(b.currentExpiryDate));

  const expiredCount = divisionRenewals?.filter((r) => getDaysUntilExpiry(r.currentExpiryDate) < 0).length || 0;
  const urgentCount = divisionRenewals?.filter((r) => {
    const d = getDaysUntilExpiry(r.currentExpiryDate);
    return d >= 0 && d <= 30;
  }).length || 0;
  const warningCount = divisionRenewals?.filter((r) => {
    const d = getDaysUntilExpiry(r.currentExpiryDate);
    return d > 30 && d <= 90;
  }).length || 0;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-renewals-title">
            {division ? `${divLabel} - Renewals` : "Renewals & Expiry"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {division ? `Track ${divLabel.toLowerCase()} renewal dates` : "Track renewal dates and never miss an expiry"}
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewDialog} data-testid="button-add-renewal">
              <Plus className="w-4 h-4 mr-2" />
              Track Renewal
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Track Renewal</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="companyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-renewal-company"><SelectValue placeholder="Select company" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {companies?.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="renewalType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Renewal Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-renewal-type"><SelectValue placeholder="Select type" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {renewalTypes.map((t) => (
                            <SelectItem key={t} value={t} className="capitalize">{t.replace(/_/g, " ")}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="itemName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Item Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. Paracetamol 500mg Registration" data-testid="input-renewal-item" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="currentExpiryDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Expiry Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-renewal-expiry" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea {...field} value={field.value || ""} className="resize-none" data-testid="input-renewal-notes" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel-renewal">Cancel</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-save-renewal">
                    {createMutation.isPending ? "Saving..." : "Save"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-md bg-red-500/10">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-expired-count">{expiredCount}</p>
              <p className="text-xs text-muted-foreground">Expired</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-md bg-orange-500/10">
              <Clock className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-urgent-count">{urgentCount}</p>
              <p className="text-xs text-muted-foreground">Critical (30d)</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-md bg-yellow-500/10">
              <CalendarClock className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-warning-count">{warningCount}</p>
              <p className="text-xs text-muted-foreground">Warning (90d)</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-2">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[160px]" data-testid="select-filter-renewal-status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {renewalStatuses.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-4 flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-md" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : sorted?.length ? (
        <div className="space-y-3">
          {sorted.map((renewal) => {
            const days = getDaysUntilExpiry(renewal.currentExpiryDate);
            return (
              <Card key={renewal.id} data-testid={`card-renewal-${renewal.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-sm font-medium" data-testid={`text-renewal-name-${renewal.id}`}>{renewal.itemName}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="secondary" className="text-xs capitalize">
                          {renewal.renewalType.replace(/_/g, " ")}
                        </Badge>
                        <Badge
                          variant={renewal.renewalStatus === "approved" ? "default" : renewal.renewalStatus === "expired" ? "destructive" : "outline"}
                          className="text-xs capitalize"
                        >
                          {renewal.renewalStatus}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Expires: {renewal.currentExpiryDate}
                      </p>
                    </div>
                    <ExpiryIndicator days={days} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CalendarClock className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground text-sm">No renewal tracking items yet</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
