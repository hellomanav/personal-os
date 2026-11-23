import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { AppShell } from "@/components/app-shell";
const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
export const metadata: Metadata = { title: "Personal OS", description: "A calm home for projects and tasks." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" className={`${geist.variable} h-full`} suppressHydrationWarning><body className="min-h-full"><AppShell>{children}</AppShell><Script id="personal-os-theme" strategy="beforeInteractive">{`try{if(localStorage.getItem('personal-os-theme')==='dark'||(!localStorage.getItem('personal-os-theme')&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch{}`}</Script></body></html>; }
