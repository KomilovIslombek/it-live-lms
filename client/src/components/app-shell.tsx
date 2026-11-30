import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  BookOpen,
  ChevronDown,
  ChevronRight,
  UserRound,
  LayoutGrid,
  Library,
  LogOut,
  Tags,
  Users,
} from "lucide-react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useMatch,
  useNavigate,
} from "react-router";
import { toast } from "sonner";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { errorMessage } from "@/lib/api";
import { languages, useI18n, useT, type Language } from "@/lib/i18n";
import {
  homePathByRole,
  useLogout,
  useMe,
  type Role,
} from "@/features/auth/auth-api";
import { UserAvatar } from "@/features/users/user-avatar";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  children?: { to: string; label: string }[];
}

const navByRole: Record<Role, NavItem[]> = {
  admin: [
    { to: "/admin", label: "Dashboard", icon: LayoutGrid, end: true },
    {
      to: "/admin/users",
      label: "Users",
      icon: Users,
      children: [
        { to: "/admin/users", label: "All users" },
        { to: "/admin/mentors", label: "Mentors" },
        { to: "/admin/admins", label: "Admins" },
        { to: "/admin/assistants", label: "Assistants" },
        { to: "/admin/students", label: "Students" },
      ],
    },
    { to: "/admin/courses", label: "Courses", icon: BookOpen },
    { to: "/admin/catalog", label: "Categories & levels", icon: Tags },
  ],
  mentor: [{ to: "/mentor", label: "My courses", icon: BookOpen }],
  student: [{ to: "/student", label: "My courses", icon: Library }],
  assistant: [],
};

const panelName: Record<Role, string> = {
  admin: "Admin panel",
  mentor: "Mentor panel",
  student: "Student",
  assistant: "Assistant",
};

const roleName: Record<Role, string> = {
  admin: "Administrator",
  mentor: "Mentor",
  student: "Student",
  assistant: "Assistant",
};

export function Logo() {
  return (
    <span className="text-[28px] leading-none font-bold tracking-tight">
      <span className="text-[#3b82f6]">iT</span>
      <span className="font-medium text-white">live</span>
      <span className="ml-0.5 inline-block size-1.5 -translate-y-4 rounded-[1px] bg-[#3b82f6]" />
    </span>
  );
}

function NavGroup({ item }: { item: NavItem }) {
  const t = useT();
  const { pathname } = useLocation();
  const children = item.children ?? [];
  const inside = children.some(
    (c) => pathname === c.to || pathname.startsWith(`${c.to}/`),
  );
  return (
    <Collapsible asChild defaultOpen={inside} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            tooltip={t(item.label)}
            isActive={inside}
            className="h-11 gap-3 px-3 text-[15px]"
          >
            <item.icon />
            <span>{t(item.label)}</span>
            <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub className="mt-1 gap-1">
            {children.map((child) => (
              <SidebarMenuSubItem key={child.to}>
                <SidebarMenuSubButton
                  asChild
                  isActive={pathname === child.to}
                  className="h-9 data-[active=true]:bg-[#3b82f6] data-[active=true]:text-white"
                >
                  <NavLink to={child.to} end>
                    {t(child.label)}
                  </NavLink>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

function NavItemLink({ item }: { item: NavItem }) {
  const t = useT();
  const match = useMatch({ path: item.to, end: item.end ?? false });
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={!!match}
        tooltip={t(item.label)}
        className="h-11 gap-3 px-3 text-[15px] data-[active=true]:bg-[#3b82f6] data-[active=true]:text-white"
      >
        <NavLink to={item.to} end={item.end}>
          <item.icon />
          <span>{t(item.label)}</span>
        </NavLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function LanguageSelect() {
  const { language, setLanguage } = useI18n();
  return (
    <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
      <SelectTrigger className="h-10 w-36 bg-card" aria-label="Language">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {languages.map((l) => (
          <SelectItem key={l.value} value={l.value}>
            {l.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function AppShell() {
  const t = useT();
  const { data: user } = useMe();
  const logout = useLogout();
  const navigate = useNavigate();

  if (!user) return null;

  const onLogout = () =>
    logout.mutate(undefined, {
      onSuccess: () => navigate("/login", { replace: true }),
      onError: (error) => toast.error(errorMessage(error)),
    });

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" className="border-none">
        <SidebarHeader className="gap-6 px-4 pt-5 pb-2">
          <div className="flex h-9 items-center group-data-[collapsible=icon]:hidden">
            <Logo />
          </div>
          <span className="w-fit rounded-md bg-white/10 px-2.5 py-1.5 text-xs font-semibold tracking-wide text-white uppercase group-data-[collapsible=icon]:hidden">
            {t(panelName[user.role])}
          </span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1.5">
                {navByRole[user.role].map((item) =>
                  item.children ? (
                    <NavGroup key={item.to} item={item} />
                  ) : (
                    <NavItemLink key={item.to} item={item} />
                  ),
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset className="bg-background">
        <header className="sticky top-0 z-10 flex h-[72px] items-center gap-3 bg-background/85 px-4 backdrop-blur md:px-6">
          <SidebarTrigger className="size-10 rounded-lg bg-card shadow-xs" />
          <span className="flex items-center gap-2 text-lg font-semibold">
            <BadgeCheck className="size-5" />
            {t(roleName[user.role])}
          </span>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:block">
              <LanguageSelect />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger className="flex h-10 items-center gap-2.5 rounded-lg bg-card px-2 pr-3 shadow-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <UserAvatar
                  name={user.full_name}
                  src={user.profile_img}
                  className="size-7"
                />
                <span className="hidden text-left leading-tight md:block">
                  <span className="block max-w-40 truncate text-sm font-semibold">
                    {user.full_name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {t(roleName[user.role])}
                  </span>
                </span>
                <ChevronDown className="size-4 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="text-sm font-medium">{user.full_name}</div>
                  <div className="text-xs text-muted-foreground">
                    {user.phone}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-1 sm:hidden">
                  <LanguageSelect />
                </div>
                <DropdownMenuItem asChild>
                  <Link to={`${homePathByRole[user.role]}/profile`}>
                    <UserRound /> {t("My profile")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={onLogout}
                  disabled={logout.isPending}
                >
                  <LogOut /> {t("Log out")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div className="mx-auto w-full max-w-[1600px] flex-1 px-4 pt-2 pb-10 md:px-6">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  const t = useT();
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t(title)}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{t(description)}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
