import { useLocation, Link } from "wouter";
import {
  LayoutDashboard,
  Building2,
  Package,
  FileText,
  ClipboardList,
  CalendarClock,
  Shield,
  Activity,
  Pill,
  Leaf,
  Cpu,
  ChevronDown,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

const commonItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Company Profile", url: "/company", icon: Building2 },
];

function makeDivisionItems(prefix: string) {
  return [
    { title: "Products", url: `${prefix}/products`, icon: Package },
    { title: "Documents", url: `${prefix}/documents`, icon: FileText },
    { title: "Applications", url: `${prefix}/applications`, icon: ClipboardList },
    { title: "Renewals", url: `${prefix}/renewals`, icon: CalendarClock },
    { title: "Licenses", url: `${prefix}/licenses`, icon: Shield },
  ];
}

const divisions = [
  { key: "pharma", label: "Pharmaceuticals", icon: Pill, prefix: "/pharma" },
  { key: "nutra", label: "Nutraceuticals", icon: Leaf, prefix: "/nutra" },
  { key: "devices", label: "Medical Devices", icon: Cpu, prefix: "/devices" },
];

const systemItems = [
  { title: "Activity Log", url: "/activity", icon: Activity },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-md bg-primary">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight">PharmaReg</span>
            <span className="text-xs text-muted-foreground">DRAP Management</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Overview</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {commonItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                  >
                    <Link href={item.url} data-testid={`link-nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {divisions.map((div) => {
          const items = makeDivisionItems(div.prefix);
          const isActive = location.startsWith(div.prefix);
          const DivIcon = div.icon;
          return (
            <Collapsible key={div.key} defaultOpen={isActive} className="group/collapsible">
              <SidebarGroup>
                <CollapsibleTrigger asChild>
                  <SidebarGroupLabel className="cursor-pointer hover-elevate rounded-md px-2 py-1.5 flex items-center justify-between gap-2 w-full" data-testid={`trigger-${div.key}`}>
                    <span className="flex items-center gap-2">
                      <DivIcon className="w-3.5 h-3.5" />
                      {div.label}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                  </SidebarGroupLabel>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {items.map((item) => (
                        <SidebarMenuItem key={item.url}>
                          <SidebarMenuButton
                            asChild
                            isActive={location === item.url}
                          >
                            <Link href={item.url} data-testid={`link-nav-${div.key}-${item.title.toLowerCase()}`}>
                              <item.icon className="w-4 h-4" />
                              <span>{item.title}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          );
        })}

        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {systemItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                  >
                    <Link href={item.url} data-testid={`link-nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <div className="text-xs text-muted-foreground">
          PharmaReg v1.0
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
