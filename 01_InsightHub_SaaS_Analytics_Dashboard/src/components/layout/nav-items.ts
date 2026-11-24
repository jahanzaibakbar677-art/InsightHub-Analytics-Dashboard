import {
  ChartLine,
  FileText,
  LayoutDashboard,
  Package,
  Receipt,
  Repeat,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Insights",
    items: [
      { title: "Overview", href: "/", icon: LayoutDashboard, description: "Business health at a glance" },
      { title: "Analytics", href: "/analytics", icon: ChartLine, description: "Revenue and growth trends" },
      { title: "Reports", href: "/reports", icon: FileText, description: "Exportable CSV reports" },
    ],
  },
  {
    label: "Business",
    items: [
      { title: "Customers", href: "/customers", icon: Users, description: "Accounts and lifetime value" },
      { title: "Sales", href: "/sales", icon: Receipt, description: "Orders and transactions" },
      { title: "Products", href: "/products", icon: Package, description: "Catalog performance" },
      { title: "Subscriptions", href: "/subscriptions", icon: Repeat, description: "Plans, MRR and churn" },
    ],
  },
  {
    label: "Workspace",
    items: [{ title: "Settings", href: "/settings", icon: Settings, description: "Profile and preferences" }],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((section) => section.items);

/** Match the current path to a nav item (nested routes such as /customers/[id] match their parent). */
export function findActiveNavItem(pathname: string): NavItem | undefined {
  if (pathname === "/") return NAV_ITEMS[0];
  return NAV_ITEMS.find((item) => item.href !== "/" && (pathname === item.href || pathname.startsWith(`${item.href}/`)));
}
