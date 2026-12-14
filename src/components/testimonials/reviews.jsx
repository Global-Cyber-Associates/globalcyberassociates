import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { Star, X } from "lucide-react";
import "./reviews.css";

/* Optional `photo` (a person's picture) or `logo` (company logo) fills the frame;
   `photo` wins if both are set. With neither, the first letter of the name shows.
   Logo files live in public/logos/. To add a review, add an entry here. */
const testimonials = [
    {
        name: "Vignesh",
        role: "CTO",
        company: "Avotrix",
        logo: "/logos/avotrix.png",
        paragraphs: [
            "The platform gives organizations real clarity on devices, user activity, and productivity, and the unified dashboards for CEO, CFO, and Manager roles are a strong touch & USP.",
            "It's a practical fits for any business looking for an exact, ready-to-use employee monitoring solution.",
            "Great work by you and the Global Cyber Associates team. I'd be happy to recommend VisuN AI to organizations in my network.",
        ],
    },
    {
        name: "Vidhyasri",
        role: "",
        company: "Staunch Technologies",
        logo: "/logos/staunch.webp",
        paragraphs: [
            "We had a positive experience exploring the product and were particularly impressed by its innovative and practical features.",
            "The attendance integration with payroll processing is a standout feature, offering significant value in simplifying employee attendance management and streamlining salary calculations.",
            "The file transfer monitoring functionality provides enhanced visibility and control over organizational data movement, while the reporting and screen monitoring capabilities offer valuable insights into employee activities and operational efficiency.",
            "Overall, the product offers a comprehensive and well-integrated solution for employee monitoring, attendance management, and productivity tracking. We appreciate the thoughtful combination of these features and believe they can add significant value to organizational operations.",
        ],
    },
];

// The list is repeated until one half of the track is wider than a wide screen;
// the track holds two such halves and slides left by exactly one.
const TESTIMONIAL_MIN_CARDS = 6;
const TESTIMONIAL_SECONDS_PER_CARD = 9;

function TestimonialPhoto({ t }) {
    // A missing or broken image falls back to the initial instead of a broken icon.
    const [failed, setFailed] = React.useState(false);
    const src = t.photo || t.logo;
    return (
        <div className="landing-testimonial-photo">
            {src && !failed ? (
                <img
                    className={t.photo ? undefined : "is-logo"}
                    src={src}
                    alt={t.photo ? t.name : `${t.company || t.name} logo`}
                    loading="lazy"
                    onError={() => setFailed(true)}
                />
            ) : (
                <span aria-hidden="true">{t.name.charAt(0)}</span>
            )}
        </div>
    );
}

function TestimonialStars() {
    return (
        <div className="landing-testimonial-stars" role="img" aria-label="5 out of 5 stars">
            {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} size={22} fill="currentColor" strokeWidth={0} />
            ))}
        </div>
    );
}

function TestimonialModal({ t, onClose }) {
    useEffect(() => {
        const onKey = (e) => { if (e.key === "Escape") onClose(); };
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [onClose]);

    // Portalled to <body> so the home page's stacking context can't put the header over it.
    return createPortal(
        <div className="landing-testimonial-overlay" onClick={onClose}>
            <div
                className="landing-testimonial-modal"
                role="dialog"
                aria-modal="true"
                aria-label={`Testimonial from ${t.name}`}
                onClick={(e) => e.stopPropagation()}
            >
                <button type="button" className="landing-testimonial-close" onClick={onClose} aria-label="Close">
                    <X size={20} />
                </button>
                <div className="landing-testimonial-modal-head">
                    <TestimonialPhoto t={t} />
                    <div>
                        <strong>{t.name}</strong>
                        <small>{[t.role, t.company].filter(Boolean).join(", ")}</small>
                        <TestimonialStars />
                    </div>
                </div>
                <div className="landing-testimonial-modal-body">
                    {t.paragraphs.map((p) => (
                        <p key={p}>{p}</p>
                    ))}
                </div>
            </div>
        </div>,
        document.body
    );
}

function Testimonials() {
    const [openIndex, setOpenIndex] = React.useState(null);
    const closeModal = React.useCallback(() => setOpenIndex(null), []);

    const copies = Math.max(1, Math.ceil(TESTIMONIAL_MIN_CARDS / testimonials.length));
    const half = Array.from({ length: copies }, () => testimonials).flat();
    const duration = half.length * TESTIMONIAL_SECONDS_PER_CARD;

    return (
        <section id="testimonials" className="landing-testimonials">
            <div className="landing-testimonials-header">
                <h2>What our <span>customers say</span></h2>
                <p>Feedback from teams who have explored VisuN AI.</p>
            </div>
            <div className={`landing-testimonials-viewport${openIndex !== null ? " is-paused" : ""}`}>
                <div className="landing-testimonials-track" style={{ animationDuration: `${duration}s` }}>
                    {[0, 1].flatMap((copy) => half.map((t, i) => {
                        const isClone = copy === 1;
                        const preview = t.paragraphs.slice(0, 2).join(" ");
                        return (
                            <figure
                                key={`${copy}-${i}`}
                                className="landing-testimonial"
                                aria-hidden={isClone || undefined}
                            >
                                <span className="landing-testimonial-bg" aria-hidden="true" />
                                <TestimonialPhoto t={t} />
                                <figcaption className="landing-testimonial-author">
                                    <strong>{t.name}</strong>
                                    <small>{[t.role, t.company].filter(Boolean).join(", ")}</small>
                                </figcaption>
                                <blockquote>
                                    <p>{preview}</p>
                                </blockquote>
                                <div className="landing-testimonial-foot">
                                    <TestimonialStars />
                                    <button
                                        type="button"
                                        className="landing-testimonial-more"
                                        tabIndex={isClone ? -1 : undefined}
                                        onClick={() => setOpenIndex(i % testimonials.length)}
                                    >
                                        Read full testimonial
                                    </button>
                                </div>
                            </figure>
                        );
                    }))}
                </div>
            </div>
            {openIndex !== null && (
                <TestimonialModal t={testimonials[openIndex]} onClose={closeModal} />
            )}
        </section>
    );
}

export default Testimonials;
