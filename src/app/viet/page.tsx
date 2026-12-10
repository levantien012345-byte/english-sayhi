"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Hanzi writing practice does not exist in English SayHi. Old links go to the home map. */
export default function Page() {
  const router = useRouter();
  useEffect(() => { router.replace("/"); }, [router]);
  return <p className="px-4 pt-16 text-center font-bold">...</p>;
}
