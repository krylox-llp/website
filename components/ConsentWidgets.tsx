"use client";

import dynamic from "next/dynamic";

/*
 * Both widgets read localStorage, so they render only in the browser.
 * Next 15 allows `ssr: false` only inside a Client Component, hence this wrapper.
 */
const CookieBanner = dynamic(() => import("@/components/CookieBanner"), { ssr: false });
const ApolloTracker = dynamic(() => import("@/components/ApolloTracker"), { ssr: false });

export default function ConsentWidgets() {
  return (
    <>
      <CookieBanner />
      <ApolloTracker />
    </>
  );
}
