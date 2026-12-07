import { z } from "zod";

/** Interest form schema. Local until the generated zod schema from openapi.yaml (lib/api/) includes this endpoint. */
export const connectSchema = z.object({
  name: z.string().min(2, "Enter your full name."),
  email: z.string().email("Enter a valid email address."),
  role: z.enum(["student", "alumnus", "lecturer", "professional"], { message: "Choose the option that describes you." }),
  message: z.string().max(500, "Keep your message under 500 characters.").optional(),
});
export type ConnectValues = z.infer<typeof connectSchema>;
