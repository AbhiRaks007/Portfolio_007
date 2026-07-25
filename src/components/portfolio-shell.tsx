"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

import { GENRES, type GenreKey } from "@/lib/genres";
import type { GalleryPhoto } from "@/lib/gallery";

type GalleryResponse = {
  photos: GalleryPhoto[];
  genres: typeof GENRES;
};

export function PortfolioShell() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [activeGenre, setActiveGenre] = useState<GenreKey>(GENRES[0].key);
  const [loading, setLoading] = useState(true);
  const [showContact, setShowContact] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [uploadGenre, setUploadGenre] = useState<GenreKey>(GENRES[0].key);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);

  const groupedPhotos = useMemo(() => {
    const buckets = Object.fromEntries(GENRES.map((genre) => [genre.key, [] as GalleryPhoto[]])) as Record<GenreKey, GalleryPhoto[]>;

    for (const photo of photos) {
      buckets[photo.genre]?.push(photo);
    }

    return buckets;
  }, [photos]);

  const lightboxPhotos = useMemo(() => photos, [photos]);
  const selectedPhoto = lightboxIndex === null ? null : lightboxPhotos[lightboxIndex] ?? null;

  async function loadGallery() {
    setLoading(true);

    try {
      const response = await fetch("/api/gallery", { cache: "no-store" });
      const data = (await response.json()) as GalleryResponse;
      setPhotos(data.photos ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadGallery();
    checkAdminStatus();
  }, []);

  async function checkAdminStatus() {
    try {
      const response = await fetch("/api/admin/session");
      const data = (await response.json()) as { isAdmin: boolean };
      setIsAdmin(data.isAdmin);
    } catch {
      setIsAdmin(false);
    }
  }

  useEffect(() => {
    if (!selectedPhoto) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      }

      if (event.key === "ArrowLeft") {
        setLightboxIndex((current) => {
          if (current === null) return current;
          return (current - 1 + lightboxPhotos.length) % lightboxPhotos.length;
        });
      }

      if (event.key === "ArrowRight") {
        setLightboxIndex((current) => {
          if (current === null) return current;
          return (current + 1) % lightboxPhotos.length;
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxPhotos.length, selectedPhoto]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData();
    formData.set("password", loginPassword);

    const response = await fetch("/api/admin/login", {
      method: "POST",
      body: formData
    });

    if (!response.ok) {
      alert("Invalid admin password. Please try again.");
      return;
    }

    setLoginPassword("");
    setShowLogin(false);
    setIsAdmin(true);
    await loadGallery();
    alert("Admin access granted. You can now manage the gallery.");
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (uploadFiles.length === 0) {
      alert("Please select at least one image.");
      return;
    }

    const formData = new FormData();
    formData.set("genre", uploadGenre);
    formData.set("title", uploadTitle);
    uploadFiles.forEach((file) => {
      formData.append("photos", file);
    });

    try {
      const response = await fetch("/api/photos/upload", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        const error = (await response.json()) as { message: string };
        alert(`Upload failed: ${error.message}`);
        return;
      }

      setUploadTitle("");
      setUploadFiles([]);
      alert("Photos uploaded successfully!");
      await loadGallery();
    } catch (err) {
      alert(`Upload error: ${err instanceof Error ? err.message : "Unknown error"}`);
    }
  }

  async function handleDeletePhoto(photoId: string) {
    if (!confirm("Are you sure you want to delete this photo?")) {
      return;
    }

    try {
      const response = await fetch("/api/photos/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: photoId })
      });

      if (!response.ok) {
        const error = (await response.json()) as { message: string };
        alert(`Delete failed: ${error.message}`);
        return;
      }

      alert("Photo deleted successfully!");
      await loadGallery();
    } catch (err) {
      alert(`Delete error: ${err instanceof Error ? err.message : "Unknown error"}`);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      setIsAdmin(false);
      await loadGallery();
      alert("Logged out successfully.");
    } catch (err) {
      alert(`Logout error: ${err instanceof Error ? err.message : "Unknown error"}`);
    }
  }



  return (
    <main className="portfolio-shell">
      <section className="hero">
        <div className="hero-copy reveal">
          <p className="eyebrow">Professional photography</p>
          <h1>Elegant photography portfolio across eight genres.</h1>
          <p className="lede">
            Curated visual stories in portraits, weddings, landscapes, fashion, street, architecture,
            nature, and events. Each room presents a distinct visual language united by elegant design and careful composition.
          </p>
          <div className="hero-actions">
            <button type="button" className="pill-button" onClick={() => document.getElementById("rooms")?.scrollIntoView({ behavior: "smooth" })}>
              Browse the gallery
            </button>
            <button type="button" className="ghost-button" onClick={() => setShowContact((current) => !current)}>
              {showContact ? "Hide contact" : "Get in touch"}
            </button>
          </div>
        </div>
      </section>

      {showContact ? (
        <section className="contact-panel reveal">
          <div>
            <p className="eyebrow">Let's work together</p>
            <h2>Contact me for bookings and inquiries.</h2>
            <p>
              Interested in portraits, weddings, brand films, event coverage, or cinematic work?
              Reach out directly and let's create something beautiful together.
            </p>
          </div>
          <div className="contact-cards">
            <a className="contact-card" href="tel:+911234567890">
              <span>Mobile number</span>
              <strong>+91 12345 67890</strong>
            </a>
            <a className="contact-card" href="mailto:hello@portfolio007.com">
              <span>Email id</span>
              <strong>hello@portfolio007.com</strong>
            </a>
          </div>
        </section>
      ) : null}

      <nav className="sticky-nav">
        {GENRES.map((genre) => (
          <button
            key={genre.key}
            className={genre.key === activeGenre ? "nav-chip active" : "nav-chip"}
            type="button"
            aria-pressed={genre.key === activeGenre}
            onClick={() => {
              setActiveGenre(genre.key);
              document.getElementById(genre.key)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            {genre.label}
          </button>
        ))}
        <div className="nav-spacer" />
        {!isAdmin && (
          <button type="button" className="ghost-button small" onClick={() => setShowLogin(true)}>
            Admin
          </button>
        )}
        {isAdmin && (
          <button type="button" className="ghost-button small" onClick={handleLogout}>
            Logout
          </button>
        )}
      </nav>

      <section className="rooms" id="rooms">
        {GENRES.map((genre, roomIndex) => {
          const roomPhotos = groupedPhotos[genre.key];
          const slots = Array.from({ length: Math.max(8, roomPhotos.length) });

          return (
            <article className="room reveal" id={genre.key} key={genre.key} style={{ animationDelay: `${roomIndex * 80}ms` }}>
              <header className="room-header">
                <div>
                  <p className="room-kicker">Room {String(roomIndex + 1).padStart(2, "0")}</p>
                  <h2>{genre.label}</h2>
                  <p>{genre.blurb}</p>
                </div>
                <div className={`room-accent ${genre.accent}`} />
              </header>

              <div className="room-meta">
                <span>{roomPhotos.length} works displayed</span>
                {roomPhotos.length > 0 && <span>Curated {genre.label.toLowerCase()} collection</span>}
              </div>

              <div className="room-grid">
                {slots.map((_, slotIndex) => {
                  const photo = roomPhotos[slotIndex];

                  if (!photo) {
                    return (
                      <div className="frame empty" key={`${genre.key}-empty-${slotIndex}`}>
                        <span>Empty hanging slot</span>
                        <strong>Ready for the next work</strong>
                      </div>
                    );
                  }

                  return (
                    <figure className="frame photo-frame" key={photo.id}>
                      <button type="button" className="photo-button" onClick={() => setLightboxIndex(photos.findIndex((entry) => entry.id === photo.id))}>
                        <img src={`/uploads/${photo.fileName}`} alt={photo.title} loading="lazy" />
                      </button>
                      <figcaption>
                        <div>
                          <strong>{photo.title}</strong>
                          <span>{new Date(photo.createdAt).toLocaleDateString()}</span>
                        </div>
                        {isAdmin && (
                          <button
                            type="button"
                            className="ghost-button small"
                            onClick={() => handleDeletePhoto(photo.id)}
                            style={{ marginTop: "0.5rem" }}
                          >
                            Delete
                          </button>
                        )}
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>



      {showLogin ? (
        <div className="modal-backdrop" onClick={() => setShowLogin(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <h2>Admin access</h2>
            <p>Enter the admin password to unlock uploads and gallery management.</p>
            <form onSubmit={handleLogin}>
              <input
                type="password"
                placeholder="Admin password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
              />
              <div className="modal-actions">
                <button className="pill-button" type="submit">
                  Unlock admin panel
                </button>
                <button className="ghost-button" type="button" onClick={() => setShowLogin(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {isAdmin ? (
        <section className="admin-panel reveal" style={{ marginTop: "2rem", padding: "2rem", backgroundColor: "rgba(212, 175, 127, 0.1)", borderRadius: "0.5rem", border: "1px solid rgba(212, 175, 127, 0.3)" }}>
          <h2 style={{ marginBottom: "1.5rem" }}>Admin panel</h2>
          
          <div style={{ marginBottom: "2rem" }}>
            <h3>Upload photos</h3>
            <form onSubmit={handleUpload} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label htmlFor="genre-select" style={{ display: "block", marginBottom: "0.5rem" }}>
                  Genre
                </label>
                <select
                  id="genre-select"
                  value={uploadGenre}
                  onChange={(event) => setUploadGenre(event.target.value as GenreKey)}
                  style={{
                    padding: "0.5rem",
                    backgroundColor: "rgba(244, 239, 231, 0.05)",
                    color: "#f4efe7",
                    border: "1px solid rgba(212, 175, 127, 0.3)",
                    borderRadius: "0.25rem"
                  }}
                >
                  {GENRES.map((genre) => (
                    <option key={genre.key} value={genre.key} style={{ backgroundColor: "#1a1a1a", color: "#f4efe7" }}>
                      {genre.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="title-input" style={{ display: "block", marginBottom: "0.5rem" }}>
                  Title (optional - auto-generated from filename if blank)
                </label>
                <input
                  id="title-input"
                  type="text"
                  placeholder="Photo title"
                  value={uploadTitle}
                  onChange={(event) => setUploadTitle(event.target.value)}
                  style={{
                    padding: "0.5rem",
                    backgroundColor: "rgba(244, 239, 231, 0.05)",
                    color: "#f4efe7",
                    border: "1px solid rgba(212, 175, 127, 0.3)",
                    borderRadius: "0.25rem",
                    width: "100%"
                  }}
                />
              </div>

              <div>
                <label htmlFor="file-input" style={{ display: "block", marginBottom: "0.5rem" }}>
                  Select images ({uploadFiles.length} selected)
                </label>
                <input
                  id="file-input"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(event) => {
                    const files = Array.from(event.currentTarget.files ?? []);
                    setUploadFiles(files);
                  }}
                  style={{
                    padding: "0.5rem",
                    color: "#f4efe7"
                  }}
                />
              </div>

              <button type="submit" className="pill-button" style={{ alignSelf: "flex-start" }}>
                Upload {uploadFiles.length > 1 ? `${uploadFiles.length} photos` : "photo"}
              </button>
            </form>
          </div>
        </section>
      ) : null}

      {selectedPhoto ? (
        <div className="lightbox" onClick={() => setLightboxIndex(null)}>
          <div className="lightbox-card" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="lightbox-close" onClick={() => setLightboxIndex(null)}>
              Close
            </button>
            <img src={`/uploads/${selectedPhoto.fileName}`} alt={selectedPhoto.title} />
            <div className="lightbox-meta">
              <div>
                <strong>{selectedPhoto.title}</strong>
                <span>{GENRES.find((genre) => genre.key === selectedPhoto.genre)?.label}</span>
              </div>
            </div>
            <div className="lightbox-nav">
              <button
                type="button"
                className="ghost-button small"
                onClick={() => setLightboxIndex((current) => (current === null ? current : (current - 1 + lightboxPhotos.length) % lightboxPhotos.length))}
              >
                Previous
              </button>
              <button
                type="button"
                className="ghost-button small"
                onClick={() => setLightboxIndex((current) => (current === null ? current : (current + 1) % lightboxPhotos.length))}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {loading ? <div className="loading-bar" /> : null}
    </main>
  );
}
