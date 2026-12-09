"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { leotaroFree, satoshiLight } from "@/libs/fonts";
import styles from "@/public/css/art-vault-bd.module.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const CONFIG = { spacingX: 45, pWidth: 14, pHeight: 18, camZ: 30, wallAngleY: -0.25 };
const MAX_SLIDES = 4;

const GET_ARTIST_NAME_QUERY = `
  query GetArtistNameById($artistId: String!) {
    getArtistNameById(artistId: $artistId)
  }
`;

const getResponsiveScale = () => {
  const w = window.innerWidth;
  if (w <= 480) return 0.6;
  if (w <= 768) return 0.7;
  if (w <= 1024) return 0.75;
  if (w <= 1400) return 0.9;
  return 1;
};

export interface ArtworkItem {
  id: string;
  title: string;
  image: string;
  description: string;
  year: number | string;
  medium: string;
  artist_id: string;
}

interface ArtworkInterface {
  artworksDescriptions: ArtworkItem[];
  graphqlEndpoint?: string;
}

function shuffleAndLimit<T>(items: T[], limit: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, limit);
}

function splitTitle(title: string): [string, string] {
  const clean = title.trim();
  const words = clean.split(/\s+/);
  if (words.length <= 1) return [clean, ""];
  const mid = Math.ceil(words.length / 2);
  return [`${words.slice(0, mid).join(" ")} `, words.slice(mid).join(" ")];
}

async function fetchArtistName(artistId: string, endpoint: string): Promise<string> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: GET_ARTIST_NAME_QUERY,
      variables: { artistId },
    }),
  });

  if (!res.ok) return "Unknown";
  const json = await res.json();
  return json?.data?.getArtistNameById || "Unknown";
}

let layoutScale = getResponsiveScale();

