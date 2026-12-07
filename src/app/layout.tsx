import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import { ThemeProvider } from "../components/theme-provider";
import { WaveTransition } from "../components/motion/wave-transition";
import "./globals.css";

export const metadata: Metadata = {
  title: "COSISS: Computer Science and Information Systems Society at MUBAS",
  description:
    "The computing society at MUBAS in Chichiri, Blantyre. Share knowledge, build skills, showcase innovations and recognise outstanding members.",
  openGraph: {
    title: "COSISS: Computer Science and Information Systems Society at MUBAS",
    description:
      "The computing society at MUBAS in Chichiri, Blantyre. Share knowledge, build skills, showcase innovations and recognise outstanding members.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "COSISS: Computer Science and Information Systems Society at MUBAS",
    description:
      "The computing society at MUBAS in Chichiri, Blantyre. Share knowledge, build skills, showcase innovations and recognise outstanding members.",
  },
  other: {
    "page-type": "software",
    "site-kind": "software",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffefa" } /* --brand-paper */,
    { media: "(prefers-color-scheme: dark)", color: "#17191f" } /* --brand-ink */,
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-type="software"
      data-radius="soft"
      data-buttons="solid"
      data-motion="on"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" enableSystem={false} disableTransitionOnChange>
          {children}
          <WaveTransition />
        </ThemeProvider>
      </body>
    </html>
  );
}
