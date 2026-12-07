import * as React from "react";

/** Multi-line text input. Same tokens and error behaviour as Input. */
function Textarea({ className = "", ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={`min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive ${className}`}
      {...props}
    />
  );
}

export { Textarea };
