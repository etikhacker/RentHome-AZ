import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Props = HTMLAttributes<HTMLDivElement> & { size?: "content" | "wide" };
export function Container({ size = "content", className, ...props }: Props) {
  return <div className={cn("mx-auto w-full px-4 sm:px-7", size === "wide" ? "max-w-[1240px]" : "max-w-[1160px]", className)} {...props} />;
}
