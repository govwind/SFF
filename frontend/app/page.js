
"use client";
import ShapeGrid from "@/components/ShapeGrid";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Header } from "@/components/ui/header";
import { toast } from "sonner";
export default function Home() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = input.trim();

    if (!token) {
      toast.error("Please enter your token.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        toast.error(
          res.status === 401 || res.status === 403
            ? "Invalid token. Please try again."
            : `Login failed (${res.status}).`
        );
        return;
      }

      sessionStorage.setItem("userToken", token);
      toast.success("Login successful!");
      router.push("/projects");
    } catch {
      toast.error("Can't connect to server");
    } finally {
      setLoading(false);
    }
  };


  return (

    <div className="relative min-h-screen w-full overflow-hidden bg-background">
      <div className="absolute inset-0 z-0">
        <ShapeGrid
          shape="square"
          direction="diagonal"
          lineColor="#e4e4e7"
          hoverColor="#18181b"
          hoverFillColor="#18181b"
          fillOpacity={0.15}
          cellSize={40}
          speed={0.5}
          tiltX={0}
          tiltY={0}
          rainbow={false}
          lineWidth={1}
          radius={1.5}
          trail={0.6}
          glow={0.35}
          twinkle={0}
          fade={1}
          clickCascade
          intro
        />
      </div>

      <main className="relative z-10 flex min-h-screen flex-col justify-center px-8 py-16 md:px-20 lg:px-28">

        <Header />

        <section className="w-full max-w-md">
          <div className="mb-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Admin access
            </p>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              Welcome back<span className="text-muted-foreground">.</span>
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Enter your admin token to access your projects and manage feature flags.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="password"
              placeholder="Enter your admin token"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="h-12 bg-background/80 backdrop-blur-md"
            />

            <button
              type="submit"
              disabled={loading}
              className="group flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Authenticating..." : "Continue"}
              {!loading && (
                <span className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              )}
            </button>
          </form>

          <p className="mt-5 text-xs text-muted-foreground">
            Your infrastructure. Your flags. Your control.
          </p>
        </section>

        <div className="absolute bottom-10 right-8 z-10 text-right md:bottom-12 md:right-20">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
            Built for independence
          </p>
          <h2 className="text-5xl font-black leading-[0.95] tracking-[-0.055em] sm:text-6xl md:text-7xl lg:text-8xl">
            Future is
            <br />
            <span className="text-muted-foreground">Self-Hosted.</span>
          </h2>
        </div>


        <div className="absolute bottom-8 right-8 hidden text-xs tracking-widest text-muted-foreground md:block">
          SSF / ADMIN
        </div>
      </main>
    </div>
  );

}
