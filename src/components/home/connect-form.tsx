"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { connectSchema, type ConnectValues } from "./connect-schema";

/** Set to the society's real inbox once the executive supplies it. Until then nothing is sent or saved. */
const CONTACT_EMAIL = "";

const selectClass =
  "h-12 w-full rounded-md border border-input bg-background px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** COSISS Connect interest form (shadcn Form + react-hook-form + zod).
 *  Validates input and opens a prefilled mailto: draft to the stand-in society inbox. */
export function ConnectForm() {
  const [opened, setOpened] = useState(false);
  const form = useForm<ConnectValues>({
    resolver: zodResolver(connectSchema),
    defaultValues: { name: "", email: "", message: "" },
  });

  const handleSubmit = (values: ConnectValues) => {
    const subject = encodeURIComponent(`COSISS Connect: ${values.role} (${values.name})`);
    const body = encodeURIComponent(
      `Name: ${values.name}\nEmail: ${values.email}\nRole: ${values.role}\n\nNotes:\n${values.message || "Interested in joining COSISS tracks."}`
    );
    setOpened(true);
    if (CONTACT_EMAIL) window.location.assign(`mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        noValidate
        className="space-y-5 rounded-2xl border bg-card p-6 sm:p-8"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full name</FormLabel>
              <FormControl>
                <Input autoComplete="name" className="h-12 text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email address</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" className="h-12 text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Role</FormLabel>
              <FormControl>
                <select className={selectClass} {...field} value={field.value ?? ""}>
                  <option value="" disabled>
                    Choose one
                  </option>
                  <option value="student">Student</option>
                  <option value="alumnus">Alumnus</option>
                  <option value="lecturer">Lecturer</option>
                  <option value="professional">Technology professional</option>
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>How would you like to take part</FormLabel>
              <FormControl>
                <Textarea rows={4} className="text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          size="lg"
          className="cosiss-btn-motion h-12 w-full border border-accent bg-accent px-6 text-base text-accent-foreground hover:bg-accent/90 sm:w-auto"
        >
          Send connect request
        </Button>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {opened && (CONTACT_EMAIL ? "Your email draft has been opened in your mail app with the details above." : "Your details look correct, but this form is not connected yet. Nothing has been saved or sent.")}
        </p>
      </form>
    </Form>
  );
}
