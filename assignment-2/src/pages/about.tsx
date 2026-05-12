import Footer from "@/components/footer";
import Navbar from "../components/navbar";

// About page which is currently not filled with life
export default function About() {
  return (
    <div className="min-h-screen flex flex-col items-center p-4">
      <Navbar />
      <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
        About VenueCom
      </h1>

      <Footer />
    </div>
  );
}
