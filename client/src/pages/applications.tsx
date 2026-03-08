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
import { ClipboardList, Plus, Search, CheckCircle, Clock, AlertTriangle, TrendingUp, FileCheck, Pencil } from "lucide-react";
import type { Application, Product, Company } from "@shared/schema";
import { insertApplicationSchema } from "@shared/schema";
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

const applicationTypes = [
  "new_registration",
  "renewal",
  "variation_major",
  "variation_minor",
  "import_permit",
  "export_noc",
  "enlistment",
  "free_sale_certificate",
];

const stages = ["draft", "submitted", "deficiency_raised", "reply_submitted", "under_review", "approved", "closed"];
const priorities = ["low", "normal", "high"];

const stageConfig: Record<string, { icon: React.ElementType; color: string }> = {
  draft: { icon: Clock, color: "text-muted-foreground" },
  submitted: { icon: TrendingUp, color: "text-blue-500" },
  deficiency_raised: { icon: AlertTriangle, color: "text-orange-500" },
  reply_submitted: { icon: FileCheck, color: "text-blue-400" },
  under_review: { icon: TrendingUp, color: "text-purple-500" },
  approved: { icon: CheckCircle, color: "text-green-500" },
  closed: { icon: CheckCircle, color: "text-green-600 dark:text-green-400" },
};

const formSchema = insertApplicationSchema.extend({
  title: z.string().min(1, "Title is required"),
  applicationType: z.string().min(1, "Application type is required"),
  companyId: z.string().min(1, "Company is required"),
});

