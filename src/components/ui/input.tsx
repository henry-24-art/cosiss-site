import * as React from "react";

/** Text input. Uses design tokens only. Error state comes from aria-invalid (set by FormControl). Focus ring comes from the global :focus-visible style. */
function Input({ className = "", type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={`h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive ${className}`}
      {...props}
    />
  );
}

export { Input };
