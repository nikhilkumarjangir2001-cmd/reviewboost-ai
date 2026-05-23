import React from "react";
import { cn } from "@/lib/utils";
import { Info, CheckCircle, AlertTriangle, AlertOctagon } from "lucide-react";

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "info" | "success" | "warning" | "error";
  title?: string;
  pulseBorder?: boolean;
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = "info", title, children, pulseBorder = false, ...props }, ref) => {
    const icons = {
      info: <Info className="h-5 w-5 text-blue-500" />,
      success: <CheckCircle className="h-5 w-5 text-emerald-500" />,
      warning: <AlertTriangle className="h-5 w-5 text-amber-500" />,
      error: <AlertOctagon className="h-5 w-5 text-red-500" />,
    };

    const variants = {
      info: "bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/50 text-blue-900 dark:text-blue-200",
      success: "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-200",
      warning: "bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/50 text-amber-900 dark:text-amber-200",
      error: "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900/50 text-red-900 dark:text-red-200",
    };

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(
          "flex gap-3 p-4 rounded-lg border text-sm",
          variants[variant],
          pulseBorder && variant === "warning" && "animate-warning-pulse border-amber-500/75 dark:border-amber-500/75",
          pulseBorder && variant === "error" && "animate-warning-pulse border-red-500/75 dark:border-red-500/75",
          className
        )}
        {...props}
      >
        <div className="flex-shrink-0 mt-0.5">{icons[variant]}</div>
        <div className="flex-1">
          {title && <h5 className="font-semibold mb-1 leading-none tracking-tight">{title}</h5>}
          <div className="leading-relaxed">{children}</div>
        </div>
      </div>
    );
  }
);
Alert.displayName = "Alert";
