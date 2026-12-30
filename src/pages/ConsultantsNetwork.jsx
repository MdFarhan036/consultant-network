import React from "react";

import {
  MapContainer,
  GeoJSON,
  Marker,
  useMap,
  ZoomControl,
} from "react-leaflet";

import L from "leaflet";

const consultantAbout = "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1800&q=80";
const DUMMY_IMAGES = {
  consultant1: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80",
  consultant2: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80",
  consultant3: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=500&q=80",
  event1: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80",
  event2: "https://images.unsplash.com/photo-1591115765373-5207764f72e7?auto=format&fit=crop&w=1000&q=80",
  event3: "https://images.unsplash.com/photo-1559223607-a43c990c692c?auto=format&fit=crop&w=1000&q=80",
};

import "leaflet/dist/leaflet.css";
import "./ConsultantsNetwork.css";

import {
  useEffect,
  useState,
  useRef,
  useMemo,
} from "react";

import {
  ArrowRight,
  GraduationCap,
  Users,
  Building2,
  MapPin,
  MapPinned,
  Headphones,
  ClipboardList,
  TrendingUp,
  CheckCircle2,
  Rocket,
  Play,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Handshake,
  Plus,
  Minus,
  CircleHelp,
  ShieldCheck,
  Briefcase,
  Globe,
  BookOpen,
  Target,
  Award,
  Network,
  BadgeCheck,
  ChartNoAxesCombined,
} from "lucide-react";
import YouTubeShorts from "../pages/YouTubeShorts";

/* =========================================================
   API CONFIGURATION
========================================================= */

const BASE_URL = "";

const INDIA_BOUNDS = [
  [6.5, 68.0],
  [37.5, 97.5],
];

const NETWORK_ICONS = {
  Users,
  GraduationCap,
  Building2,
  MapPinned,
  ShieldCheck,
  Briefcase,
  Globe,
  BookOpen,
  Handshake,
  Target,
  Award,
  Network,
  BadgeCheck,
  ChartNoAxesCombined, MapPin, Headphones, ClipboardList, TrendingUp, CheckCircle2, Rocket, CircleHelp, CalendarDays, Play, ArrowRight,
};

