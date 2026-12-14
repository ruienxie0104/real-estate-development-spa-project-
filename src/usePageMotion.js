import { useEffect } from "react";

const clampProgress = (value) => Math.max(0, Math.min(1, value));

export function usePageMotion(main, progress) {
  useEffect(() => {
    const scenes = [...main.current.querySelectorAll("[data-scene]")];
    const reveals = main.current.querySelectorAll("[data-reveal], [data-scene]");
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let observer;
    let frame = 0;

    function updateScroll() {
      frame = 0;
      const height = window.innerHeight;
      const distance = document.documentElement.scrollHeight - height;
      const readingProgress = distance > 0 ? clampProgress(window.scrollY / distance) : 0;
      const sceneOffsets = scenes.map((scene) => {
        const rect = scene.getBoundingClientRect();
        return 2 * clampProgress((height - rect.top) / (height + rect.height)) - 1;
      });

      progress.current.style.setProperty("--reading-progress", readingProgress);
      scenes.forEach((scene, index) => {
        scene.style.setProperty("--scene-offset", sceneOffsets[index].toFixed(3));
      });
    }

    function requestUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateScroll);
    }

    function stop() {
      observer?.disconnect();
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      window.cancelAnimationFrame(frame);
      frame = 0;
    }

    function syncPreference() {
      stop();
      if (!motion.matches) return;

      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver((entries) => {
          for (const { isIntersecting, target } of entries) {
            if (!isIntersecting) continue;
            target.classList.add("is-revealed");
            observer.unobserve(target);
          }
        }, { rootMargin: "0px 0px 44px" });

        for (const element of reveals) {
          if (!element.classList.contains("is-revealed")) observer.observe(element);
        }
      }

      window.addEventListener("scroll", requestUpdate, { passive: true });
      window.addEventListener("resize", requestUpdate);
      requestUpdate();
    }

    syncPreference();
    motion.addEventListener("change", syncPreference);
    return () => {
      stop();
      motion.removeEventListener("change", syncPreference);
    };
  }, [main, progress]);
}
