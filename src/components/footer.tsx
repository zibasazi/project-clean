"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { ShineBorder, Timeline } from "@/components/ui/shine-border";
import { LiquidButton } from "./ui/liquid-glass-button";

export function Footer() {
  return (
    <footer id="cta" className="relative p-6 mt-24 container mx-auto max-w-5xl">
      <ShineBorder
        borderWidth={2}
        duration={10}
        className=" border bg-white/5 shadow-2xl backdrop-blur-md dark:bg-black/5"
        color={["#6495ED", "#8A2BE2", "#6495ED"]}
      >
        <h2 className="my-8 text-3xl md:text-4xl text-center font-headline font-bold tracking-tight">
          چطور کار می‌کند؟
        </h2>
        <div className="p-4 md:p-10 grid gap-6">
          <Timeline />
        </div>
        <div className="z-10 mt-6 flex flex-col items-center text-center">
          <h3 className="text-xl font-semibold md:text-3xl font-headline">
            هر نیازی که دارید را ثبت کنید
          </h3>
          <p className="mt-2 text-muted-foreground max-w-sm">
            ثبت نیازمندی در کمتر از یک دقیقه. اولین پیشنهادها را به سرعت دریافت کنید و بهترین گزینه را انتخاب نمایید.
          </p>
          <div className="my-8">
            <LiquidButton asChild size="xl">
                <Link
                href="/" // This can be changed to point to the create request modal later
                >
                <ChevronRight className="mr-1 size-5 transition-all duration-300 ease-out group-hover:translate-x-1" />
                شروع کنید
                </Link>
            </LiquidButton>
          </div>
        </div>
        <div className="absolute inset-0 -z-10 rounded-full bg-background opacity-40 blur-xl" />
      </ShineBorder>
    </footer>
  );
}
