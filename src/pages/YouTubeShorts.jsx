import React from "react";
import { useEffect, useMemo, useState } from "react";

import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";

import "./YouTubeShorts.css";

// Replace these demo video IDs with videos from your YouTube channel.
// Keep the IDs only (the part after youtu.be/ or v=).
const DEMO_VIDEOS = [
  {
    id: "M7lc1UVf-VE",
    title: "One Platform That Solves It All",
    person: "G EDUCONNECT",
    caption: "Your decisions today define your success tomorrow.",
  },
  {
    id: "ysz5S6PUM-U",
    title: "Not Sure What to Study?",
    person: "Admissions Guidance",
    caption: "Explore courses that match your goals.",
  },
  {
    id: "ScMzIvxBSi4",
    title: "How to Choose the Right College",
    person: "G EDUCONNECT",
    caption: "Shortlist colleges with confidence.",
  },
  {
    id: "aqz-KE-bpKQ",
    title: "Plan Your Next Step After Class 12th",
    person: "Career Guidance",
    caption: "Make an informed decision about your future.",
  },
  {
    id: "jNQXAC9IVRw",
    title: "Get Guidance. Move Forward.",
    person: "G EDUCONNECT",
    caption: "Connect with the right education experts.",
  },
];

function getThumbnail(id) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export default function YouTubeShorts({
  videos = DEMO_VIDEOS,
  title = "After Class 12th, What’s Next?",
  subtitle = "Watch our mentors explain how to choose a course, shortlist colleges and plan your next step.",
  autoPlayCarousel = true,
}) {
  const safeVideos = useMemo(
    () => (Array.isArray(videos) ? videos.filter((video) => video?.id) : []),
    [videos]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [playingVideo, setPlayingVideo] = useState(null);

  useEffect(() => {
    if (!autoPlayCarousel || safeVideos.length < 2 || playingVideo) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % safeVideos.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [autoPlayCarousel, safeVideos.length, playingVideo]);

  useEffect(() => {
    if (!playingVideo) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setPlayingVideo(null);
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [playingVideo]);

  if (!safeVideos.length) return null;

  const go = (direction) => {
    setActiveIndex((current) => (current + direction + safeVideos.length) % safeVideos.length);
  };

  const videoAt = (offset) => safeVideos[(activeIndex + offset + safeVideos.length) % safeVideos.length];

  return (
    <section className="cn-shorts" aria-labelledby="cn-shorts-title">
      <div className="cn-shorts-heading">
        <div className="cn-shorts-eyebrow"><span /> G EDUCONNECT SHORTS <span /></div>
        <h2 id="cn-shorts-title">{title}</h2>
        <p>{subtitle}</p>
      </div>

      <div className="cn-shorts-stage">
        <div className="cn-shorts-backdrop cn-shorts-backdrop-left" aria-hidden="true" />
        <div className="cn-shorts-backdrop cn-shorts-backdrop-right" aria-hidden="true" />

        <button className="cn-shorts-arrow cn-shorts-prev" onClick={() => go(-1)} aria-label="Previous video">
          <ChevronLeft size={27} />
        </button>

        <div className="cn-shorts-cards">
          {[-1, 0, 1].map((offset) => {
            const video = videoAt(offset);
            const isFeatured = offset === 0;
            return (
              <article
                className={`cn-short-card ${isFeatured ? "is-featured" : "is-side"} ${offset < 0 ? "is-left" : offset > 0 ? "is-right" : ""}`}
                key={`${video.id}-${offset}`}
              >
                <img
                  className="cn-short-thumbnail"
                  src={video.thumbnail_url || video.image || getThumbnail(video.id)}
                  alt=""
                  loading={isFeatured ? "eager" : "lazy"}
                  decoding="async"
                  onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=900&q=80"; }}
                />
                <div className="cn-short-shade" />
                <div className="cn-short-brand"><Play size={17} /> G EDUCONNECT</div>
                <button
                  type="button"
                  className="cn-short-play"
                  onClick={() => setPlayingVideo(video)}
                  aria-label={`Play ${video.title}`}
                >
                  <Play size={27} fill="currentColor" />
                </button>
                <div className="cn-short-info">
                  <strong>{video.person || "G EDUCONNECT"}</strong>
                  <span>{video.caption || video.title}</span>
                </div>
                {!isFeatured && (
                  <button
                    type="button"
                    className="cn-short-card-hit"
                    onClick={() => setActiveIndex((current) => (current + offset + safeVideos.length) % safeVideos.length)}
                    aria-label={`Feature ${video.title}`}
                  />
                )}
              </article>
            );
          })}
        </div>

        <button className="cn-shorts-arrow cn-shorts-next" onClick={() => go(1)} aria-label="Next video">
          <ChevronRight size={27} />
        </button>
      </div>

      <div className="cn-shorts-pagination" aria-label="Choose a video">
        {safeVideos.map((video, index) => (
          <button
            key={video.id}
            type="button"
            className={index === activeIndex ? "active" : ""}
            onClick={() => setActiveIndex(index)}
            aria-label={`Show video ${index + 1}: ${video.title}`}
          />
        ))}
      </div>

      {playingVideo && (
        <div className="cn-shorts-modal" role="dialog" aria-modal="true" aria-label={playingVideo.title} onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPlayingVideo(null);
        }}>
          <div className="cn-shorts-modal-panel">
            <button className="cn-shorts-close" onClick={() => setPlayingVideo(null)} aria-label="Close video">
              <X size={23} />
            </button>
            <div className="cn-shorts-player">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${playingVideo.id}?autoplay=1&rel=0`}
                title={playingVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <h3>{playingVideo.title}</h3>
          </div>
        </div>
      )}
    </section>
  );
}