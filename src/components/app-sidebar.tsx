import { Link, useLocation } from "react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  FolderVideoIcon,
  Home04Icon,
  Megaphone01Icon,
} from "@hugeicons/core-free-icons";
import logo from "@/assets/logo.png";

const navItems = [
  {
    title: "Home",
    url: "/",
    icon: Home04Icon,
  },
  {
    title: "My Projects",
    url: "/projects",
    icon: FolderVideoIcon,
  },
  {
    title: "Campaigns",
    url: "/campaigns",
    icon: Megaphone01Icon,
  },
];

export function AppSidebar() {
  const location = useLocation();

  return (
    <Sidebar
      collapsible="icon"
      variant="inset"
    >
      <SidebarHeader>
        <Link
          to="/"
          className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <div className="bg-background aspect-square rounded-sm size-fit p-2 group-data-[collapsible=icon]:size-10">
            <img
              src={logo}
              alt="Clipze Logo"
              className="aspect-square object-cover size-10 group-data-[collapsible=icon]:size-6"
            />
          </div>
          <span className="group-data-[collapsible=icon]:hidden font-sans font-bold text-2xl">
            Clipze
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive =
                  item.url === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(item.url);

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      render={<Link to={item.url} />}
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <HugeiconsIcon
                        icon={item.icon}
                        strokeWidth={2}
                      />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter />
      <SidebarRail />
    </Sidebar>
  );
}