export default function ArtVaultBg({
  artworksDescriptions,
  graphqlEndpoint = "/api/graphql",
}: ArtworkInterface) {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [artistNames, setArtistNames] = useState<Record<string, string>>({});

  const selectedArtworks = useMemo(() => {
    if (!artworksDescriptions || artworksDescriptions.length === 0) return [];
    return shuffleAndLimit(artworksDescriptions, MAX_SLIDES);
  }, [artworksDescriptions]);

  useEffect(() => {
    if (selectedArtworks.length === 0) return;
    let cancelled = false;

    const uniqueIds = Array.from(
      new Set(selectedArtworks.map((art) => art.artist_id).filter(Boolean))
    );

    Promise.all(
      uniqueIds.map(async (id) => {
        const name = await fetchArtistName(id, graphqlEndpoint);
        return [id, name] as const;
      })
    ).then((entries) => {
      if (cancelled) return;
      setArtistNames(Object.fromEntries(entries));
    });

    return () => {
      cancelled = true;
    };
  }, [selectedArtworks, graphqlEndpoint]);

  const slides = useMemo(
    () =>
      selectedArtworks.map((item) => ({
        ...item,
        titleLines: splitTitle(item.title),
        artist: artistNames[item.artist_id] ?? "...",
      })),
    [selectedArtworks, artistNames]
  );

  useLayoutEffect(() => {
    const container = containerRef.current;
    const canvasHost = canvasRef.current;
    if (!container || !canvasHost || selectedArtworks.length === 0) return;

    window.scrollTo(0, 0);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const slideCount = selectedArtworks.length;
    const totalDist = Math.max(0, (slideCount - 1) * CONFIG.spacingX);

    const slideEls = Array.from(container.querySelectorAll<HTMLElement>("[data-slide]"));
    let activeIndex = -1;
    const setActive = (index: number) => {
      if (index === activeIndex) return;
      activeIndex = index;
      slideEls.forEach((el, i) => el.classList.toggle("active", i === index));
    };
    setActive(0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, finePointer ? 2 : 1.5));
    canvasHost.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf7f7f5);
    scene.fog = new THREE.Fog(0xf7f7f5, 10, 110);

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, CONFIG.camZ);

    const galleryGroup = new THREE.Group();
    galleryGroup.rotation.y = CONFIG.wallAngleY;
    galleryGroup.position.x = 8;
    galleryGroup.scale.setScalar(layoutScale);
    scene.add(galleryGroup);

    const scrollStatus = { current: 0 };

    const positionCamera = () => {
      const val = scrollStatus.current * layoutScale;
      camera.position.x = val * Math.cos(CONFIG.wallAngleY);
      camera.position.z = CONFIG.camZ - val * Math.sin(CONFIG.wallAngleY);
    };

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin("anonymous");
    const planeGeo = new THREE.PlaneGeometry(CONFIG.pWidth, CONFIG.pHeight);
    const textures: THREE.Texture[] = [];

    selectedArtworks.forEach((slide, i) => {
      const group = new THREE.Group();
      group.position.set(i * CONFIG.spacingX, 0, 0);

      const texture = textureLoader.load(slide.image);
      texture.colorSpace = THREE.SRGBColorSpace;
      textures.push(texture);

      const mesh = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: texture }));
      const outline = new THREE.LineSegments(
        new THREE.EdgesGeometry(planeGeo),
        new THREE.LineBasicMaterial({ color: 0x222222 })
      );
      const shadow = new THREE.Mesh(
        planeGeo,
        new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.15 })
      );
      shadow.position.set(0.8, -0.8, -0.5);

      group.add(shadow, mesh, outline);
      galleryGroup.add(group);
    });

    const ctx = gsap.context(() => {
      if (totalDist === 0) return;

      gsap
        .timeline({
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: `+=${totalDist * 20}`,
            pin: true,
            refreshPriority: 1,
            scrub: reduceMotion ? true : 1,
          },
        })
        .to(scrollStatus, {
          current: totalDist,
          ease: "none",
          onUpdate: () => {
            positionCamera();
            setActive(Math.round(scrollStatus.current / CONFIG.spacingX));
          },
        });
    }, container);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 100);

    let frameId = 0;
    let running = false;
    let inView = true;
    const loop = () => {
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(loop);
    };
    const update = () => {
      const shouldRun = inView && !document.hidden;
      if (shouldRun && !running) {
        running = true;
        loop();
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(frameId);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(container);
    document.addEventListener("visibilitychange", update);
    update();

    let onMouseMove: ((e: MouseEvent) => void) | null = null;
    if (finePointer && !reduceMotion) {
      const rotX = gsap.quickTo(camera.rotation, "x", { duration: 0.5 });
      const rotY = gsap.quickTo(camera.rotation, "y", { duration: 0.5 });
      onMouseMove = (e) => {
        rotX(-(e.clientY / window.innerHeight) * 2 * 0.05 + 0.05);
        rotY(-((e.clientX / window.innerWidth) * 2 - 1) * 0.05);
      };
      window.addEventListener("mousemove", onMouseMove);
    }

    let lastWidth = window.innerWidth;
    const handleResize = () => {
      const w = window.innerWidth;
      if (!finePointer && w === lastWidth) return;
      lastWidth = w;

      layoutScale = getResponsiveScale();
      galleryGroup.scale.setScalar(layoutScale);
      positionCamera();

      camera.aspect = w / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(w, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.clearTimeout(refreshTimer);
      running = false;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("resize", handleResize);
      if (onMouseMove) window.removeEventListener("mousemove", onMouseMove);
      ctx.revert();

      galleryGroup.traverse((obj) => {
        const o = obj as THREE.Mesh | THREE.LineSegments;
        o.geometry?.dispose();
        const materials = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        materials.forEach((m) => m.dispose());
      });
      textures.forEach((t) => t.dispose());
      planeGeo.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [selectedArtworks]);

  if (slides.length === 0) {
    return null;
  }

  return (
    <section ref={containerRef} id="gallery-wrapper" className={styles.galleryWrapper}>
      <Link href="/" className={`${styles.logo} ${leotaroFree.className}`}>
        ART VAULT GALLERY
      </Link>
      <div className={styles.canvasWp}>
        <div ref={canvasRef} className={styles.canvasContainer} aria-hidden="true" />
      </div>

      <div className={styles.uiLayer}>
        {slides.map((slide, i) => (
          <div key={slide.id} data-slide id={`slide-${i}`} className={styles.slideContent}>
            <span className={styles.catalogueNumber}>{String(i + 1).padStart(2, "0")} / Collection</span>
            <h2 className={leotaroFree.className}>
              {slide.titleLines[0]}
              {slide.titleLines[1] && (
                <>
                  <br />
                  {slide.titleLines[1]}
                </>
              )}
            </h2>
            <div className={`${styles.description} ${satoshiLight.className}`}>{slide.description}</div>
            <div className={styles.metaGrid}>
              <span className={styles.metaLabel}>Artist</span>
              <span className={styles.metaValue}>{slide.artist}</span>
              <span className={styles.metaLabel}>Year</span>
              <span className={styles.metaValue}>{slide.year}</span>
              <span className={styles.metaLabel}>Medium</span>
              <span className={styles.metaValue}>{slide.medium}</span>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.scrollHint}>Scroll to explore</div>
    </section>
  );
}