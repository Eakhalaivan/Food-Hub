import React, { useEffect, useRef, useState } from "react";
import "./Header.css";

export const HERO_VIDEOS = [
  {
    id: "biryani",
    title: "Steaming Chicken Biryani",
    tag: "🔥 Chef Special",
    desc: "Aromatic basmati rice layered with tender spiced chicken & saffron herbs",
    src: "/videos/biryani.mp4",
    icon: "🍗",
    accentName: "Biryani",
  },
  {
    id: "thali",
    title: "Royal Indian Thali",
    tag: "🍛 Grand Feast",
    desc: "Festive assortment of rich aromatic curries, dal, tandoori breads & sweets",
    src: "/videos/thali.mp4",
    icon: "🍛",
    accentName: "Royal Thali",
  },
  {
    id: "gourmet",
    title: "Gourmet Marble Dining",
    tag: "✨ Fine Plating",
    desc: "Signature chef delicacies plated on luxury marble with gourmet garnishes",
    src: "/videos/gourmet.mp4",
    icon: "🥩",
    accentName: "Gourmet Feast",
  },
  {
    id: "pasta",
    title: "Shrimp Alfredo Pasta",
    tag: "🍤 Italian Classic",
    desc: "Silky fettuccine tossed in rich garlic parmesan cream with succulent shrimp",
    src: "/videos/pasta.mp4",
    icon: "🍝",
    accentName: "Alfredo Pasta",
  },
];

