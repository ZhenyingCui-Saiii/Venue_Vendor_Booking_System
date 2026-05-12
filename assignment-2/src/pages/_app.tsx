import "@/styles/globals.css";
import "@/styles/list-styles.css";

import type { AppProps } from "next/app";
import { useRouter } from "next/router";

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  return (
    <div key={router.pathname} className="page-transition">
      <Component {...pageProps} />
    </div>
  );
}
