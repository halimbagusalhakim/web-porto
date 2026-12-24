import { Suspense } from "react";
import { Nav } from "@/components/Nav";
import { Particles } from "@/components/Particles";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./site.css";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <Particles />
      <Suspense>
        <SmoothScroll />
        <Nav />
      </Suspense>
      {children}
    </div>
  );
}
