import Link from "next/link";
import { Footer } from "../../../components/layout/footer";

const STAND_IN_CREDITS = [
  {
    subject: "Computer science lab collaboration",
    by: "Nihar Chakravarti",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    page: "https://commons.wikimedia.org/wiki/File:Group_Work_in_a_Computer_Science_Lab.jpg",
  },
  {
    subject: "Source code on workstation display",
    by: "Markus Spiske",
    licence: "CC0",
    licenceUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    page: "https://commons.wikimedia.org/wiki/File:Code_on_computer_monitor_(Unsplash).jpg",
  },
  {
    subject: "Developer workshop table",
    by: "Claudia.Garad",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    page: "https://commons.wikimedia.org/wiki/File:Coding-Workshop-Sunday-Commons.jpg",
  },
  {
    subject: "Structured server rack cabling",
    by: "Carl Lender",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    page: "https://commons.wikimedia.org/wiki/File:Datacenter_Server_Racks_(22370909788).jpg",
  },
  {
    subject: "Code syntax close-up",
    by: "Markus Spiske",
    licence: "CC0",
    licenceUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    page: "https://commons.wikimedia.org/wiki/File:Colorful_code_(Unsplash).jpg",
  },
  {
    subject: "University lecture hall",
    by: "Garden Sprite",
    licence: "CC0",
    licenceUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    page: "https://commons.wikimedia.org/wiki/File:Ohio_University_Lecture_Hall.jpg",
  },
  {
    subject: "Student team demo presentation",
    by: "Vicente Méndez C",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    page: "https://commons.wikimedia.org/wiki/File:Hackathon_Arpa_2025.jpg",
  },
];

export default function CreditsPage() {
  return (
    <>
    <section className="mx-auto max-w-4xl px-5 py-20 lg:py-32">
      <p className="mb-6 text-sm font-bold text-primary">Credits</p>
      <h1 className="display text-[clamp(3rem,8vw,6rem)]">
        Photograph <em>credits</em>
      </h1>
      <p className="mt-4 text-muted-foreground">
        Stand-in campus, lab, and developer photography used on the COSISS site until society photography is uploaded, sourced from Wikimedia Commons under open licences.
      </p>

      <ul className="mt-10 divide-y border-y">
        {STAND_IN_CREDITS.map((item) => (
          <li key={item.page} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-medium text-foreground">{item.subject}</p>
              <p className="text-sm text-muted-foreground">Photograph by {item.by}</p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <a
                href={item.licenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                {item.licence}
              </a>
              <a
                href={item.page}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline underline-offset-4 hover:text-foreground"
              >
                Source file
              </a>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-10">
        <Link href="/home" className="font-medium text-primary underline underline-offset-4 hover:text-foreground">
          Back to COSISS homepage
        </Link>
      </div>
    </section>
    <Footer />
    </>
  );
}