const Header = () => {
  const [search, setSearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);
  const videoRef = useRef(null);

  // Video State
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const currentVideo = HERO_VIDEOS[activeVideoIndex];

  const suggestions = [
    "Chicken",
    "Paneer",
    "Biryani",
    "Pizza",
    "Burger",
    "Salad",
    "Pasta",
    "Noodles",
    "Rolls",
    "Cake",
  ];

  // Video Controls
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleNextVideo = () => {
    setActiveVideoIndex((prev) => (prev + 1) % HERO_VIDEOS.length);
  };

  const scrollToMenu = () => {
    const menuSection = document.getElementById("menu-section");
    if (menuSection) {
      menuSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const scrollToPopular = () => {
    const popularSection = document.getElementById("popular-section");
    if (popularSection) {
      popularSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const value = search.trim();
    if (!value) {
      scrollToMenu();
      return;
    }

    localStorage.setItem("foodSearch", value);
    window.dispatchEvent(
      new CustomEvent("foodSearch", {
        detail: value,
      })
    );
    setShowSuggestions(false);
    setTimeout(() => {
      scrollToPopular();
    }, 100);
  };

  const handleSuggestion = (item) => {
    setSearch(item);
    localStorage.setItem("foodSearch", item);
    window.dispatchEvent(
      new CustomEvent("foodSearch", {
        detail: item,
      })
    );
    setShowSuggestions(false);
    setTimeout(() => {
      scrollToPopular();
    }, 100);
  };

  const handleClear = () => {
    setSearch("");
    localStorage.removeItem("foodSearch");
    window.dispatchEvent(
      new CustomEvent("foodSearch", {
        detail: "",
      })
    );
  };

  useEffect(() => {
    const savedSearch = localStorage.getItem("foodSearch");
    if (savedSearch) {
      setSearch(savedSearch);
    }

    const handleOutsideClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // When active video changes, ensure autoplay starts
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  }, [activeVideoIndex]);

  const filteredSuggestions = suggestions.filter((item) =>
    item.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="header">
      {/* 4K CINEMATIC FOOD COMMERCIAL BACKGROUND VIDEO */}
      <video
        ref={videoRef}
        key={currentVideo.src}
        className="hero-bg-video"
        autoPlay
        muted={isMuted}
        playsInline
        onEnded={handleNextVideo}
      >
        <source src={currentVideo.src} type="video/mp4" />
      </video>

      {/* CONTRAST GRADIENT OVERLAY */}
      <div className="hero-video-overlay" />

      {/* TOP CONTROLS & NOW PLAYING BADGE */}
      <div className="hero-video-top-bar">
        <div className="hero-now-playing-pill">
          <span className="live-rec-dot"></span>
          <span className="badge-video-tag">{currentVideo.tag}</span>
          <strong className="badge-video-title">{currentVideo.title}</strong>
        </div>

        <div className="hero-playback-actions">
          <button
            type="button"
            className="btn-playback-toggle"
            onClick={togglePlay}
            title={isPlaying ? "Pause Commercial" : "Play Commercial"}
          >
            {isPlaying ? "⏸ Pause" : "▶ Play"}
          </button>
          <button
            type="button"
            className="btn-playback-toggle"
            onClick={toggleMute}
            title={isMuted ? "Unmute Audio" : "Mute Audio"}
          >
            {isMuted ? "🔇 Unmute" : "🔊 Sound On"}
          </button>
        </div>
      </div>

      {/* HERO CONTENTS */}
      <div className="header-contents">
        <div className="hero-badge">
          🔥 Fresh & Delicious Food Delivered Fast
        </div>

        <h2>
          Craving Something
          <br />
          Delicious Right Now?
        </h2>

        <p className="hero-dish-description">
          {currentVideo.desc} — order from top rated cloud kitchens and gourmet restaurants with live GPS tracking.
        </p>

        {/* ADVANCED SEARCH */}
        <div className="hero-search-wrapper" ref={searchRef}>
          <form className="hero-search" onSubmit={handleSearch}>
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search chicken biryani, thali, pasta, burgers..."
              value={search}
              onFocus={() => setShowSuggestions(true)}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowSuggestions(true);
              }}
            />
            {search && (
              <button
                type="button"
                className="clear-search"
                onClick={handleClear}
              >
                ✕
              </button>
            )}
            <button type="submit" className="search-submit">
              Search Food
            </button>
          </form>

          {/* SUGGESTIONS */}
          {showSuggestions && filteredSuggestions.length > 0 && (
            <div className="search-suggestions">
              <div className="suggestion-title">🔎 Popular searches</div>
              {filteredSuggestions.map((item, index) => (
                <button
                  key={index}
                  type="button"
                  className="suggestion-item"
                  onClick={() => handleSuggestion(item)}
                >
                  <span>🍴</span>
                  <span>{item}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* BUTTONS */}
        <div className="hero-buttons">
          <button className="view-menu-btn" onClick={scrollToMenu}>
            Explore Full Menu <span>→</span>
          </button>
          <button className="popular-btn" onClick={scrollToPopular}>
            🔥 Popular Dishes
          </button>
        </div>

        {/* FEATURES ROW */}
        <div className="hero-features">
          <div className="hero-feature">
            <div className="feature-icon">⚡</div>
            <div>
              <strong>Fast Delivery</strong>
              <small>Under 25 mins average</small>
            </div>
          </div>

          <div className="hero-feature">
            <div className="feature-icon">🥗</div>
            <div>
              <strong>100% Gourmet Quality</strong>
              <small>Fresh organic ingredients</small>
            </div>
          </div>

          <div className="hero-feature">
            <div className="feature-icon">🛵</div>
            <div>
              <strong>Live Telemetry</strong>
              <small>Real-time rider GPS tracking</small>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM RIGHT: INTERACTIVE 4-VIDEO SELECTOR CAROUSEL */}
      <div className="hero-video-switcher-container">
        <span className="switcher-label">🎥 Watch Commercial Dishes:</span>
        <div className="switcher-pills-list">
          {HERO_VIDEOS.map((v, idx) => (
            <button
              key={v.id}
              type="button"
              className={`switcher-pill ${idx === activeVideoIndex ? "active" : ""}`}
              onClick={() => setActiveVideoIndex(idx)}
            >
              <span className="pill-emoji">{v.icon}</span>
              <span className="pill-name">{v.title}</span>
              {idx === activeVideoIndex && <span className="pill-playing-dot"></span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Header;
