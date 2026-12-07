import { IntroFirst } from "../../../components/intro/intro-first";
import { Pager } from "../../../components/motion/pager";
import { Footer } from "../../../components/layout/footer";
import { HeroSection } from "../../../components/home/hero-section";
import { AboutSection } from "../../../components/home/about-section";
import { WordHighlightBand } from "../../../components/home/word-highlight-band";
import { ActivitiesSection } from "../../../components/home/activities-section";
import { EventsSection } from "../../../components/home/events-section";
import { NewsSection } from "../../../components/home/news-section";
import { RecognitionSection } from "../../../components/home/recognition-section";
import { PartnersSection } from "../../../components/home/partners-section";
import { ConnectSection } from "../../../components/home/connect-section";
import { JoinSection } from "../../../components/home/join-section";

/** The home page is a set of separate pages. The visitor moves between them with the navigation tabs;
 *  scrolling only ever moves within the page that is on screen. */
export default function HomePage() {
  return (
    <>
      <IntroFirst />
      <Pager
        pages={{
          home: <HeroSection />,
          about: (<><AboutSection /><WordHighlightBand /></>),
          activities: <ActivitiesSection />,
          events: <EventsSection />,
          news: <NewsSection />,
          recognition: <RecognitionSection />,
          partners: <PartnersSection />,
          connect: <ConnectSection />,
          contact: (<><JoinSection /><Footer /></>),
        }}
      />
    </>
  );
}
