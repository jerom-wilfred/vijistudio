"use client";

import { FormEvent, MouseEvent as ReactMouseEvent, useEffect, useRef, useState } from "react";
import content from "../data/content.json";

type GalleryPhoto = {
  src: string;
  alt: string;
  category: string;
  title: string;
  size: "portrait" | "landscape" | "square";
};

const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=Gokulam+Complex+Marappalam+Madukkarai+Coimbatore+641105";

export default function Home() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const heroCanvasRef = useRef<HTMLCanvasElement>(null);
  const [heroThreeReady, setHeroThreeReady] = useState(false);

  useEffect(() => {
    fetch("/gallery.json")
      .then((response) => response.json())
      .then((data: GalleryPhoto[]) => setPhotos(data))
      .catch(() => setPhotos([]));
  }, []);

  useEffect(() => {
    if (selectedPhoto && dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }, [selectedPhoto]);

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = heroCanvasRef.current;
    if (!hero || !canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let observer: IntersectionObserver | null = null;

    const start = async () => {
      const probe = document.createElement("canvas");
      const hasWebGl =
        Boolean(probe.getContext("webgl2")) ||
        Boolean(probe.getContext("webgl"));
      if (!hasWebGl) return;

      try {
        const THREE = await import("three");
        if (disposed) return;

        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
        camera.position.set(0, 0, 8.8);

        scene.add(new THREE.AmbientLight(0xffffff, 2.2));
        const keyLight = new THREE.DirectionalLight(0xfff7e8, 2.4);
        keyLight.position.set(-3, 5, 8);
        scene.add(keyLight);

        const gallery = new THREE.Group();
        scene.add(gallery);

        const loader = new THREE.TextureLoader();
        const makePhoto = (
          image: string,
          width: number,
          height: number,
          rotation: number,
          position: [number, number, number],
        ) => {
          const photoGroup = new THREE.Group();
          photoGroup.position.set(...position);
          photoGroup.rotation.z = rotation;

          const photoTexture = loader.load(image);
          photoTexture.colorSpace = THREE.SRGBColorSpace;
          const photo = new THREE.Mesh(
            new THREE.PlaneGeometry(width, height),
            new THREE.MeshStandardMaterial({ map: photoTexture, roughness: 0.82 }),
          );
          photo.position.z = 0;
          photoGroup.add(photo);

          const shadow = new THREE.Mesh(
            new THREE.PlaneGeometry(width * 1.12, height * 1.12),
            new THREE.MeshBasicMaterial({
              color: 0x241c14,
              transparent: true,
              opacity: 0.10,
              depthWrite: false,
            }),
          );
          shadow.position.set(0.12, -0.14, -0.04);
          photoGroup.add(shadow);
          gallery.add(photoGroup);
          return photoGroup;
        };

        makePhoto("/images/studio-02.webp", 2.45, 3.15, -0.10, [-2.35, 0.35, -0.8]);
        makePhoto("/images/studio-01.webp", 2.75, 3.55, -0.02, [0.25, -0.15, 0.35]);
        makePhoto("/images/studio-06.webp", 2.15, 2.35, 0.10, [2.55, -0.65, -0.25]);

        let pointerX = 0;
        let pointerY = 0;
        const onPointerMove = (event: PointerEvent) => {
          if (reducedMotion || event.pointerType === "touch") return;
          const rect = hero.getBoundingClientRect();
          pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.25;
          pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.18;
        };
        hero.addEventListener("pointermove", onPointerMove);

        const resize = () => {
          const rect = canvas.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          renderer.setSize(rect.width, rect.height, false);
          camera.aspect = rect.width / rect.height;
          camera.updateProjectionMatrix();
        };
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(canvas);
        resize();

        let frameId = 0;
        const render = () => {
          if (disposed) return;
          const rect = hero.getBoundingClientRect();
          const scrollProgress = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));

          gallery.rotation.x += (pointerY - gallery.rotation.x) * 0.035;
          gallery.rotation.y += (pointerX - gallery.rotation.y) * 0.035;
          gallery.position.z += (scrollProgress * 1.15 - gallery.position.z) * 0.045;

          if (!reducedMotion) {
            gallery.position.y = Math.sin(performance.now() * 0.00045) * 0.06;
          }

          renderer.render(scene, camera);
          if (!reducedMotion) frameId = requestAnimationFrame(render);
        };

        setHeroThreeReady(true);
        render();

        const cleanup = () => {
          hero.removeEventListener("pointermove", onPointerMove);
          resizeObserver.disconnect();
          cancelAnimationFrame(frameId);
          scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
              object.geometry.dispose();
              if (Array.isArray(object.material)) {
                object.material.forEach((material) => material.dispose());
              } else {
                object.material.dispose();
              }
            }
          });
          renderer.dispose();
        };

        (canvas as HTMLCanvasElement & { __heroCleanup?: () => void }).__heroCleanup = cleanup;
      } catch {
        setHeroThreeReady(false);
      }
    };

    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void start();
          observer?.disconnect();
        }
      },
      { rootMargin: "120px" },
    );
    observer.observe(hero);

    return () => {
      disposed = true;
      observer?.disconnect();
      const cleanupCanvas = canvas as HTMLCanvasElement & { __heroCleanup?: () => void };
      cleanupCanvas.__heroCleanup?.();
      delete cleanupCanvas.__heroCleanup;
    };
  }, []);

  const visiblePhotos =
    activeFilter === "All"
      ? photos
      : photos.filter((photo) => photo.category === activeFilter);

  const openLightbox = (photo: GalleryPhoto) => setSelectedPhoto(photo);

  const closeLightbox = () => {
    dialogRef.current?.close();
    setSelectedPhoto(null);
  };

  const moveHeroFrames = (event: ReactMouseEvent<HTMLElement>) => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty("--hero-tilt-x", `${y * -7}deg`);
    event.currentTarget.style.setProperty("--hero-tilt-y", `${x * 9}deg`);
  };

  const resetHeroFrames = (event: ReactMouseEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--hero-tilt-x", "0deg");
    event.currentTarget.style.setProperty("--hero-tilt-y", "0deg");
  };

  const submitBooking = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get("name");
    const phone = form.get("phone");
    const interest = form.get("interest");
    const date = form.get("date");
    const message = form.get("message");
    const text = [
      "Hello VIJI STUDIO!",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Interested in: ${interest}`,
      `Preferred date: ${date || "Not specified"}`,
      `Details: ${message || "Not specified"}`,
    ].join("\n");
    window.open(
      `https://wa.me/919597393650?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <main className={`album${darkMode ? " theme-dark" : ""}`}>
      <header className="album-header">
        <a className="wordmark" href="#top" aria-label="Viji Studio home">
          VIJI STUDIO
          <small>Every Moment Matters</small>
        </a>
        <button
          className="menu-button"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
        <nav className={menuOpen ? "open" : ""} aria-label="Main navigation">
          <a href="#gallery" onClick={() => setMenuOpen(false)}>Gallery</a>
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#products" onClick={() => setMenuOpen(false)}>Products</a>
          <a href="#booking" onClick={() => setMenuOpen(false)}>Packages</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
        </nav>
        <div className="header-actions">
          <button
            className="theme-switch"
            type="button"
            aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"}
            aria-pressed={darkMode}
            onClick={() => setDarkMode((dark) => !dark)}
          >
            <span aria-hidden="true">{darkMode ? "☀" : "◐"}</span>
          </button>
          <a
            className="header-whatsapp"
            href="https://wa.me/919597393650?text=Hi%20Viji%20Studio!"
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp
          </a>
        </div>
      </header>

      <section
        className={`hero${heroThreeReady ? " hero-three-ready" : ""}`}
        id="top"
        ref={heroRef}
        onMouseMove={moveHeroFrames}
        onMouseLeave={resetHeroFrames}
      >
        <canvas
          ref={heroCanvasRef}
          className="hero-canvas"
          aria-hidden="true"
        />
        <div className="hero-fallback" aria-label="A selection of wedding photographs">
          <figure className="hero-frame hero-frame-back">
            <img src="/images/studio-02.webp" alt="" loading="eager" />
          </figure>
          <figure className="hero-frame hero-frame-main">
            <img
              src="/images/studio-01.webp"
              alt="Wedding couple photographed by Viji Studio"
              fetchPriority="high"
            />
          </figure>
          <figure className="hero-frame hero-frame-side">
            <img src="/images/studio-06.webp" alt="" loading="eager" />
          </figure>
        </div>
        <div className="hero-copy">
          <p className="overline">Photography · Photo Printing · Personalised Gifts</p>
          <h1>Every moment deserves to be remembered.</h1>
          <p>
            Portraits, couples, families and products captured in Madukkarai,
            and transformed into prints, frames, albums and gifts you will keep.
          </p>
          <a
            className="solid-link"
            href="https://wa.me/919597393650?text=Hi%20Viji%20Studio!%20I'd%20like%20to%20book%20a%20photoshoot."
            target="_blank"
            rel="noreferrer"
          >
            Book on WhatsApp <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <section className="gallery-section" id="gallery">
        <div className="section-heading">
          <p className="overline">Monthly Featured Gallery</p>
          <h2>A collection of moments.</h2>
        </div>
        <div className="gallery-toolbar">
          <div className="filters" role="tablist" aria-label="Filter featured photography">
            {["All", "Portraits", "Couples", "Family", "Outdoor", "Passport & ID", "Products"].map((filter) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === filter}
                className={activeFilter === filter ? "active" : ""}
                onClick={() => setActiveFilter(filter)}
                key={filter}
              >
                {filter}
              </button>
            ))}
          </div>
          <span>{String(visiblePhotos.length).padStart(2, "0")} photographs</span>
        </div>
        <div className="photo-mosaic">
          {visiblePhotos.map((photo) => (
            <button
              type="button"
              className={`photo-item ${photo.size}`}
              onClick={() => openLightbox(photo)}
              aria-label={`View ${photo.title} full screen`}
              key={photo.src}
            >
              <img src={photo.src} alt={photo.alt} loading="lazy" />
              <span>
                <b>{photo.title}</b>
                <small>{photo.category}</small>
              </span>
            </button>
          ))}
        </div>
        {visiblePhotos.length === 0 && (
          <p className="empty-gallery">No monthly photographs are available in gallery.json.</p>
        )}
      </section>

      <dialog
        className="lightbox"
        ref={dialogRef}
        onClose={() => setSelectedPhoto(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeLightbox();
        }}
        aria-label="Full screen photograph"
      >
        {selectedPhoto && (
          <>
            <button type="button" className="lightbox-close" onClick={closeLightbox} aria-label="Close photograph">×</button>
            <img src={selectedPhoto.src} alt={selectedPhoto.alt} />
            <p>{selectedPhoto.title}</p>
          </>
        )}
      </dialog>

      <section className="services" id="services">
        <div className="section-heading">
          <p className="overline">Services</p>
          <h2>Made with care, finished professionally.</h2>
        </div>
        <div className="service-list">
          {content.services.map((service, index) => (
            <article key={service.title}>
              <div className="service-number">0{index + 1}</div>
              <div className="service-copy">
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <ul>
                  {service.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <a
                href={`https://wa.me/919597393650?text=${encodeURIComponent(`Hi Viji Studio! I'd like to know more about ${service.title}.`)}`}
                target="_blank"
                rel="noreferrer"
              >
                Enquire ↗
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="products" id="products">
        <div className="section-heading">
          <p className="overline">Prints & Keepsakes</p>
          <h2>Your photos, printed and personalised.</h2>
        </div>
        <div className="catalogue">
          {content.products.map((product, index) => (
            <article key={product.title}>
              <span className="catalogue-index">{String(index + 1).padStart(2, "0")}</span>
              <img src={product.image} alt={product.title} loading="lazy" />
              <div>
                <h3>{product.title}</h3>
                <p>{product.description}</p>
                <a
                  href={`https://wa.me/919597393650?text=${encodeURIComponent(`Hi Viji Studio! I'm interested in ${product.title}. Please share details and price.`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Enquire
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="booking" id="booking">
        <div className="booking-intro">
          <p className="overline">Packages & Booking</p>
          <h2>Tell us what you have in mind.</h2>
          <p>Every package can be customised. The source lists sample packages and asks customers to confirm today&apos;s price and offers on WhatsApp.</p>
        </div>
        <div className="package-list">
          {content.packages.map((item) => (
            <article key={item.title}>
              <p>{item.category}</p>
              <h3>{item.title}</h3>
              <strong>{item.price}</strong>
              <ul>
                {item.includes.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </article>
          ))}
        </div>
        <form className="booking-form" onSubmit={submitBooking}>
          <p className="overline">Send your details</p>
          <label>
            Your name *
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Phone number *
            <input name="phone" required type="tel" autoComplete="tel" />
          </label>
          <label>
            Interested in
            <select name="interest" defaultValue="">
              <option value="">Choose a package or service</option>
              {content.packages.map((item) => <option value={item.title} key={item.title}>{item.title}</option>)}
              {content.services.map((service) => <option value={service.title} key={service.title}>{service.title}</option>)}
            </select>
          </label>
          <label>
            Preferred date
            <input name="date" type="date" />
          </label>
          <label className="full">
            Tell us more
            <textarea name="message" rows={4} />
          </label>
          <button type="submit" className="solid-link">
            Continue on WhatsApp <span aria-hidden="true">↗</span>
          </button>
        </form>
      </section>

      <section className="how" aria-label="How booking works">
        <p className="overline">How It Works</p>
        <ol>
          {content.howItWorks.map((step, index) => (
            <li key={step.title}>
              <span>{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="about" id="about">
        <div className="about-image">
          <img src="/images/studio.CY-DDrwm_Z27JBKl.webp" alt="Inside Viji Studio" loading="lazy" />
        </div>
        <div className="about-copy">
          <p className="overline">About the Studio</p>
          <h2>Where every moment matters.</h2>
          <blockquote>{content.about.story}</blockquote>
          <p>{content.about.promise}</p>
          <ul>
            {content.about.values.map((value) => <li key={value}>{value}</li>)}
          </ul>
        </div>
      </section>

      <footer className="contact" id="contact">
        <div>
          <p className="overline">Contact</p>
          <h2>Visit the studio or say hello.</h2>
        </div>
        <address>
          <span>Studio</span>
          <p>{content.contact.address}</p>
          <a href={mapUrl} target="_blank" rel="noreferrer">Open in Google Maps ↗</a>
        </address>
        <div className="contact-phones">
          <span>Call</span>
          {content.contact.phones.map((phone) => (
            <a href={`tel:+91${phone.replace(/\s/g, "")}`} key={phone}>+91 {phone}</a>
          ))}
        </div>
        <a
          className="solid-link"
          href="https://wa.me/919597393650?text=Hi%20Viji%20Studio!"
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp us
        </a>
        <p className="copyright">© 2026 VIJI STUDIO</p>
      </footer>
    </main>
  );
}
