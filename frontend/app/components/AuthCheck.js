"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function AuthCheck({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = sessionStorage.getItem("userToken");

      if (!token) {
        if (pathname !== "/") router.replace("/");
        else setAuthorized(true);
        return;
      }

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/projects/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (res.ok) {
          setAuthorized(true);
        } else {
          sessionStorage.removeItem("userToken");
          router.replace("/");
        }
      } catch {
        router.replace("/");
      }
    };

    checkAuth();
  }, [pathname, router]);

  if (!authorized) return null;

  return children;
}
