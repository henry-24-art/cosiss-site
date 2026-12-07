"use client";
import * as React from "react";
import { X } from "lucide-react";

/** Slide-in panel (used for the mobile menu). Built on the native <dialog> element, so there are no extra packages:
 *  showModal() gives focus containment, Esc to close and an inert background. Click the backdrop to close.
 *  Parts: Sheet > SheetTrigger, SheetContent (SheetHeader, SheetTitle), SheetClose. Use asChild to render your own element. */

type SheetState = { open: boolean; setOpen: (open: boolean) => void };
const SheetContext = React.createContext<SheetState | null>(null);
function useSheet() {
  const ctx = React.useContext(SheetContext);
  if (!ctx) throw new Error("Sheet parts must be used inside <Sheet>");
  return ctx;
}

function Sheet({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  return <SheetContext.Provider value={{ open, setOpen }}>{children}</SheetContext.Provider>;
}

type ClickProps = { onClick?: (e: React.MouseEvent<HTMLElement>) => void };
type ActionProps = { asChild?: boolean; children: React.ReactNode } & Omit<React.ComponentProps<"button">, "children">;

function action(asChild: boolean | undefined, children: React.ReactNode, extra: Record<string, unknown>, onAction: () => void, rest: React.ComponentProps<"button">) {
  if (asChild && React.isValidElement<ClickProps>(children)) {
    return React.cloneElement(children, {
      ...extra,
      onClick: (e: React.MouseEvent<HTMLElement>) => { children.props.onClick?.(e); onAction(); },
    } as ClickProps);
  }
  return <button type="button" {...extra} {...rest} onClick={(e) => { rest.onClick?.(e); onAction(); }}>{children}</button>;
}

function SheetTrigger({ asChild, children, ...rest }: ActionProps) {
  const { open, setOpen } = useSheet();
  return action(asChild, children, { "aria-haspopup": "dialog", "aria-expanded": open }, () => setOpen(true), rest);
}

function SheetClose({ asChild, children, ...rest }: ActionProps) {
  const { setOpen } = useSheet();
  return action(asChild, children, {}, () => setOpen(false), rest);
}

function SheetContent({ side = "right", className = "", children }: { side?: "left" | "right"; className?: string; children: React.ReactNode }) {
  const { open, setOpen } = useSheet();
  const ref = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const position = side === "right" ? "right-0 left-auto slide-in-from-right border-l" : "left-0 right-auto slide-in-from-left border-r";
  return (
    <dialog
      ref={ref}
      onClose={() => setOpen(false)}
      onClick={(e) => { if (e.target === ref.current) setOpen(false); }}
      aria-label="Menu"
      className={`fixed inset-y-0 m-0 h-dvh max-h-none w-[85vw] max-w-sm bg-background p-0 text-foreground backdrop:bg-black/50 open:flex open:flex-col open:animate-in open:duration-300 motion-reduce:animate-none ${position} ${className}`}
    >
      <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-md border">
        <X className="size-4" aria-hidden />
      </button>
      {children}
    </dialog>
  );
}

function SheetHeader({ className = "", ...props }: React.ComponentProps<"div">) {
  return <div className={`p-4 pr-14 ${className}`} {...props} />;
}

function SheetTitle({ className = "", ...props }: React.ComponentProps<"h2">) {
  return <h2 className={`font-display text-lg font-semibold ${className}`} {...props} />;
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetTitle };
