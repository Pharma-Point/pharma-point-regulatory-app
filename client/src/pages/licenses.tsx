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
import { Shield, Plus, Pencil } from "lucide-react";
import type { License, Company } from "@shared/schema";
import { insertLicenseSchema } from "@shared/schema";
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

const allLicenseTypes = [
  "Establishment License",
  "Manufacturing License",
  "Import License",
  "Export License",
  "Warehouse Approval",
  "GMP Certificate",
  "ISO 13485",
  "CE Certificate",
  "Free Sale Certificate",
];

const pharmaLicenseTypes = ["Manufacturing License", "Establishment License", "Import License", "Export License", "GMP Certificate", "Free Sale Certificate", "Warehouse Approval"];
const nutraLicenseTypes = ["Manufacturing License", "Establishment License", "Import License", "Export License", "GMP Certificate", "Free Sale Certificate"];
const deviceLicenseTypes = ["Import License", "Export License", "ISO 13485", "CE Certificate", "Free Sale Certificate", "Establishment License"];

const divisionLicenseMap: Record<Division, string[]> = {
  pharma: pharmaLicenseTypes,
  nutra: nutraLicenseTypes,
  devices: deviceLicenseTypes,
};

const formSchema = insertLicenseSchema.extend({
  licenseType: z.string().min(1, "License type is required"),
  companyId: z.string().min(1, "Company is required"),
});

export default function LicensesPage({ division }: { division?: Division }) {
  const divLabel = division ? divisionConfig[division].label : "All";
  useDocumentTitle(division ? `${divLabel} Licenses` : "Licenses");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLicense, setEditingLicense] = useState<License | null>(null);
  const { toast } = useToast();

  const licenseTypes = division ? divisionLicenseMap[division] : allLicenseTypes;

  const { data: licenses, isLoading } = useQuery<License[]>({
    queryKey: ["/api/licenses"],
  });
  const { data: companies } = useQuery<Company[]>({
    queryKey: ["/api/companies"],
  });

  const divisionLicenses = division
    ? licenses?.filter((l) => divisionLicenseMap[division].includes(l.licenseType))
    : licenses;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyId: "",
      licenseType: "",
      licenseNumber: "",
      issuedDate: "",
      expiryDate: "",
      issuingAuthority: "",
      status: "active",
      linkedProducts: [],
      notes: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const res = await apiRequest("POST", "/api/licenses", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/licenses"] });
      setDialogOpen(false);
      form.reset();
      toast({ title: "License added successfully" });
    },
    onError: (e: Error) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema> & { id: string }) => {
      const { id, ...body } = data;
      const res = await apiRequest("PATCH", `/api/licenses/${id}`, body);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/licenses"] });
      setDialogOpen(false);
      setEditingLicense(null);
      form.reset();
      toast({ title: "License updated successfully" });
    },
    onError: (e: Error) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const handleEdit = (license: License) => {
    setEditingLicense(license);
    form.reset({
      companyId: license.companyId,
      licenseType: license.licenseType,
      licenseNumber: license.licenseNumber || "",
      issuedDate: license.issuedDate || "",
      expiryDate: license.expiryDate || "",
      issuingAuthority: license.issuingAuthority || "",
      status: license.status,
      linkedProducts: license.linkedProducts || [],
      notes: license.notes || "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = (data: z.infer<typeof formSchema>) => {
    if (editingLicense) {
      updateMutation.mutate({ ...data, id: editingLicense.id });
    } else {
      createMutation.mutate(data);
    }
  };

  const openNewDialog = () => {
    setEditingLicense(null);
    form.reset({
      companyId: companies?.[0]?.id || "",
      licenseType: "",
      licenseNumber: "",
      issuedDate: "",
      expiryDate: "",
      issuingAuthority: "",
      status: "active",
      linkedProducts: [],
      notes: "",
    });
    setDialogOpen(true);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-licenses-title">
            {division ? `${divLabel} - Licenses` : "Licenses & Certifications"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {division ? `Manage ${divLabel.toLowerCase()} licenses and certifications` : "Manage establishment licenses and certifications"}
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewDialog} data-testid="button-add-license">
              <Plus className="w-4 h-4 mr-2" />
              Add License
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingLicense ? "Edit License" : "Add License"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="companyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-license-company"><SelectValue placeholder="Select company" /></SelectTrigger>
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
                  name="licenseType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>License Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-license-type"><SelectValue placeholder="Select type" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {licenseTypes.map((t) => (
                            <SelectItem key={t} value={t}>{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="licenseNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>License Number</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} data-testid="input-license-number" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="issuedDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Issued Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} value={field.value || ""} data-testid="input-license-issued" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="expiryDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Expiry Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} value={field.value || ""} data-testid="input-license-expiry" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="issuingAuthority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Issuing Authority</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} placeholder="e.g. DRAP" data-testid="input-issuing-authority" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-license-status"><SelectValue /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="expired">Expired</SelectItem>
                          <SelectItem value="suspended">Suspended</SelectItem>
                          <SelectItem value="revoked">Revoked</SelectItem>
                        </SelectContent>
                      </Select>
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
                        <Textarea {...field} value={field.value || ""} className="resize-none" data-testid="input-license-notes" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel-license">Cancel</Button>
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-license">
                    {(createMutation.isPending || updateMutation.isPending) ? "Saving..." : "Save"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : divisionLicenses?.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {divisionLicenses.map((license) => (
            <Card key={license.id} data-testid={`card-license-${license.id}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 shrink-0">
                      <Shield className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <p className="text-sm font-medium">{license.licenseType}</p>
                      {license.licenseNumber && (
                        <p className="text-xs text-muted-foreground">No: {license.licenseNumber}</p>
                      )}
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          variant={license.status === "active" ? "default" : license.status === "expired" ? "destructive" : "secondary"}
                          className="text-xs capitalize"
                        >
                          {license.status}
                        </Badge>
                      </div>
                      <div className="space-y-0.5 text-xs text-muted-foreground">
                        {license.issuingAuthority && <p>Authority: {license.issuingAuthority}</p>}
                        {license.issuedDate && <p>Issued: {license.issuedDate}</p>}
                        {license.expiryDate && <p>Expires: {license.expiryDate}</p>}
                      </div>
                    </div>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => handleEdit(license)} data-testid={`button-edit-license-${license.id}`}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Shield className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground text-sm">No licenses added yet</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