const published = rows => (Array.isArray(rows) ? rows : []).filter(row => Number(row.is_active) === 1).sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0) || Number(a.id) - Number(b.id));
const visible = flag => flag == null || Number(flag) === 1;
const carousel = (rows, index, count) => rows.length ? Array.from({ length: Math.min(count, rows.length) }, (_, i) => rows[(index + i) % rows.length]) : [];
const safeLink = (value, fallback) => { const v = value == null ? fallback : String(value).trim(); return v && !/[\s\\]/.test(v) && (/^#[\w-]+$/.test(v) || /^\/(?!\/)/.test(v) || /^https?:\/\//i.test(v)) ? v : undefined; };
function videoEmbed(value) {
  try { const u = new URL(value); const host = u.hostname.toLowerCase(); const id = host === "youtu.be" ? u.pathname.split("/")[1] : ["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com", "youtube-nocookie.com"].includes(host) ? (u.searchParams.get("v") || (/^\/(embed|shorts|live)\//.test(u.pathname) ? u.pathname.split("/")[2] : "")) : ""; return /^[\w-]{11}$/.test(id || "") ? `https://www.youtube-nocookie.com/embed/${id}` : null; } catch { return null; }
}

/* =========================================================
   INDIAN STATES AND UNION TERRITORIES
========================================================= */

const indianStates = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

/* =========================================================
   HELPERS
========================================================= */

const resolveImage = (image, fallback = "") => {
  if (!image) {
    return fallback;
  }

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return (
    `${BASE_URL.replace(/\/$/, "")}/` +
    image.replace(/^\/+/, "")
  );
};

const safeCount = (value) => {
  const number = Number(value);

  return Number.isFinite(number) && number >= 0
    ? number
    : 0;
};

const normalizeState = (value) => {
  const name = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

  const aliases = {
    "new delhi": "delhi",
    "nct of delhi": "delhi",
    "national capital territory of delhi": "delhi",
    "orissa": "odisha",
    "uttaranchal": "uttarakhand",
    "pondicherry": "puducherry",
    "jammu & kashmir": "jammu and kashmir",
    "andaman & nicobar islands":
      "andaman and nicobar islands",
  };

  return aliases[name] || name;
};

const getStateName = (feature) => {
  const properties = feature?.properties || {};

  return (
    properties.NAME_1 ||
    properties.ST_NM ||
    properties.state ||
    properties.name ||
    ""
  );
};

/* =========================================================
   SECTION TITLE
========================================================= */

function SectionTitle({
  eyebrow,
  title,
  subtitle,
  action,
}) {
  return (
    <div className="section-heading">

      {eyebrow && (
        <span className="eyebrow">
          {eyebrow}
        </span>
      )}

      <h2>{title}</h2>

      {subtitle && <p>{subtitle}</p>}

      {action}

    </div>
  );
}

/* =========================================================
   CAROUSEL CONTROLS
========================================================= */

function CarouselControls({
  onPrev,
  onNext,
}) {
  return (
    <div className="carousel-controls">

      <button
        type="button"
        aria-label="Previous"
        onClick={onPrev}
      >
        <ChevronLeft size={18} />
      </button>

      <button
        type="button"
        aria-label="Next"
        onClick={onNext}
      >
        <ChevronRight size={18} />
      </button>

    </div>
  );
}

/* =========================================================
   MAP CENTROID
========================================================= */

function getCentroid(feature) {
  try {
    const layer = L.geoJSON(feature);

    const bounds = layer.getBounds();

    if (!bounds.isValid()) {
      return null;
    }

    const center = bounds.getCenter();

    return [
      center.lat,
      center.lng,
    ];

  } catch {
    return null;
  }
}

/* =========================================================
   FIT MAP BOUNDS
========================================================= */

function FitBoundsToGeoJSON({
  geojsonData,
  selectedState,
}) {

  const map = useMap();

  useEffect(() => {

    map.dragging.enable();
    map.touchZoom.enable();
    map.scrollWheelZoom.disable();
    map.doubleClickZoom.disable();
    map.setMaxBounds(null);

  }, [map]);

  useEffect(() => {

    if (!geojsonData?.features?.length) {
      return;
    }

    try {

      const layer = L.geoJSON(geojsonData);

      const bounds = layer.getBounds();

      if (bounds.isValid()) {

        map.fitBounds(bounds, {
          padding: [40, 40],
          maxZoom: 8,
        });

      }

    } catch {

      map.fitBounds(INDIA_BOUNDS, {
        padding: [30, 30],
      });

    }

  }, [
    geojsonData,
    selectedState,
    map,
  ]);

  return null;
}

/* =========================================================
   ANIMATED COUNTER
========================================================= */

function AnimatedCounter({
  target,
  duration = 1800,
}) {

  const [count, setCount] = useState(0);

  const ref = useRef(null);

  useEffect(() => {

    const finalValue = safeCount(target);

    let frameId;

    let started = false;

    setCount(0);

    const startAnimation = () => {

      if (started) return;

      started = true;

      const start = performance.now();

      const animate = (now) => {

        const progress = Math.min(
          (now - start) / duration,
          1
        );

        const eased =
          1 - Math.pow(1 - progress, 4);

        setCount(
          Math.round(eased * finalValue)
        );

        if (progress < 1) {
          frameId =
            requestAnimationFrame(animate);
        }
      };

      frameId =
        requestAnimationFrame(animate);
    };

    if (!("IntersectionObserver" in window)) {

      setCount(finalValue);

      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {

        if (entry.isIntersecting) {

          startAnimation();

          observer.disconnect();
        }

      },
      {
        threshold: 0.3,
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {

      observer.disconnect();

      if (frameId) {
        cancelAnimationFrame(frameId);
      }
    };

  }, [target, duration]);

  return (
    <span
      ref={ref}
      className="animated-counter-number"
    >
      {count.toLocaleString("en-IN")}
    </span>
  );
}

/* =========================================================
   STATE MAP MARKER
========================================================= */

function stateMarkerIcon(stateName, count) {

  const wrapper = document.createElement("div");

  wrapper.style.cssText = `
    display:flex;
    flex-direction:column;
    align-items:center;
    gap:6px;
    pointer-events:none;
    user-select:none;
  `;

  const countBubble = document.createElement("div");

  countBubble.style.cssText = `
    width:36px;
    height:36px;
    border-radius:50%;
    background:linear-gradient(135deg,#7a1f2b,#c9922a);
    border:2.5px solid white;
    box-shadow:0 4px 14px rgba(122,31,43,0.4);
    display:flex;
    align-items:center;
    justify-content:center;
    color:white;
    font-weight:700;
    font-size:11px;
    font-family:'DM Sans',sans-serif;
  `;

  countBubble.textContent =
    safeCount(count).toLocaleString("en-IN");

  const namePill = document.createElement("div");

  namePill.style.cssText = `
    background:white;
    color:#7a1f2b;
    padding:5px 14px;
    border-radius:999px;
    font-size:12px;
    font-weight:700;
    font-family:'DM Sans',sans-serif;
    white-space:nowrap;
    box-shadow:0 3px 12px rgba(0,0,0,0.18);
    border:1.5px solid rgba(122,31,43,0.12);
    letter-spacing:0.01em;
  `;

  namePill.textContent = stateName;

  wrapper.appendChild(countBubble);
  wrapper.appendChild(namePill);

  return L.divIcon({
    className: "",
    html: wrapper,
    iconSize: [100, 65],
    iconAnchor: [50, 32],
  });
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function ConsultantsNetwork() {

  /* =====================================================
     UI STATES
  ===================================================== */

  const [testimonialIndex, setTestimonialIndex] =
    useState(0);

  const [videoIndex, setVideoIndex] =
    useState(0);

  const [eventIndex, setEventIndex] =
    useState(0);

  const [heroIndex, setHeroIndex] =
    useState(0);

  const [openFaq, setOpenFaq] =
    useState(0);

  const [activeVideo, setActiveVideo] =
    useState(null);

  const [activeGallery, setActiveGallery] =
    useState(null);

  const [formSent, setFormSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const submitLock = useRef(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [showAllVideos, setShowAllVideos] = useState(false);
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [content, setContent] = useState({});
  const { heroSlides = [], benefits = [], steps = [], testimonials = [], videoStories = [], events = [], faqs = [] } = content;
  const currentSlide = heroSlides[heroIndex % (heroSlides.length || 1)];
  const galleryImages = activeGallery?.gallery?.length ? activeGallery.gallery : activeGallery?.image ? [{ image_url: activeGallery.image, alt_text: activeGallery.title }] : [];
  const galleryImage = galleryImages[galleryIndex % (galleryImages.length || 1)];
  /* =========================================================
    SUBMIT PARTNERSHIP ENQUIRY
 ========================================================= */

  const submitEnquiry = async (event) => {

    event.preventDefault();

    if (submitting) return;

    setFormError("");
    setFormMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      full_name: String(
        formData.get("full_name") || ""
      ).trim(),

      mobile: String(
        formData.get("mobile") || ""
      ).trim(),

      email: String(
        formData.get("email") || ""
      ).trim(),

      state: String(
        formData.get("state") || ""
      ).trim(),

      city: String(
        formData.get("city") || ""
      ).trim(),

      consultancy_name: String(
        formData.get("consultancy_name") || ""
      ).trim(),

      experience: String(
        formData.get("experience") || ""
      ).trim(),

      services: String(
        formData.get("services") || ""
      ).trim(),

      remarks: String(
        formData.get("remarks") || ""
      ).trim(),
    };

    /* ================= VALIDATION ================= */

    if (
      !payload.full_name ||
      !payload.mobile ||
      !payload.email ||
      !payload.state ||
      !payload.city ||
      !payload.consultancy_name
    ) {
      setFormError("Please complete all required fields.");
      return;
    }

    const mobileDigits =
      payload.mobile.replace(/\D/g, "");

    if (
      !/^[+\d()\s-]+$/.test(payload.mobile) ||
      mobileDigits.length < 10 ||
      mobileDigits.length > 15
    ) {
      setFormError("Please enter a valid mobile number.");
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        payload.email
      )
    ) {
      setFormError("Please enter a valid email address.");
      return;
    }

    // Demo-only mode: no backend request is made.
    setFormMessage("Thank you for your interest! This is a demo preview, so your enquiry has not been sent.");
    setFormSent(true);
    form.reset();

  };

  /* =====================================================
     API STATES
  ===================================================== */

  const [settings, setSettings] =
    useState(null);

  const [features, setFeatures] =
    useState([]);

  const [cities, setCities] =
    useState([]);

  const [indiaData, setIndiaData] =
    useState(null);

  const [loaded, setLoaded] =
    useState(false);

  const [fetchError, setFetchError] =
    useState("");

  const [mapError, setMapError] =
    useState("");

  const [selectedState, setSelectedState] =
    useState("");

  /* =====================================================
     LOCAL DEMO CONTENT — NO BACKEND API
  ===================================================== */

  useEffect(() => {
    const data = {
      settings: {
        is_demo: true,
        years_experience: 8,
        active_consultants: 1250,
        admissions_managed: 10000,
        show_hero: 1, show_statistics: 1, show_benefits: 1,
        show_about: 1, show_process: 1, show_map: 1,
        show_testimonials: 1, show_videos: 1, show_events: 1,
        show_enquiry: 1, show_faqs: 1, show_cta: 1,
        hero_badge: "G EDUCONNECT · CONSULTANT NETWORK",
        hero_title: "Grow Your Education Consultancy with the Right Network",
        hero_subtitle: "Partner with G Educonnect, connect with leading universities, explore programs and receive support to grow your education business across India.",
        hero_note: "Partnership support from enquiry to student enrolment",
        hero_primary_button_text: "Become a Partner",
        hero_primary_button_link: "#partner-enquiry",
        hero_secondary_button_text: "Explore Benefits",
        hero_secondary_button_link: "#benefits",
        benefits_title: "Why Partner with G Educonnect",
        benefits_subtitle: "A support network designed to help education consultants grow.",
        about_badge: "About Our Network",
        about_title: "Build Your Education Business with Confidence",
        about_description_1: "G Educonnect works with education consultants to make university and program information easier to access.",
        about_description_2: "Our partnership approach brings program guidance, admission assistance and ongoing coordination together.",
        process_title: "How the Partnership Works",
        process_subtitle: "A simple process to get started with our network.",
        map_label: "Network Map",
        map_title: "Our Presence Across India",
        testimonials_title: "Consultant Testimonials",
        testimonials_subtitle: "Meet some of our education partner community.",
        videos_title: "Consultant Video Stories",
        videos_subtitle: "Watch sample education and partner guidance videos.",
        events_title: "Our Events",
        events_subtitle: "Seminars, webinars and partner engagement activities.",
        enquiry_title: "Partnership Enquiry",
        enquiry_subtitle: "Share your details and connect with our partnership team.",
        faq_title: "Frequently Asked Questions",
        faq_subtitle: "Common questions about joining our network.",
        cta_title: "Ready to Grow Your Education Consultancy?",
        cta_description: "Connect with our team to learn more about the consultant network.",
        cta_button_text: "Join Our Network",
        cta_button_link: "#partner-enquiry",
        seo_title: "Consultant Network | G Educonnect",
        seo_description: "Explore G Educonnect consultant network and partnership opportunities.",
        seo_keywords: "education consultant network, university admission partner, G Educonnect"
      },
      hero_slides: [
        { id: 1, is_active: 1, sort_order: 1, image_url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1800&q=80", alt_text: "University campus", slide_label: "University Access" },
        { id: 2, is_active: 1, sort_order: 2, image_url: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=1800&q=80", alt_text: "Students on campus", slide_label: "Dedicated Assistance" },
        { id: 3, is_active: 1, sort_order: 3, image_url: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1800&q=80", alt_text: "Education seminar", slide_label: "Business Growth" }
      ],
      benefits: [
        { id: 1, is_active: 1, sort_order: 1, icon: "GraduationCap", title: "University & Program Access", description: "Explore a broad range of university programs and admission options." },
        { id: 2, is_active: 1, sort_order: 2, icon: "Headphones", title: "Dedicated Partner Support", description: "Get assistance with enquiries, applications and admission coordination." },
        { id: 3, is_active: 1, sort_order: 3, icon: "TrendingUp", title: "Business Growth", description: "Build your consultancy with structured resources and partner guidance." },
        { id: 4, is_active: 1, sort_order: 4, icon: "ShieldCheck", title: "Reliable Coordination", description: "Work with a team for smoother communication and follow-ups." }
      ],
      process_steps: [
        { id: 1, is_active: 1, sort_order: 1, icon: "ClipboardList", title: "Submit Enquiry", description: "Share your consultancy and contact details." },
        { id: 2, is_active: 1, sort_order: 2, icon: "Handshake", title: "Connect with Our Team", description: "Discuss your goals and partnership requirements." },
        { id: 3, is_active: 1, sort_order: 3, icon: "BookOpen", title: "Explore Programs", description: "Review suitable universities and programs." },
        { id: 4, is_active: 1, sort_order: 4, icon: "Rocket", title: "Start Growing", description: "Begin coordinating student enquiries and admissions." }
      ],
      testimonials: [
        { id: 1, is_active: 1, sort_order: 1, name: "Amit Sharma", designation: "Education Consultant", city: "Jaipur", testimonial: "The partner journey makes program information and admission support easier to coordinate.", rating: 5, image_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=75" },
        { id: 2, is_active: 1, sort_order: 2, name: "Neha Verma", designation: "Counselling Partner", city: "Delhi", testimonial: "A coordinated process helps students make more informed education decisions.", rating: 5, image_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=75" },
        { id: 3, is_active: 1, sort_order: 3, name: "Rahul Mehta", designation: "Admission Advisor", city: "Ahmedabad", testimonial: "A helpful network for consultants looking to grow their education services.", rating: 5, image_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=75" }
      ],
videos: [
  {
    id: 1,
    is_active: 1,
    sort_order: 1,
    consultant_name: "College Nirnay Mentor",
    designation: "Education Guidance",
    poster_label: "COURSE GUIDANCE",
    title: "After Class 12th: What’s Next?",
    tagline: "Explore courses and plan your next step.",
    duration: "Demo",
    video_type: "drive",
    video_url: "https://drive.google.com/file/d/166F8SWIhdWMcB0mcWs-yzaLk7GALiWI9/preview",
    thumbnail_url: "https://drive.google.com/thumbnail?id=166F8SWIhdWMcB0mcWs-yzaLk7GALiWI9&sz=w1000"
  },
  {
    id: 2,
    is_active: 1,
    sort_order: 2,
    consultant_name: "Admissions Team",
    designation: "Admission Support",
    poster_label: "ADMISSION TIPS",
    title: "How to Choose the Right College",
    tagline: "Shortlist colleges with confidence.",
    duration: "Demo",
    video_type: "drive",
    video_url: "https://drive.google.com/file/d/166F8SWIhdWMcB0mcWs-yzaLk7GALiWI9/preview",
    thumbnail_url: "https://drive.google.com/thumbnail?id=166F8SWIhdWMcB0mcWs-yzaLk7GALiWI9&sz=w1000"
  },
  {
    id: 3,
    is_active: 1,
    sort_order: 3,
    consultant_name: "College Nirnay",
    designation: "Career Guidance",
    poster_label: "CAREER PLANNING",
    title: "Find a Course That Fits Your Goals",
    tagline: "Make an informed education decision.",
    duration: "Demo",
    video_type: "drive",
    video_url: "https://drive.google.com/file/d/166F8SWIhdWMcB0mcWs-yzaLk7GALiWI9/preview",
    thumbnail_url: "https://drive.google.com/thumbnail?id=166F8SWIhdWMcB0mcWs-yzaLk7GALiWI9&sz=w1000"
  },
  {
    id: 4,
    is_active: 1,
    sort_order: 4,
    consultant_name: "Partner Network",
    designation: "Consultant Stories",
    poster_label: "PARTNER NETWORK",
    title: "Grow with the Right Support",
    tagline: "Connect with an education partner network.",
    duration: "Demo",
    video_type: "drive",
    video_url: "https://drive.google.com/file/d/166F8SWIhdWMcB0mcWs-yzaLk7GALiWI9/preview",
    thumbnail_url: "https://drive.google.com/thumbnail?id=166F8SWIhdWMcB0mcWs-yzaLk7GALiWI9&sz=w1000"
  }
],
      events: [
        { id: 1, is_active: 1, sort_order: 1, title: "Vision Meet Ajmer 2026", event_date: "2026-02-11", location: "Ajmer, Rajasthan", category: "Seminar", description: "The Geduconnect Vision Meet 2026 – Ajmer Region brought together old and new partners to share policy updates, strengthen collaboration, and discuss future strategies. The event highlighted the growing importance of digital marketing initiatives for better outreach and institutional growth.", cover_image: "https://api.geduconnect.com/uploads/gallery/1798612131472-499745805.webp", gallery: [] },
        { id: 2, is_active: 1, sort_order: 2, title: "Business Meet 2025", event_date: "2025-03-09", location: "Jaipur, Rajasthan", category: "Success Party", description: "The Geduconnect Business Meet 2025 – Jaipur Region brought together partners and associates to share key policy updates, strengthen collaboration, and discuss future strategies. The event highlighted the growing importance of regular, distance, and online admissions, emphasizing the need for streamlined processes and stronger coordination to enhance student enrollment and institutional growth. Participants engaged in productive discussions on expanding outreach, improving support systems, and aligning with evolving education trends.", cover_image: "https://api.geduconnect.com/uploads/gallery/1798612147634-193041708.webp", gallery: [] },
        { id: 3, is_active: 1, sort_order: 3, title: "The Geduconnect Vision Meet 2026 – Kota Region", event_date: "2026-02-09", location: "Kota, Rajasthan", category: "Seminar", description: "The Geduconnect Vision Meet 2026 – Kota Region gathered institutional leaders at Hotel Lilac on 11 February 2026. The exclusive meet encouraged collaboration, partnership building, and discussions on future educational strategies, strengthening regional connections and supporting growth through learning initiatives.", cover_image: "https://api.geduconnect.com/uploads/gallery/1798612167043-248002730.webp", gallery: [] },
        { id: 4, is_active: 1, sort_order: 4, title: "Vision Meet 2026 – Jodhpur Region | G EduConnect Partner Meet", event_date: "2026-01-29", location: "Jodhpur, Rajasthan", category: "Seminar", description: "Vision Meet 2026 by G EduConnect united 80+ education consultants, academic leaders, and partners in Jodhpur to explore admission growth, institutional collaborations, student success strategies, and long-term business opportunities in the education sector.", cover_image: "https://api.geduconnect.com/uploads/gallery/1798612229525-763644829.webp", gallery: [] }
      ],
      faqs: [
        { id: 1, is_active: 1, sort_order: 1, question: "Who can join the consultant network?", answer: "Education consultants, counselling professionals and eligible consultancy firms can submit a partnership enquiry." },
        { id: 2, is_active: 1, sort_order: 2, question: "What support is available to partners?", answer: "Our partnership team can explain program information, admission coordination and partner support." },
        { id: 3, is_active: 1, sort_order: 3, question: "How do I get started?", answer: "Complete the partnership enquiry form and share your consultancy details." }
      ],
      features: [
        { id: 1, is_active: 1, icon: "GraduationCap", title: "Program Guidance", description: "Explore course and university options." },
        { id: 2, is_active: 1, icon: "Headphones", title: "Partner Assistance", description: "Get help with admission coordination." },
        { id: 3, is_active: 1, icon: "Globe", title: "Network Reach", description: "Connect with an education partner network." }
      ],
      cities: [
        { id: 1, is_active: 1, state_name: "Rajasthan", city_name: "Jaipur", consultant_count: 120 },
        { id: 2, is_active: 1, state_name: "Rajasthan", city_name: "Jodhpur", consultant_count: 45 },
        { id: 3, is_active: 1, state_name: "Delhi", city_name: "New Delhi", consultant_count: 180 },
        { id: 4, is_active: 1, state_name: "Maharashtra", city_name: "Mumbai", consultant_count: 210 },
        { id: 5, is_active: 1, state_name: "Uttar Pradesh", city_name: "Lucknow", consultant_count: 95 },
        { id: 6, is_active: 1, state_name: "Gujarat", city_name: "Ahmedabad", consultant_count: 110 },
        { id: 7, is_active: 1, state_name: "Karnataka", city_name: "Bengaluru", consultant_count: 150 }
      ]
    };

    const cards = rows => published(rows).map(row => [
      Object.hasOwn(NETWORK_ICONS, row.icon) ? NETWORK_ICONS[row.icon] : CheckCircle2,
      row.title, row.description, row.id
    ]);

    setContent({
      heroSlides: published(data.hero_slides).map(row => ({ ...row, src: resolveImage(row.image_url), alt: row.alt_text, label: row.slide_label })),
      benefits: cards(data.benefits),
      steps: cards(data.process_steps),
      testimonials: published(data.testimonials).map((row, index) => ({ ...row, role: row.designation, quote: row.testimonial, image: resolveImage(row.image_url, [DUMMY_IMAGES.consultant1, DUMMY_IMAGES.consultant2, DUMMY_IMAGES.consultant3][index % 3]) })),
      videoStories: published(data.videos).map(row => ({ ...row, name: row.consultant_name, role: row.designation, label: row.poster_label, image: resolveImage(row.thumbnail_url, consultantAbout) })),
      events: published(data.events).map((row, index) => ({ ...row, date: String(row.event_date || "").slice(0, 10), place: row.location, desc: row.description, image: resolveImage(row.cover_image, [DUMMY_IMAGES.event1, DUMMY_IMAGES.event2, DUMMY_IMAGES.event3][index % 3]), gallery: row.gallery || [] })),
      faqs: published(data.faqs).map(row => [row.question, row.answer, row.id])
    });
    setSettings(data.settings);
    setFeatures(data.features.filter(item => Number(item.is_active) === 1));
    setCities(data.cities.filter(item => Number(item.is_active) === 1));
    setFetchError("");
    setLoaded(true);
  }, []);

  /* =====================================================
     LOAD INDIA GEOJSON
  ===================================================== */

  useEffect(() => {

    const controller =
      new AbortController();

    const loadIndiaMap = async () => {

      try {

        const response = await fetch(
          "https://raw.githubusercontent.com/india-in-data/india-states-2019/master/india_states.geojson",
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {

          throw new Error(
            "India GeoJSON file could not be loaded"
          );
        }

        const data = await response.json();

        if (!Array.isArray(data.features)) {

          throw new Error(
            "Invalid India GeoJSON structure"
          );
        }

        if (!controller.signal.aborted) {

          setIndiaData(data);

          setMapError("");

        }

      } catch (error) {

        if (controller.signal.aborted) {
          return;
        }

        console.error(
          "India Map Error:",
          error
        );

        setMapError(
          "Unable to load the India map."
        );
      }
    };

    loadIndiaMap();

    return () => controller.abort();

  }, []);

  /* =====================================================
     DYNAMIC SEO MANAGEMENT
  ===================================================== */

  useEffect(() => {

    if (!settings) return;

    const originalTitle =
      document.title;

    const changes = [];

    const setMeta = (
      attribute,
      name,
      content
    ) => {

      let element = document.querySelector(
        `meta[${attribute}="${name}"]`
      );

      const created = !element;

      if (!element) {

        if (!content) return;

        element =
          document.createElement("meta");

        element.setAttribute(
          attribute,
          name
        );

        document.head.appendChild(element);
      }

      changes.push({
        element,
        created,
        previousContent:
          element.getAttribute("content"),
      });

      if (content) {

        element.setAttribute(
          "content",
          content
        );

      } else {

        element.removeAttribute(
          "content"
        );

      }
    };

    document.title =
      settings.seo_title ||
      "Consultant Network | G Educonnect";

    setMeta(
      "name",
      "description",
      settings.seo_description
    );

    setMeta(
      "name",
      "keywords",
      settings.seo_keywords
    );

    setMeta(
      "property",
      "og:title",
      settings.seo_title
    );

    setMeta(
      "property",
      "og:description",
      settings.seo_description
    );

    setMeta(
      "property",
      "og:image",
      settings.seo_og_image
        ? resolveImage(
          settings.seo_og_image
        )
        : ""
    );

    return () => {

      document.title =
        originalTitle;

      changes.forEach((change) => {

        if (change.created) {

          change.element.remove();

        } else if (
          change.previousContent === null
        ) {

          change.element.removeAttribute(
            "content"
          );

        } else {

          change.element.setAttribute(
            "content",
            change.previousContent
          );

        }
      });
    };
  }, [settings]);

  /* =====================================================
     DYNAMIC STATE-WISE NETWORK DATA
  ===================================================== */

  const stateData = useMemo(() => {

    const result = Object.create(null);

    cities.forEach((city) => {

      const stateName = String(
        city.state_name ||
        city.state ||
        ""
      ).trim();

      if (!stateName) return;

      const key =
        normalizeState(stateName);

      if (!result[key]) {

        result[key] = {
          key,
          name: stateName,
          consultant_count: 0,
          cities: [],
        };

      }

      result[key].consultant_count +=
        safeCount(city.consultant_count);

      result[key].cities.push(city);

    });

    return result;

  }, [cities]);

  const allStates = useMemo(() => {

    return Object.values(stateData)
      .sort(
        (a, b) =>
          b.consultant_count -
          a.consultant_count
      );

  }, [stateData]);

  /* =====================================================
     AUTO SELECT VALID STATE
  ===================================================== */

  useEffect(() => {

    if (!allStates.length) {

      setSelectedState("");

      return;
    }

    const exists = allStates.some(
      (state) =>
        state.key === selectedState
    );

    if (!exists) {

      setSelectedState(
        allStates[0].key
      );

    }

  }, [allStates, selectedState]);

  const currentState =
    stateData[selectedState];

  /* =====================================================
     DYNAMIC COUNTERS
  ===================================================== */

  const years =
    safeCount(
      settings?.years_experience
    );

  const partners =
    safeCount(
      settings?.active_consultants
    );

  const students =
    safeCount(
      settings?.admissions_managed
    );

  const totalConsultants = useMemo(
    () =>
      cities.reduce(
        (sum, city) =>
          sum +
          safeCount(city.consultant_count),
        0
      ),
    [cities]
  );

  const maxCount = Math.max(
    1,
    ...allStates.map(
      (state) =>
        state.consultant_count
    )
  );

  /* =====================================================
     FILTER GEOJSON BY SELECTED STATE
  ===================================================== */

  const filteredGeoFeatures = useMemo(() => {

    if (
      !indiaData ||
      !selectedState
    ) {
      return null;
    }

    return {
      type: "FeatureCollection",

      features: indiaData.features.filter(
        (feature) =>
          normalizeState(
            getStateName(feature)
          ) === selectedState
      ),
    };

  }, [
    indiaData,
    selectedState,
  ]);

  /* =====================================================
     MAP CENTROID MARKERS
  ===================================================== */

  const stateCentroidMarkers = useMemo(() => {

    if (
      !filteredGeoFeatures?.features?.length
    ) {
      return [];
    }

    const getArea = (feature) => {

      try {

        const bounds =
          L.geoJSON(feature).getBounds();

        return (
          (bounds.getEast() -
            bounds.getWest()) *
          (bounds.getNorth() -
            bounds.getSouth())
        );

      } catch {
        return 0;
      }
    };

    const sorted = [
      ...filteredGeoFeatures.features,
    ].sort(
      (a, b) =>
        getArea(b) - getArea(a)
    );

    const bestFeature = sorted[0];

    if (!bestFeature) return [];

    const position =
      getCentroid(bestFeature);

    if (!position) return [];

    return [
      {
        pos: position,

        name:
          currentState?.name ||
          getStateName(bestFeature),

        count:
          currentState?.consultant_count ||
          0,
      },
    ];

  }, [
    filteredGeoFeatures,
    currentState,
  ]);

  /* =====================================================
     CAROUSEL HELPERS
  ===================================================== */

  const rotate = (index, length, delta) => length ? (index % length + delta + length) % length : 0;
  const visibleTestimonials = carousel(testimonials, testimonialIndex, 3);
  const visibleVideos = showAllVideos ? videoStories : carousel(videoStories, videoIndex, 4);
  const visibleEvents = showAllEvents ? events : carousel(events, eventIndex, 3);
  useEffect(() => {
    if (heroSlides.length <= 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => { if (document.visibilityState === "visible") setHeroIndex(index => rotate(index, heroSlides.length, 1)); }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  /* =====================================================
     SCROLL TO ENQUIRY FORM
  ===================================================== */

  const scrollToForm = () => {

    document
      .getElementById("partner-enquiry")
      ?.scrollIntoView({
        behavior: "smooth",
      });
  };

  /* =====================================================
     CLOSE MEDIA PREVIEW
  ===================================================== */

  useEffect(() => {

    if (!activeVideo && !activeGallery) {
      return;
    }

    const closeOnEscape = (event) => {

      if (event.key === "Escape") {

        setActiveVideo(null);

        setActiveGallery(null);

      }
    };

    window.addEventListener(
      "keydown",
      closeOnEscape
    );

    return () => {

      window.removeEventListener(
        "keydown",
        closeOnEscape
      );

    };

  }, [activeVideo, activeGallery]);

  /* =====================================================
     MAIN UI
  ===================================================== */

  if (!settings) return <div className="cn-db" role={fetchError ? "alert" : "status"} style={{ padding: "40px", textAlign: "center" }}>{fetchError || "Loading Consultant Network..."}{fetchError && <button className="btn btn-primary" onClick={() => window.location.reload()}>Retry</button>}</div>;

  return (

    <div
      className={`cn-db ${loaded ? "cn-loaded" : ""
        }`}
    >

      {/* ================================================
          API ERROR
      ================================================ */}

      {fetchError && (

        <div
          role="alert"
          style={{
            padding: "12px 20px",
            background: "#fff1f2",
            color: "#7a1f2b",
            textAlign: "center",
          }}
        >

          {fetchError}

        </div>

      )}

      {/* ================================================
          DYNAMIC HERO
      ================================================ */}

      {visible(settings?.show_hero) && (
        <section className="hero hero-background-carousel">

          <div
            className="hero-bg-image"
            aria-hidden="true"
          >

            <img
              key={currentSlide?.id}
              src={currentSlide?.src || consultantAbout}
              alt=""
            />

          </div>

          <div
            className="hero-bg-overlay"
            aria-hidden="true"
          />

          <div className="hero-copy">

            <span className="pill-label">

              {settings?.hero_badge ??
                "G EDUCONNECT · CONSULTANT NETWORK"}

            </span>

            <h1>

              {settings?.hero_title ?? (
                <>
                  Grow Your Education Consultancy
                  with the <em>Right Network</em>
                </>
              )}

            </h1>

            <p>

              {settings?.hero_subtitle ??
                "Partner with G Educonnect, connect with leading universities, access a wide range of programs, and get end-to-end support to grow your education business across India."}

            </p>

            <div className="hero-actions">

              <a className="btns btn-btn-primary" href={safeLink(settings?.hero_primary_button_link, "#partner-enquiry")}>{settings?.hero_primary_button_text ?? "Become a Partner"}<ArrowRight size={17} /></a>

              <a
                className="btns btn-btn-outline"
                href={safeLink(settings?.hero_secondary_button_link, "#benefits")}
              >

                {settings?.hero_secondary_button_text ?? "Explore Benefits"}

              </a>

            </div>

            <div className="hero-note">

              <CheckCircle2 size={16} />

              {settings?.hero_note ?? "Partnership support from enquiry to student enrolment"}

            </div>

          </div>

          {/* FLOATING BENEFITS */}

          <div className="hero-floating-benefits">

            <div className="floating-card float-one">

              <GraduationCap />

              <span>
                {heroSlides[0]?.label || "University Access"}
              </span>

            </div>

            <div className="floating-card float-two">

              <Headphones />

              <span>
                {heroSlides[1]?.label || "Dedicated Assistance"}
              </span>

            </div>

            <div className="floating-card float-three">

              <TrendingUp />

              <span>
                {heroSlides[2]?.label || "Business Growth"}
              </span>

            </div>

          </div>

          {/* HERO CONTROLS */}

          <div className="hero-carousel-controls">

            <button
              type="button"
              aria-label="Previous hero image"
              onClick={() =>
                setHeroIndex(
                  (i) =>
                    rotate(
                      i,
                      heroSlides.length,
                      -1
                    )
                )
              }
            >

              <ChevronLeft size={17} />

            </button>

            <div className="hero-carousel-dots">

              {heroSlides.map(
                (slide, i) => (

                  <button
                    type="button"
                    key={slide.id}
                    aria-label={`Show hero image ${i + 1}`}
                    className={
                      i === heroIndex % (heroSlides.length || 1)
                        ? "active"
                        : ""
                    }
                    onClick={() =>
                      setHeroIndex(i)
                    }
                  />

                )
              )}

            </div>

            <button
              type="button"
              aria-label="Next hero image"
              onClick={() =>
                setHeroIndex(
                  (i) =>
                    rotate(
                      i,
                      heroSlides.length,
                      1
                    )
                )
              }
            >

              <ChevronRight size={17} />

            </button>

          </div>

          <div className="hero-slide-label">

            {currentSlide?.label}

          </div>

        </section>
      )}

      {/* ================================================
          DYNAMIC STATISTICS
      ================================================ */}

      {visible(settings?.show_statistics) && (
        <section
          className="stats-strip"
          aria-label="Network highlights"
        >

          <div>

            <Users />

            <strong>

              {settings ? (
                <>
                  <AnimatedCounter target={partners} />
                  +
                </>
              ) : "—"}

            </strong>

            <span>Active Consultants</span>

          </div>

          <div>

            <Building2 />

            <strong>

              {settings ? (
                <>
                  <AnimatedCounter target={years} />
                  +
                </>
              ) : "—"}

            </strong>

            <span>Years of Experience</span>

          </div>

          <div>

            <MapPin />

            <strong>

              {loaded && !fetchError ? (
                <AnimatedCounter
                  target={allStates.length}
                />
              ) : "—"}

            </strong>

            <span>States Covered</span>

          </div>

          <div>

            <GraduationCap />

            <strong>

              {settings ? (
                <>
                  <AnimatedCounter target={students} />
                  +
                </>
              ) : "—"}

            </strong>

            <span>Admissions Managed</span>

          </div>

        </section>
      )}

      {/* ================================================
          PARTNERSHIP BENEFITS
      ================================================ */}

      {visible(settings?.show_benefits) && benefits.length > 0 && (
        <section
          className="section benefits-section"
          id="benefits"
        >

          <SectionTitle
            title={settings?.benefits_title ?? "Why Partner with G Educonnect"}
            subtitle={settings?.benefits_subtitle}
          />

          <div className="benefit-grid">

            {benefits.map(
              ([Icon, title, desc, id]) => (

                <article
                  className="benefit-card"
                  key={id}
                >

                  <div className="icon-bubble">

                    <Icon />

                  </div>

                  <h3>{title}</h3>

                  <p>{desc}</p>

                </article>

              )
            )}

          </div>

        </section>
      )}

      {/* ================================================
          DYNAMIC ABOUT SECTION
      ================================================ */}

      {settings && visible(settings.show_about) && (

        <section className="section cn-about-section">

          <div className="cn-about-grid">

            {/* ABOUT IMAGE */}

            <div className="cn-about-image">

              <img
                src={resolveImage(
                  settings.about_image,
                  consultantAbout
                )}
                alt={
                  settings.about_title ||
                  "G Educonnect Consultant Network"
                }
                loading="lazy"
                onError={(e) => {

                  if (
                    e.currentTarget.getAttribute("src")
                    !== consultantAbout
                  ) {

                    e.currentTarget.src =
                      consultantAbout;

                  }

                }}
              />

            </div>

            {/* ABOUT CONTENT */}

            <div className="cn-about-content">

              <span className="eyebrow">

                {settings.about_badge ?? "About Our Network"}

              </span>

              <h2>

                {settings.about_title}

              </h2>

              <p>

                {settings.about_description_1}

              </p>

              <p>

                {settings.about_description_2}

              </p>

              {/* DYNAMIC ABOUT FEATURES */}

              {features.length > 0 && (

                <div className="cn-about-features">

                  {features.map(
                    (feature) => {

                      const Icon =
                        Object.hasOwn(
                          NETWORK_ICONS,
                          feature.icon
                        )
                          ? NETWORK_ICONS[feature.icon]
                          : CheckCircle2;

                      return (

                        <article
                          className="cn-about-feature"
                          key={feature.id}
                        >

                          <div className="cn-about-feature-icon">

                            <Icon size={23} />

                          </div>

                          <div>

                            <h3>

                              {feature.title}

                            </h3>

                            <p>

                              {feature.description}

                            </p>

                          </div>

                        </article>

                      );

                    }
                  )}

                </div>

              )}

              <button
                type="button"
                className="btn btn-primary"
                onClick={scrollToForm}
              >

                Join Our Network

                <ArrowRight size={17} />

              </button>

            </div>

          </div>

        </section>

      )}

      {/* ================================================
          PARTNERSHIP PROCESS
      ================================================ */}

      {visible(settings?.show_process) && steps.length > 0 && (
        <section
          className="section process-section"
          id="how-it-works"
        >

          <SectionTitle
            title={settings?.process_title ?? "How the Partnership Works"}
            subtitle={settings?.process_subtitle}
          />

          <div className="process-grid">

            {steps.map(
              ([Icon, title, desc, id], i) => (

                <div
                  className="process-step"
                  key={id}
                >

                  <div className="process-icon">

                    <Icon />

                  </div>

                  <span className="step-number">

                    {String(i + 1).padStart(2, "0")}

                  </span>

                  <h3>{title}</h3>

                  <p>{desc}</p>

                </div>

              )
            )}

          </div>

        </section>
      )}

      {/* ================================================
          DYNAMIC NETWORK MAP
      ================================================ */}

      {visible(settings?.show_map) && (
        <section className="presence-section">

          <div className="cn-map-inner">

            <div className="cn-map-header">

              <div className="cn-section-label">

                {settings?.map_label ?? "Network Map"}

              </div>

              <h2 className="cn-section-title">

                {settings?.map_title ?? <>Our <em>Presence</em> Across India</>}

              </h2>

              {/* DYNAMIC STATE FILTERS */}

              <div className="cn-state-chips">

                {allStates.map(
                  (state) => (

                    <button
                      type="button"
                      key={state.key}
                      className={`cn-chip ${selectedState === state.key
                        ? "cn-chip-active"
                        : ""
                        }`}
                      onClick={() =>
                        setSelectedState(
                          state.key
                        )
                      }
                    >

                      <span className="cn-chip-dot" />

                      {state.name}

                    </button>

                  )
                )}

              </div>

            </div>

            {/* EMPTY NETWORK */}

            {loaded &&
              !fetchError &&
              allStates.length === 0 && (

                <p
                  style={{
                    textAlign: "center",
                    padding: "30px",
                  }}
                >

                  No active network locations
                  are currently available.

                </p>

              )}

            <div className="cn-map-layout">

              {/* MAP PANEL */}

              <div className="map-panel">

                <div className="map-watermark">

                  INDIA

                </div>

                {mapError ? (

                  <p
                    role="alert"
                    style={{
                      padding: "30px",
                    }}
                  >

                    {mapError}

                  </p>

                ) : !indiaData ? (

                  <p
                    style={{
                      padding: "30px",
                    }}
                  >

                    Loading network map...

                  </p>

                ) : (

                  <MapContainer
                    center={[22.5, 79]}
                    zoom={5}
                    minZoom={3}
                    maxZoom={10}
                    scrollWheelZoom={false}
                    zoomControl={false}
                    attributionControl={false}
                    dragging={true}
                    doubleClickZoom={false}
                    worldCopyJump={false}
                    style={{
                      height: "700px",
                      width: "100%",
                      background: "#f5f5f5",
                    }}
                  >

                    <ZoomControl
                      position="bottomright"
                    />

                    <FitBoundsToGeoJSON
                      geojsonData={
                        filteredGeoFeatures?.features?.length
                          ? filteredGeoFeatures
                          : indiaData
                      }
                      selectedState={selectedState}
                    />

                    {/* SELECTED STATE SHAPE */}

                    <GeoJSON
                      key={
                        filteredGeoFeatures?.features?.length
                          ? selectedState
                          : "all-india"
                      }
                      data={
                        filteredGeoFeatures?.features?.length
                          ? filteredGeoFeatures
                          : indiaData
                      }                      style={() => ({
                        fillColor: "#ef6c00",

                        fillOpacity:
                          filteredGeoFeatures?.features?.length
                            ? 1
                            : 0.35,

                        color: "#ffffff",

                        weight: 2,
                      })}
                    />

                    {/* STATE CONSULTANT MARKER */}

                    {stateCentroidMarkers.map(
                      (item) => (

                        <Marker
                          key={`state-${item.name}`}
                          position={item.pos}
                          icon={stateMarkerIcon(
                            item.name,
                            item.count
                          )}
                          interactive={false}
                          zIndexOffset={1000}
                        />

                      )
                    )}

                  </MapContainer>

                )}

              </div>

              {/* MAP SIDEBAR */}

              <div className="cn-sidebar">

                {/* NETWORK TOTAL */}

                <div className="cn-sidebar-card cn-crimson">

                  <div className="cn-sidebar-card-label">

                    Network Total

                  </div>

                  <div className="cn-sidebar-card-num">

                    {loaded && !fetchError ? (

                      <AnimatedCounter
                        target={totalConsultants}
                      />

                    ) : "—"}

                  </div>

                  <div className="cn-sidebar-card-sub">

                    Active City Consultants

                  </div>

                </div>

                {/* SELECTED STATE COUNT */}

                <div className="cn-sidebar-card">

                  <div className="cn-sidebar-card-label">

                    Consultants in State

                  </div>

                  <div className="cn-sidebar-card-num">

                    {
                      safeCount(
                        currentState?.consultant_count
                      ).toLocaleString("en-IN")
                    }

                  </div>

                  <div className="cn-sidebar-card-sub">

                    {currentState
                      ? `In ${currentState.name}`
                      : "No state selected"}

                  </div>

                </div>

                {/* ALL STATES OVERVIEW */}

                <div className="cn-city-list-card">

                  <div className="cn-city-list-title">

                    All States Overview

                  </div>

                  {allStates.map(
                    (state) => (

                      <div
                        role="button"
                        tabIndex={0}
                        className={`cn-city-entry ${selectedState === state.key
                          ? "cn-active"
                          : ""
                          }`}
                        key={state.key}
                        onClick={() =>
                          setSelectedState(
                            state.key
                          )
                        }
                        onKeyDown={(e) => {

                          if (
                            e.key === "Enter" ||
                            e.key === " "
                          ) {

                            e.preventDefault();

                            setSelectedState(
                              state.key
                            );

                          }

                        }}
                      >

                        <div className="cn-city-entry-top">

                          <span className="cn-city-name">

                            {state.name}

                          </span>

                          <span className="cn-city-count">

                            {state.consultant_count.toLocaleString(
                              "en-IN"
                            )}

                          </span>

                        </div>

                        <div className="cn-city-bar-track">

                          <div
                            className="cn-city-bar-fill"
                            style={{
                              width: `${(
                                state.consultant_count /
                                maxCount
                              ) * 100
                                }%`,
                            }}
                          />

                        </div>

                      </div>

                    )
                  )}

                </div>

              </div>

            </div>

          </div>

        </section>
      )}

      {/* ================================================
          TESTIMONIALS
          CMS-managed content
      ================================================ */}

      {visible(settings?.show_testimonials) && testimonials.length > 0 && (
        <section className="section testimonial-section">

          <div className="section-row-heading">

            <SectionTitle
              title={settings?.testimonials_title ?? "Consultant Testimonials"}
              subtitle={settings?.testimonials_subtitle}
            />

            <CarouselControls
              onPrev={() =>
                setTestimonialIndex(
                  (i) =>
                    rotate(
                      i,
                      testimonials.length,
                      -1
                    )
                )
              }
              onNext={() =>
                setTestimonialIndex(
                  (i) =>
                    rotate(
                      i,
                      testimonials.length,
                      1
                    )
                )
              }
            />

          </div>

          <div className="testimonial-grid">

            {visibleTestimonials.map(
              (item, i) => (

                <article
                  className="testimonial-card"
                  key={item.id}
                >

                  <img
                    src={item.image || [DUMMY_IMAGES.consultant1, DUMMY_IMAGES.consultant2, DUMMY_IMAGES.consultant3][i % 3]}
                    alt={item.name}
                    loading="lazy"
                    onError={(e) => { e.currentTarget.src = [DUMMY_IMAGES.consultant1, DUMMY_IMAGES.consultant2, DUMMY_IMAGES.consultant3][i % 3]; }}
                  />

                  <div className="quote-mark">

                    “

                  </div>

                  <blockquote>

                    {item.quote}

                  </blockquote>

                  <strong>

                    {item.name}

                  </strong>

                  <small>

                    {item.role}, {item.city}

                  </small>

                  <div className="stars">

                    {"★".repeat(Math.max(1, Math.min(5, Math.round(Number(item.rating) || 5))))}{"☆".repeat(5 - Math.max(1, Math.min(5, Math.round(Number(item.rating) || 5))))}

                  </div>

                </article>

              )
            )}

          </div>

          <div className="dots">

            {testimonials.map(
              (item, i) => (

                <button
                  type="button"
                  aria-label={`Show testimonial ${i + 1}`}
                  className={
                    i === testimonialIndex
                      ? "active"
                      : ""
                  }
                  key={item.id}
                  onClick={() =>
                    setTestimonialIndex(i)
                  }
                />

              )
            )}

          </div>

        </section>
      )}

      {/* ================================================
          TESTIMONIAL VIDEOS
      ================================================ */}

           <YouTubeShorts videos={videoStories} showAll={showAllVideos} title="After Class 12th, What’s Next?"
        subtitle="Watch our mentors explain how to choose a course, shortlist colleges and plan your next step."
        autoPlayCarousel={true} />

      {/* ================================================
          EVENTS
      ================================================ */}

      {visible(settings?.show_events) && events.length > 0 && (
        <section
          className="section events-section"
          id="events"
        >

          <div className="section-row-heading">

            <SectionTitle
              title={settings?.events_title ?? "Our Events"}
              subtitle={settings?.events_subtitle}
            />

            <div className="heading-actions">

              <a
                href="#events" onClick={e => { e.preventDefault(); setShowAllEvents(v => !v); }}
                className="text-link"
              >

                {showAllEvents ? "Show Fewer Events" : "View All Events"}

                <ArrowRight size={15} />

              </a>

              <CarouselControls
                onPrev={() =>
                  setEventIndex(
                    (i) =>
                      rotate(
                        i,
                        events.length,
                        -1
                      )
                  )
                }
                onNext={() =>
                  setEventIndex(
                    (i) =>
                      rotate(
                        i,
                        events.length,
                        1
                      )
                  )
                }
              />

            </div>

          </div>

          <div className="event-grid">

            {visibleEvents.map(
              (item, i) => (

                <article
                  className="event-card"
                  key={item.id}
                >

                  <img
                    src={item.image || [DUMMY_IMAGES.event1, DUMMY_IMAGES.event2, DUMMY_IMAGES.event3][i % 3]}
                    alt={item.title}
                    loading="lazy"
                    onError={(e) => { e.currentTarget.src = [DUMMY_IMAGES.event1, DUMMY_IMAGES.event2, DUMMY_IMAGES.event3][i % 3]; }}
                  />

                  <div className="event-info">

                    <div className="event-meta">

                      <span>

                        <CalendarDays size={13} />

                        {item.date}

                      </span>

                      <span>

                        <MapPin size={13} />

                        {item.place}

                      </span>

                    </div>

                    <h3>{item.title}</h3>

                    <p>{item.desc}</p>

                    <button
                      type="button"
                      className="small-outline"
                      onClick={() => { setGalleryIndex(0); setActiveGallery(item); }
                      }
                    >

                      View Gallery

                      <ArrowRight size={14} />

                    </button>

                  </div>

                </article>

              )
            )}

          </div>

        </section>
      )}

      {/* ================================================
          ENQUIRY AND FAQ SECTION
      ================================================ */}

      {(visible(settings?.show_enquiry) || (visible(settings?.show_faqs) && faqs.length > 0)) && (
        <section
          className="section enquiry-faq-section" style={!visible(settings?.show_enquiry) || !visible(settings?.show_faqs) || !faqs.length ? { gridTemplateColumns: "minmax(0,1fr)" } : undefined}
          id="partner-enquiry"
        >

          {/* PARTNERSHIP ENQUIRY */}

          {visible(settings?.show_enquiry) && (
            <div className="enquiry-card">

              <div className="form-heading">

                <div className="icon-bubble">

                  <Handshake />

                </div>

                <div>

                  <h2>

                    {settings?.enquiry_title ?? "Partnership Enquiry"}

                  </h2>

                  <p>

                    {settings?.enquiry_subtitle}

                  </p>

                </div>

              </div>

              {formSent ? (

                <div className="success-message">

                  <CheckCircle2 />

                  <h3>

                    Thank you for your interest!

                  </h3>

                  <p>

                    {formMessage}

                  </p>

                  <button
                    type="button"
                    className="small-outline"
                    onClick={() =>
                      setFormSent(false)
                    }
                  >

                    Return to enquiry form

                  </button>

                </div>

              ) : (

                <form onSubmit={submitEnquiry}>
                  {formError && <p role="alert" style={{ color: "#7a1f2b", gridColumn: "1 / -1" }}>{formError}</p>}

                  <label>

                    Full Name *

                    <input
                      name="full_name"
                      required
                      placeholder="Enter your full name"
                    />

                  </label>

                  <label>

                    Mobile Number *

                    <input
                      name="mobile"
                      required
                      type="tel"
                      maxLength={30}
                      placeholder="+91 Enter mobile number"
                    />

                  </label>

                  <label>

                    Email Address *

                    <input
                      name="email"
                      required
                      type="email"
                      placeholder="Enter your email address"
                    />

                  </label>

                  <label>

                    State *

                    <select
                      name="state"
                      required
                      defaultValue=""
                    >

                      <option
                        value=""
                        disabled
                      >

                        Select state

                      </option>

                      {indianStates.map(
                        (state) => (

                          <option
                            key={state}
                            value={state}
                          >

                            {state}

                          </option>

                        )
                      )}

                    </select>

                  </label>

                  <label>

                    City *

                    <input
                      name="city"
                      required
                      placeholder="Enter your city"
                    />

                  </label>

                  <label>

                    Consultancy / Firm Name *

                    <input
                      name="consultancy_name"
                      required
                      placeholder="Enter your consultancy name"
                    />

                  </label>

                  <label>

                    Years of Experience

                    <select
                      name="experience"
                      defaultValue=""
                    >

                      <option
                        value=""
                        disabled
                      >

                        Select experience

                      </option>

                      <option value="Less than 1 year">
                        Less than 1 year
                      </option>

                      <option value="1–3 years">
                        1–3 years
                      </option>

                      <option value="3–5 years">
                        3–5 years
                      </option>

                      <option value="5+ years">
                        5+ years
                      </option>

                    </select>

                  </label>

                  <label>

                    Services Interested In

                    <input
                      name="services"
                      placeholder="e.g. Online Education, Distance Education, Admissions"
                    />

                  </label>

                  <label className="remarks-field">

                    Remarks / Message

                    <textarea
                      name="remarks"
                      rows="4"
                      placeholder="Tell us more about your requirements..."
                    />

                  </label>

                  <button
                    className="btn btn-primary submit-btn"
                    type="submit" disabled={submitting}
                  >

                    {submitting ? "Submitting..." : "Submit Partnership Enquiry"}

                    <ArrowRight size={16} />

                  </button>

                </form>

              )}

            </div>
          )}

          {/* FAQ SECTION */}

          {visible(settings?.show_faqs) && faqs.length > 0 && (
            <div className="faq-card">

              <div className="form-heading">

                <div className="icon-bubble">

                  <CircleHelp />

                </div>

                <div>

                  <h2>

                    {settings?.faq_title ?? "Frequently Asked Questions"}

                  </h2>

                  <p>

                    {settings?.faq_subtitle}

                  </p>

                </div>

              </div>

              <div className="faq-list">

                {faqs.map(
                  ([question, answer, id], i) => (

                    <div
                      className={
                        openFaq === i
                          ? "faq-item open"
                          : "faq-item"
                      }
                      key={id}
                    >

                      <button
                        type="button"
                        aria-expanded={openFaq === i}
                        onClick={() =>
                          setOpenFaq(
                            openFaq === i
                              ? -1
                              : i
                          )
                        }
                      >

                        {question}

                        {openFaq === i ? (

                          <Minus size={16} />

                        ) : (

                          <Plus size={16} />

                        )}

                      </button>

                      {openFaq === i && (

                        <p>{answer}</p>

                      )}

                    </div>

                  )
                )}

              </div>

            </div>
          )}

        </section>
      )}

      {/* ================================================
          FINAL CTA
      ================================================ */}

      {visible(settings?.show_cta) && (
        <section className="final-cta">

          <div className="cta-icon">

            <Handshake />

          </div>

          <div>

            <h2>

              {settings?.cta_title ?? "Ready to Grow Your Education Consultancy?"}

            </h2>

            <p>

              {settings?.cta_description}

            </p>

          </div>

          <a className="btn btn-light" href={safeLink(settings?.cta_button_link, "#partner-enquiry")}>{settings?.cta_button_text ?? "Join Our Network"}<ArrowRight size={16} /></a>

        </section>
      )}

      {/* ================================================
          VIDEO PREVIEW MODAL
      ================================================ */}

      {activeVideo && (

        <div
          className="cn-media-modal-backdrop"
          onClick={() =>
            setActiveVideo(null)
          }
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Video preview"
            className="cn-media-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <button
              type="button"
              className="cn-media-close"
              aria-label="Close video preview"
              onClick={() =>
                setActiveVideo(null)
              }
            >

              ×

            </button>

            {activeVideo.video_type === "youtube" && videoEmbed(activeVideo.video_url) ? <iframe title={activeVideo.title} src={videoEmbed(activeVideo.video_url)} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen style={{ width: "100%", aspectRatio: "16/9", border: 0 }} /> : (activeVideo.video_type === "upload" || /\.(mp4|webm)([?#].*)?$/i.test(activeVideo.video_url || "")) && resolveImage(activeVideo.video_url) ? <video src={resolveImage(activeVideo.video_url)} controls playsInline style={{ width: "100%", maxHeight: "65vh" }} /> : safeLink(activeVideo.video_url) ? <a className="btn btn-primary" href={safeLink(activeVideo.video_url)} target="_blank" rel="noopener noreferrer">Watch Video</a> : <p>Video unavailable.</p>}

            <h2>

              {activeVideo.title}

            </h2>

            <p>

              {activeVideo.tagline}

            </p>

            <p>{[activeVideo.name, activeVideo.role].filter(Boolean).join(" · ")}</p>

          </div>

        </div>

      )}

      {/* ================================================
          EVENT GALLERY PREVIEW
      ================================================ */}

      {activeGallery && (

        <div
          className="cn-media-modal-backdrop"
          onClick={() =>
            setActiveGallery(null)
          }
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Event preview"
            className="cn-media-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <button
              type="button"
              className="cn-media-close"
              aria-label="Close event preview"
              onClick={() =>
                setActiveGallery(null)
              }
            >

              ×

            </button>

            {galleryImage && <img src={resolveImage(galleryImage.image_url)} alt={galleryImage.alt_text || activeGallery.title} style={{ width: "100%", maxHeight: "60vh", objectFit: "contain" }} />}
            {galleryImages.length > 1 && <CarouselControls onPrev={() => setGalleryIndex(i => rotate(i, galleryImages.length, -1))} onNext={() => setGalleryIndex(i => rotate(i, galleryImages.length, 1))} />}
            {galleryImage?.caption && <p>{galleryImage.caption}</p>}

            <h2>

              {activeGallery.title}

            </h2>

            <p>

              {activeGallery.date}
              {" · "}
              {activeGallery.place}

            </p>

            <p>

              {activeGallery.desc}

            </p>

          </div>

        </div>

      )}

    </div>

  );
}
