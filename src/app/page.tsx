
"use client";

import { useState } from "react";

const categories = ["All", "Weddings", "Portraits", "Events", "Products"];

const photos = [
  { title: "Golden Hour", type: "Weddings" },
  { title: "The Portrait Series", type: "Portraits" },
  { title: "Forever Begins", type: "Weddings" },
  { title: "Beautiful Celebrations", type: "Events" },
  { title: "Little Details", type: "Products" },
  { title: "A Day to Remember", type: "Events" },
];

const whatsapp =
  "https://wa.me/916369714909?text=" +
  encodeURIComponent("Hello Viji Studio! I would like to enquire about a photography booking.");

function BookingButton({ children }: { children: React.ReactNode }) {
  return (
    <a className="booking-button" href={whatsapp} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export default function Home() {
  const [active, setActive] = useState("All");

  const filteredPhotos =
    active === "All"
      ? photos
      : photos.filter((photo) => photo.type === active);

  return (
    <main>
      {/* NAVIGATION */}
      <header className="navbar">
        <a href="#" className="brand">VIJI STUDIO</a>

        <BookingButton>▣ Book on WhatsApp</BookingButton>

        <nav>
          <a href="#gallery">Gallery</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      {/* HERO */}
      <section className="hero">
        <div className="hero-photo">
          <span>YOUR WEDDING PHOTOGRAPH GOES HERE</span>
        </div>

        <div className="hero-shade" />

        <div className="hero-content">
          <p className="eyebrow">VIJI STUDIO · PHOTOGRAPHY</p>

          <h1>
            Quiet, Honest Moments
            <br />
            in Natural Light
          </h1>

          <p className="hero-description">
            Intimate weddings, editorial portraits, and
            thoughtful visual stories captured with care.
          </p>

          <BookingButton>Book via WhatsApp ↗</BookingButton>
        </div>
      </section>

      {/* GALLERY */}
      <section className="section gallery" id="gallery">
        <p className="eyebrow muted">A COLLECTION OF MOMENTS</p>
        <h2>Monthly Featured Gallery</h2>

        <div className="filters">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActive(category)}
              className={active === category ? "filter active" : "filter"}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="photo-grid">
          {filteredPhotos.map((photo, index) => (
            <article className="photo-card" key={photo.title}>
              <div className={`photo-placeholder photo-${index % 4}`}>
                <span>PHOTOGRAPH {String(index + 1).padStart(2, "0")}</span>
              </div>

              <div className="photo-caption">
                <h3>{photo.title}</h3>
                <span>{photo.type}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="section services" id="services">
        <p className="eyebrow muted">WHAT WE CAPTURE</p>
        <h2>Stories Worth Remembering</h2>

        <div className="service-grid">
          <article>
            <span>01 / WEDDINGS</span>
            <h3>Wedding Photography</h3>
            <p>
              Every emotion, every detail, and every moment
              that makes your day unforgettable.
            </p>
          </article>

          <article>
            <span>02 / PORTRAITS</span>
            <h3>Portrait Photography</h3>
            <p>
              Personal stories captured through beautiful
              light and thoughtful composition.
            </p>
          </article>

          <article>
            <span>03 / EVENTS</span>
            <h3>Events & Celebrations</h3>
            <p>
              The people, the atmosphere and the memories
              worth keeping forever.
            </p>
          </article>
        </div>
      </section>

      {/* CONTACT */}
      <section className="contact" id="contact">
        <p className="eyebrow">LET'S CREATE SOMETHING TIMELESS</p>
        <h2>Your Story Deserves to Be Remembered.</h2>
        <p>Have a date in mind? We'd love to hear about it.</p>
        <BookingButton>Start a Conversation ↗</BookingButton>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <a href="#" className="brand">VIJI STUDIO</a>
        <p>Capturing moments, preserving memories.</p>
        <a href={whatsapp} target="_blank" rel="noreferrer">
          WhatsApp: +91 63697 14909
        </a>
        <span>© 2026 Viji Studio. All rights reserved.</span>
      </footer>
    </main>
  );
}
