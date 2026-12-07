import { WelcomeGate } from "../components/intro/welcome-gate";

/** "/" is the welcome page only: no navbar, no footer. The website itself lives at /home. */
export default function WelcomePage() {
  return <WelcomeGate />;
}
