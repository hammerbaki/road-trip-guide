import { useEffect, useState, type ComponentType } from "react";
import { modules as discoveredModules } from "./.generated/mockup-components";

import Slide1 from "./components/mockups/Slide1";
import Slide2 from "./components/mockups/Slide2";
import Slide3 from "./components/mockups/Slide3";
import Slide4 from "./components/mockups/Slide4";
import Slide5 from "./components/mockups/Slide5";
import Slide6 from "./components/mockups/Slide6";
import Slide7 from "./components/mockups/Slide7";
import Slide8 from "./components/mockups/Slide8";
import Slide9 from "./components/mockups/Slide9";
import Slide10 from "./components/mockups/Slide10";

const SLIDES: ComponentType[] = [
  Slide1, Slide2, Slide3, Slide4, Slide5,
  Slide6, Slide7, Slide8, Slide9, Slide10,
];

const TOTAL_SLIDES = SLIDES.length;

type ModuleMap = Record<string, () => Promise<Record<string, unknown>>>;

function _resolveComponent(
  mod: Record<string, unknown>,
  name: string,
): ComponentType | undefined {
  const fns = Object.values(mod).filter(
    (v) => typeof v === "function",
  ) as ComponentType[];
  return (
    (mod.default as ComponentType) ||
    (mod.Preview as ComponentType) ||
    (mod[name] as ComponentType) ||
    fns[fns.length - 1]
  );
}

function PreviewRenderer({
  componentPath,
  modules,
}: {
  componentPath: string;
  modules: ModuleMap;
}) {
  const [Component, setComponent] = useState<ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setComponent(null);
    setError(null);

    async function loadComponent(): Promise<void> {
      const key = `./components/mockups/${componentPath}.tsx`;
      const loader = modules[key];
      if (!loader) {
        setError(`No component found at ${componentPath}.tsx`);
        return;
      }

      try {
        const mod = await loader();
        if (cancelled) {
          return;
        }
        const name = componentPath.split("/").pop()!;
        const comp = _resolveComponent(mod, name);
        if (!comp) {
          setError(
            `No exported React component found in ${componentPath}.tsx\n\nMake sure the file has at least one exported function component.`,
          );
          return;
        }
        setComponent(() => comp);
      } catch (e) {
        if (cancelled) {
          return;
        }

        const message = e instanceof Error ? e.message : String(e);
        setError(`Failed to load preview.\n${message}`);
      }
    }

    void loadComponent();

    return () => {
      cancelled = true;
    };
  }, [componentPath, modules]);

  if (error) {
    return (
      <pre style={{ color: "red", padding: "2rem", fontFamily: "system-ui" }}>
        {error}
      </pre>
    );
  }

  if (!Component) return null;

  return <Component />;
}

function getBasePath(): string {
  return import.meta.env.BASE_URL.replace(/\/$/, "");
}

function SlideViewer({ slideIndex }: { slideIndex: number }) {
  const SlideComponent = SLIDES[slideIndex];
  const basePath = getBasePath();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        if (slideIndex < TOTAL_SLIDES - 1) {
          window.location.href = `${basePath}/slide${slideIndex + 2}`;
        }
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        if (slideIndex > 0) {
          window.location.href = `${basePath}/slide${slideIndex}`;
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [slideIndex, basePath]);

  if (!SlideComponent) return null;
  return <SlideComponent />;
}

function AllSlides() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem", padding: "2rem", background: "#111" }}>
      {SLIDES.map((SlideComponent, i) => (
        <div key={i} style={{ width: "100%", maxWidth: "1200px", margin: "0 auto", aspectRatio: "16/9", overflow: "hidden", borderRadius: "8px", boxShadow: "0 4px 20px rgba(0,0,0,0.4)" }}
          className="[&_.w-screen]:!w-full [&_.h-screen]:!h-full">
          <SlideComponent />
        </div>
      ))}
    </div>
  );
}

function getRoute(): { type: "slide"; index: number } | { type: "allSlides" } | { type: "preview"; path: string } | { type: "gallery" } {
  const basePath = getBasePath();
  const { pathname } = window.location;
  const local =
    basePath && pathname.startsWith(basePath)
      ? pathname.slice(basePath.length) || "/"
      : pathname;

  const cleanLocal = local.replace(/\/$/, "") || "/";

  const slideMatch = cleanLocal.match(/^\/slide(\d+)$/);
  if (slideMatch) {
    const num = parseInt(slideMatch[1], 10);
    if (num >= 1 && num <= TOTAL_SLIDES) {
      return { type: "slide", index: num - 1 };
    }
  }

  if (cleanLocal.toLowerCase() === "/allslides") {
    return { type: "allSlides" };
  }

  const previewMatch = cleanLocal.match(/^\/preview\/(.+)$/);
  if (previewMatch) {
    return { type: "preview", path: previewMatch[1] };
  }

  return { type: "gallery" };
}

function App() {
  const route = getRoute();
  const basePath = getBasePath();

  if (route.type === "slide") {
    return <SlideViewer slideIndex={route.index} />;
  }

  if (route.type === "allSlides") {
    return <AllSlides />;
  }

  if (route.type === "preview") {
    return (
      <PreviewRenderer
        componentPath={route.path}
        modules={discoveredModules}
      />
    );
  }

  if (typeof window !== "undefined") {
    window.location.href = `${basePath}/slide1`;
    return null;
  }

  return null;
}

export default App;
