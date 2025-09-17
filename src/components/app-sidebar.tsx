"use client";

import * as React from "react";
import { GalleryVerticalEnd } from "lucide-react";

import { NavMain } from "@/components/nav-main";
// import { SidebarOptInForm } from "@/components/sidebar-opt-in-form"
import {
    Sidebar,
    SidebarContent,
    // SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar";
import Link from "next/link";

// This is sample data.
const data = {
    navMain: [
        // {
        //   title: "COI Platform",
        //   url: "/",
        // },
        {
            title: "COI Analysis",
            url: "/",
        },
        {
            title: "Quick Analysis",
            url: "/quick-analysis",
        },
        // {
        //   title: "Add Title",
        //   url: "/add-title",
        // },
        // {
        //   title: "Contractor Title",
        //   url: "/contractor-title",
        // },
        // {
        //   title: "COI Analysis",
        //   url: "/coi-overview",
        // },
        {
            title: "Job Lists",
            url: "/job-lists",
        },
        {
            title: "Contractors",
            url: "/contractors",
        },
        {
            title: "Setting",
            url: "/setting",
        },
    ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    return (
        <Sidebar {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={"/"}>
                                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                                    <GalleryVerticalEnd className="size-4" />
                                </div>
                                <div className="flex flex-col gap-0.5 leading-none">
                                    <span className="font-semibold">COI Platform</span>
                                    {/* <span className="">v1.0.0</span> */}
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={data.navMain} />
            </SidebarContent>
            {/* <SidebarFooter>
        <div className="p-1">
          <SidebarOptInForm />
        </div>
      </SidebarFooter> */}
            <SidebarRail />
        </Sidebar>
    );
}