export default function ApplicationsPage({ division }: { division?: Division }) {
  const divLabel = division ? divisionConfig[division].label : "All";
  useDocumentTitle(division ? `${divLabel} Applications` : "Applications");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStage, setFilterStage] = useState("all");
  const { toast } = useToast();

  const { data: applications, isLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications"],
  });
  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });
  const { data: companies } = useQuery<Company[]>({
    queryKey: ["/api/companies"],
  });

  const divisionProductIds = division
    ? new Set(products?.filter((p) => divisionConfig[division].productTypes.includes(p.productType)).map((p) => p.id))
    : null;

  const divisionProducts = division
    ? products?.filter((p) => divisionConfig[division].productTypes.includes(p.productType))
    : products;

  const divisionApps = divisionProductIds
    ? applications?.filter((a) => !a.productId || divisionProductIds.has(a.productId))
    : applications;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productId: "",
      companyId: "",
      applicationType: "",
      title: "",
      description: "",
      drapReferenceNo: "",
      stage: "draft",
      submittedDate: "",
      lastUpdated: new Date().toISOString().split("T")[0],
      assignedTo: "",
      priority: "normal",
      notes: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const res = await apiRequest("POST", "/api/applications", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
      setDialogOpen(false);
      form.reset();
      toast({ title: "Application created successfully" });
    },
    onError: (e: Error) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema> & { id: string }) => {
      const { id, ...body } = data;
      const res = await apiRequest("PATCH", `/api/applications/${id}`, body);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
      setDialogOpen(false);
      setEditingApp(null);
      form.reset();
      toast({ title: "Application updated successfully" });
    },
    onError: (e: Error) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const handleEdit = (app: Application) => {
    setEditingApp(app);
    form.reset({
      productId: app.productId || "",
      companyId: app.companyId,
      applicationType: app.applicationType,
      title: app.title,
      description: app.description || "",
      drapReferenceNo: app.drapReferenceNo || "",
      stage: app.stage,
      submittedDate: app.submittedDate || "",
      lastUpdated: app.lastUpdated || new Date().toISOString().split("T")[0],
      assignedTo: app.assignedTo || "",
      priority: app.priority,
      notes: app.notes || "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = (data: z.infer<typeof formSchema>) => {
    if (editingApp) {
      updateMutation.mutate({ ...data, id: editingApp.id });
    } else {
      createMutation.mutate(data);
    }
  };

  const openNewDialog = () => {
    setEditingApp(null);
    form.reset({
      productId: "",
      companyId: companies?.[0]?.id || "",
      applicationType: "",
      title: "",
      description: "",
      drapReferenceNo: "",
      stage: "draft",
      submittedDate: "",
      lastUpdated: new Date().toISOString().split("T")[0],
      assignedTo: "",
      priority: "normal",
      notes: "",
    });
    setDialogOpen(true);
  };

  const filtered = divisionApps?.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.drapReferenceNo || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStage = filterStage === "all" || a.stage === filterStage;
    return matchesSearch && matchesStage;
  });

  const stageCounts = stages.reduce(
    (acc, s) => {
      acc[s] = divisionApps?.filter((a) => a.stage === s).length || 0;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-applications-title">
            {division ? `${divLabel} - Applications` : "Applications"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {division ? `Track ${divLabel.toLowerCase()} DRAP submissions` : "Track every DRAP submission through its lifecycle"}
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewDialog} data-testid="button-add-application">
              <Plus className="w-4 h-4 mr-2" />
              New Application
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingApp ? "Edit Application" : "New Application"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="companyId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-app-company"><SelectValue placeholder="Select company" /></SelectTrigger>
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
                    name="applicationType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-app-type"><SelectValue placeholder="Select type" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {applicationTypes.map((t) => (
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
                    name="title"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-app-title" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="productId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product (optional)</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <FormControl>
                            <SelectTrigger data-testid="select-app-product"><SelectValue placeholder="Select product" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="none">No product</SelectItem>
                            {divisionProducts?.map((p) => (
                              <SelectItem key={p.id} value={p.id}>{p.productName}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-app-priority"><SelectValue /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {priorities.map((p) => (
                              <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="stage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stage</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-app-stage"><SelectValue /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {stages.map((s) => (
                              <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="drapReferenceNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>DRAP Reference No.</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value || ""} data-testid="input-app-drap-ref" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="assignedTo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assigned To</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value || ""} data-testid="input-app-assigned" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="submittedDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Submitted Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} value={field.value || ""} data-testid="input-app-submitted-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea {...field} value={field.value || ""} className="resize-none" data-testid="input-app-notes" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel-application">Cancel</Button>
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-application">
                    {(createMutation.isPending || updateMutation.isPending) ? "Saving..." : "Save"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <Button
          variant={filterStage === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterStage("all")}
          data-testid="button-filter-all"
        >
          All ({divisionApps?.length || 0})
        </Button>
        {stages.map((s) => {
          const cfg = stageConfig[s];
          const Icon = cfg.icon;
          return (
            <Button
              key={s}
              variant={filterStage === s ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStage(s)}
              className="capitalize whitespace-nowrap"
              data-testid={`button-filter-${s}`}
            >
              <Icon className={`w-3.5 h-3.5 mr-1.5 ${filterStage === s ? "" : cfg.color}`} />
              {s.replace(/_/g, " ")} ({stageCounts[s]})
            </Button>
          );
        })}
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search applications..."
          className="pl-9"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-testid="input-search-applications"
        />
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
      ) : filtered?.length ? (
        <div className="space-y-3">
          {filtered.map((app) => {
            const cfg = stageConfig[app.stage] || stageConfig.draft;
            const Icon = cfg.icon;
            return (
              <Card key={app.id} data-testid={`card-application-${app.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className={`mt-1 ${cfg.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium" data-testid={`text-app-title-${app.id}`}>{app.title}</p>
                        <Button size="icon" variant="ghost" onClick={() => handleEdit(app)} data-testid={`button-edit-app-${app.id}`}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="secondary" className="text-xs capitalize">
                          {app.applicationType.replace(/_/g, " ")}
                        </Badge>
                        <Badge
                          variant={app.stage === "approved" || app.stage === "closed" ? "default" : app.stage === "deficiency_raised" ? "destructive" : "outline"}
                          className="text-xs capitalize"
                        >
                          {app.stage.replace(/_/g, " ")}
                        </Badge>
                        {app.priority === "high" && (
                          <Badge variant="destructive" className="text-xs">High Priority</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                        {app.drapReferenceNo && <span>Ref: {app.drapReferenceNo}</span>}
                        {app.assignedTo && <span>Assigned: {app.assignedTo}</span>}
                        {app.submittedDate && <span>Submitted: {app.submittedDate}</span>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ClipboardList className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground text-sm">
              {searchQuery || filterStage !== "all" ? "No applications match your filter" : "No applications yet"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
