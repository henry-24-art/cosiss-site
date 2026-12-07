import { Navbar } from "../../components/layout/navbar";

/** No footer here: the Contact page carries it, so the other pages end where their own content ends. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (<><Navbar /><main id="main">{children}</main></>);
}
