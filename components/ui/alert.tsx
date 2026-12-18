"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type AlertTone = "default" | "success";

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Rendered in the leading icon column, aligned to the top of the title. */
  icon?: React.ReactNode;
  tone?: AlertTone;
}

export function Alert({
  className,
  title,
  description,
  icon,
  tone = "default",
  ...props
}: AlertProps) {
  const hasIcon = Boolean(icon);

  return (
    <div
      role="alert"
      className={cn(
        "relative grid w-full gap-x-2 gap-y-0.5 rounded-[10px] border border-border bg-card px-2.5 py-2 shadow-lg",
        hasIcon ? "grid-cols-[16px_1fr]" : "grid-cols-1",
        tone === "success" && "text-green-9",
        className
      )}
      {...props}
    >
      {hasIcon && (
        <div className="col-start-1 row-start-1 row-span-2 flex size-4 shrink-0 items-start justify-center pt-0.5">
          {icon}
        </div>
      )}
      {title && (
        <AlertTitle
          className={cn(
            hasIcon ? "col-start-2 row-start-1" : "col-start-1 row-start-1"
          )}
        >
          {title}
        </AlertTitle>
      )}
      {description && (
        <AlertDescription
          className={cn(
            hasIcon ? "col-start-2 row-start-2" : "col-start-1 row-start-2"
          )}
        >
          {description}
        </AlertDescription>
      )}
    </div>
  );
}

export function AlertTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h5
      className={cn("text-sm font-medium leading-5 tracking-tight", className)}
      {...props}
    />
  );
}

export function AlertDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <div
      className={cn("text-sm font-normal leading-5 text-muted-foreground", className)}
      {...props}
    />
  );
}

export function AlertAction({
  className,
  ...props
}: React.HTMLAttributes<HTMLButtonElement>) {
  return (
    <Button variant="outline" size="sm" className={cn("mt-3 h-auto", className)} {...props} />
  );
}
