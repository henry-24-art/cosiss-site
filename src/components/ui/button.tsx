import * as React from "react";
import { cn } from "../../lib/utils";

/** Button with variants and `asChild` (renders your own element, e.g. a Next.js Link, with the button styles).
 *  Variants: default (royal blue), gold (the one primary action), outline, secondary, ghost, destructive.
 *  Sizes: default, sm, lg, icon. All colours come from the tokens in globals.css. No Radix dependency. */
const variants = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  gold: "border border-accent bg-accent text-accent-foreground hover:bg-accent/90",
  outline: "border border-input bg-background hover:bg-surface",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  ghost: "hover:bg-surface",
  destructive: "bg-destructive text-white hover:bg-destructive/90",
} as const;

const sizes = { default: "h-10 px-4 text-sm", sm: "h-9 px-3 text-sm", lg: "h-12 px-7 text-base", icon: "size-10" } as const;

type ButtonProps = React.ComponentProps<"button"> & { variant?: keyof typeof variants; size?: keyof typeof sizes; asChild?: boolean };

function Button({ className, variant = "default", size = "default", asChild = false, children, ...props }: ButtonProps) {
  const classes = cn(
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
    variants[variant], sizes[size], className,
  );
  if (asChild && React.isValidElement<{ className?: string }>(children)) {
    return React.cloneElement(children, { ...props, className: cn(classes, children.props.className) } as React.Attributes);
  }
  return <button className={classes} {...props}>{children}</button>;
}

export { Button, type ButtonProps };
