import type { Metadata } from "next";
import { Sora, Overpass } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/toaster";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });
const overpass = Overpass({ subsets: ["latin"], variable: "--font-overpass" });

export const metadata: Metadata = {
    title: "COI Analysis Platform",
    description: "COI Analysis Platform",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body
                className={cn(
                    "font-sora bg-[#F6F6F7]",
                    sora.variable,
                    overpass.variable,
                )}
            >
                {children}
                <Toaster />
            </body>
        </html>
    );
}
