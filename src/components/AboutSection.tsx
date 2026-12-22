'use client';

import React, { useEffect, useRef } from 'react';

export interface AboutSectionProps {
  reducedMotion?: boolean;
  onJoinCelebration: () => void;
  onBackToHome: () => void;
}

const CELEBRATION_STEPS = [
  {
    number: '01',
    title: 'Join the Celebration',
    description:
      'Register and share a few details about yourself, including your gift preferences and delivery address.',
    image: '/about/step-1-join.jpg',
    alt: 'Warm ivory festive invitation card beside a ribbon-tied gift box'
  },
  {
    number: '02',
    title: 'Discover Your Secret Friend',
    description:
      'Find out who you will be surprising this year through a confidential gift-matching process.',
    image: '/about/step-2-discover.jpg',
    alt: 'Burgundy envelope with a champagne gold wax seal beside a wrapped gift'
  },
  {
    number: '03',
    title: 'Choose Something Thoughtful',
    description:
      "Keeping your friend's interests and preferences in mind, choose a gift that will bring a smile to their face.",
    image: '/about/step-3-choose.jpg',
    alt: 'Open gift box with tissue paper, golden satin ribbon and gift tag'
  },
  {
    number: '04',
    title: 'Enjoy the Surprise',
    description:
      'Send your thoughtful gift, look forward to your own surprise and enjoy another wonderful festive memory.',
    image: '/about/step-4-surprise.jpg',
    alt: 'Two beautifully wrapped presents in forest green and burgundy with gold bows'
  }
] as const;

const GIFT_INSPIRATIONS = [
  {
    title: 'Books and premium journals',
    image: '/about/gift-books.jpg'
  },
  {
    title: 'Personalised coffee mugs',
    image: '/about/gift-mugs.jpg'
  },
  {
    title: 'Premium pens and stationery',
    image: '/about/gift-pens.jpg'
  },
  {
    title: 'Indoor plants and desk greenery',
    image: '/about/gift-plants.jpg'
  },
  {
    title: 'Chocolates and festive treats',
    image: '/about/gift-chocolates.jpg'
  },
  {
    title: 'Desk accessories',
    image: '/about/gift-desk.jpg'
  },
  {
    title: 'Personalised keepsakes',
    image: '/about/gift-keepsakes.jpg'
  },
  {
    title: 'Elegant gift hampers',
    image: '/about/gift-hampers.jpg'
  },
  {
    title: 'Home décor accessories',
    image: '/about/gift-decor.jpg'
  },
  {
    title: 'Thoughtfully wrapped surprise gifts',
    image: '/about/gift-wrapped.jpg'
  }
] as const;

const TIMELINE_YEARS = [
  {
    year: '2024',
    label: 'The Beginning',
    description:
      'A simple idea to bring people together through the joy of giving.'
  },
  {
    year: '2025',
    label: 'The Tradition Continued',
    description:
      'Another season of friendship, thoughtful surprises and shared happiness.'
  },
  {
    year: '2026',
    label: 'Creating More Beautiful Memories',
    description:
      'Our third consecutive year of coming together, celebrating friendship and ending the year with a smile.'
  }
] as const;

function FloatingGiftOrnament() {
  return (
    <svg
      className="ss-about-floating-gift"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="12"
        y="26"
        width="40"
        height="28"
        rx="4"
        fill="#6E1D2C"
        stroke="#E6C98A"
        strokeWidth="1.5"
      />
      <rect x="28.5" y="26" width="7" height="28" fill="#D4AF6A" />
      <rect
        x="12"
        y="37"
        width="40"
        height="5.5"
        fill="#D4AF6A"
        opacity="0.9"
      />
      <rect
        x="9"
        y="20"
        width="46"
        height="7.5"
        rx="2.5"
        fill="#842437"
        stroke="#E6C98A"
        strokeWidth="1.5"
      />
      <rect x="28.5" y="20" width="7" height="7.5" fill="#EBD39C" />
      <path
        d="M32 20C27 12.5 18 12.5 19 18C19.6 21 26.8 20.8 32 20Z"
        fill="#E6C98A"
      />
      <path
        d="M32 20C37 12.5 46 12.5 45 18C44.4 21 37.2 20.8 32 20Z"
        fill="#E6C98A"
      />
      <circle cx="32" cy="19.5" r="2.6" fill="#FFF3D1" />
    </svg>
  );
}

function LocationPinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 21s-6.5-5.8-6.5-11.2a6.5 6.5 0 1 1 13 0C18.5 15.2 12 21 12 21Z" />
      <circle cx="12" cy="9.8" r="2.4" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 16.92v2.7a1.9 1.9 0 0 1-2.07 1.9 18.8 18.8 0 0 1-8.2-2.91 18.5 18.5 0 0 1-5.7-5.7 18.8 18.8 0 0 1-2.91-8.24A1.9 1.9 0 0 1 5 2.6h2.7a1.9 1.9 0 0 1 1.9 1.63c.12.9.34 1.78.66 2.63a1.9 1.9 0 0 1-.43 2l-1.15 1.15a15.2 15.2 0 0 0 5.7 5.7l1.15-1.15a1.9 1.9 0 0 1 2-.43c.85.32 1.73.54 2.63.66A1.9 1.9 0 0 1 22 16.92Z" />
    </svg>
  );
}

export function AboutSection({
  reducedMotion = false,
  onJoinCelebration,
  onBackToHome
}: AboutSectionProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = rootRef.current;
    if (!container) return;

    const nodes = Array.from(
      container.querySelectorAll<HTMLElement>('.ss-about-reveal')
    );

    if (
      reducedMotion ||
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      nodes.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    nodes.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="ss-about-invitation">
      {/* ================================================================
          1. ABOUT SECTION — HERO
         ================================================================ */}
      <section className="ss-about-hero ss-about-reveal is-visible">
        <div className="ss-about-hero-glow" aria-hidden="true" />
        <span className="ss-about-sparkle sp-1" aria-hidden="true">
          ✦
        </span>
        <span className="ss-about-sparkle sp-2" aria-hidden="true">
          ✧
        </span>
        <span className="ss-about-sparkle sp-3" aria-hidden="true">
          ✦
        </span>

        <div className="ss-about-hero-grid">
          <div className="ss-about-hero-copy">
            <div className="ss-about-eyebrow-row">
              <span className="ss-about-gold-rule" aria-hidden="true" />
              <span className="ss-about-eyebrow">
                CELEBRATING OUR THIRD CONSECUTIVE YEAR
              </span>
            </div>

            <h1>More Than Just a Gift</h1>
            <p className="ss-about-hero-subtitle">
              A Celebration of Friendship, Thoughtfulness and Togetherness
            </p>

            <div className="ss-about-hero-body">
              <p>
                Some of the most beautiful memories begin with the simplest
                gestures.
              </p>
              <p>
                Secret Santa 2026 is a friendly gift-exchange celebration that
                brings colleagues together during the Christmas and New Year
                season. Beyond our everyday meetings, responsibilities and busy
                schedules, it offers a wonderful opportunity to connect,
                appreciate one another and share a little happiness.
              </p>
              <p>
                Now in its third consecutive year, this lovely tradition
                continues to bring people together across different cities
                through thoughtful gifts, unexpected surprises and memorable
                moments.
              </p>
            </div>
          </div>

          <div className="ss-about-hero-visual">
            <div className="ss-about-hero-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/about/hero-gifts.jpg"
                alt="Beautifully wrapped festive presents with champagne gold ribbons and warm golden lights"
                loading="eager"
              />
              <div className="ss-about-hero-ribbon-badge">
                <FloatingGiftOrnament />
                <div>
                  <strong>Secret Santa 2026</strong>
                  <span>Thoughtful Surprises Across Cities</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          2. THE JOY BEHIND THE TRADITION
         ================================================================ */}
      <section className="ss-about-joy ss-about-reveal">
        <div className="ss-about-joy-inner">
          <div className="ss-about-joy-story">
            <span className="ss-about-section-kicker">
              THE JOY BEHIND THE TRADITION
            </span>
            <h2>Someone, Somewhere, Is Thinking of You</h2>
            <p>
              There&apos;s something special about receiving a surprise from
              someone who has taken the time to think about you.
            </p>
            <p>
              In this celebration, every participant becomes someone&apos;s
              Secret Santa while having a Secret Santa of their own.
            </p>
            <p>
              From the excitement of discovering your assigned friend to
              choosing a thoughtful gift and waiting for your own surprise,
              every little moment adds to the happiness of the season.
            </p>
            <p>
              It&apos;s not about expensive gifts or grand gestures. It&apos;s
              about making someone feel remembered, appreciated and special.
            </p>
          </div>

          <aside className="ss-about-quote-panel" aria-label="Highlighted quote">
            <span className="ss-about-quote-ornament" aria-hidden="true">
              ✦
            </span>
            <blockquote>
              “Sometimes, the most beautiful gift is simply knowing that someone
              thought about you.”
            </blockquote>
            <span className="ss-about-quote-line" aria-hidden="true" />
          </aside>
        </div>
      </section>

      {/* ================================================================
          3. HOW THE CELEBRATION WORKS
         ================================================================ */}
      <section className="ss-about-section ss-about-reveal">
        <div className="ss-about-section-header">
          <span className="ss-about-section-kicker">
            HOW THE CELEBRATION WORKS
          </span>
          <h2>Four Simple Steps to a Memorable Surprise</h2>
        </div>

        <div className="ss-about-steps-grid">
          {CELEBRATION_STEPS.map((step) => (
            <article key={step.number} className="ss-about-step-card">
              <div className="ss-about-step-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={step.image} alt={step.alt} loading="lazy" />
                <span className="ss-about-step-pill">Step {step.number}</span>
              </div>
              <div className="ss-about-step-body">
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </article>
          ))}
        </div>

        <p className="ss-about-supporting-banner">
          The secret makes it exciting. The thought makes it meaningful. The
          smile makes it worthwhile.
        </p>
      </section>

      {/* ================================================================
          4. GIFT INSPIRATION
         ================================================================ */}
      <section className="ss-about-section ss-about-gallery-wrap ss-about-reveal">
        <div className="ss-about-section-header">
          <span className="ss-about-section-kicker">GIFT INSPIRATION</span>
          <h2>Little Gifts. Beautiful Memories.</h2>
          <p className="ss-about-section-lead">
            Wondering what to gift your secret friend? Here are a few ideas to
            inspire you. Sometimes, the simplest gifts leave the most lasting
            impressions.
          </p>
        </div>

        <div className="ss-about-gallery-grid">
          {GIFT_INSPIRATIONS.map((item) => (
            <figure key={item.title} className="ss-about-gift-tile">
              <div className="ss-about-gift-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={item.title} loading="lazy" />
              </div>
              <figcaption>{item.title}</figcaption>
            </figure>
          ))}
        </div>

        <p className="ss-about-gallery-note">
          These are just a few ideas. Feel free to surprise your secret friend
          with something uniquely thoughtful.
        </p>
      </section>

      {/* ================================================================
          5. MEET THE ORGANISER
         ================================================================ */}
      <section className="ss-about-section ss-about-reveal">
        <div className="ss-about-section-header">
          <span className="ss-about-section-kicker">
            THE PERSON BEHIND THE TRADITION
          </span>
          <h2>Bringing Us Together</h2>
        </div>

        <div className="ss-about-organiser-card">
          <div className="ss-about-organiser-profile">
            <div className="ss-about-organiser-header">
              <span className="ss-about-organiser-role">
                Organiser — Secret Santa 2026
              </span>
              <h3>Dr. Y V K Ravikumar</h3>
              <div className="ss-about-organiser-affiliation">
                <span>Associate Professor (Off Campus)</span>
                <span>
                  Department of Computer Science &amp; Information Systems
                </span>
                <span>BITS Pilani</span>
              </div>
            </div>

            <div className="ss-about-organiser-divider" />

            <dl className="ss-about-contact-list">
              <div className="ss-about-contact-row">
                <dt>
                  <span className="ss-about-contact-icon">
                    <LocationPinIcon />
                  </span>
                  <span>Office Address</span>
                </dt>
                <dd>
                  Off Campus Center C2
                  <br />
                  Spaces and More Building
                  <br />
                  Road Number 36, Jubilee Hills
                  <br />
                  Hyderabad – 500033
                </dd>
              </div>

              <div className="ss-about-contact-row">
                <dt>
                  <span className="ss-about-contact-icon">
                    <MailIcon />
                  </span>
                  <span>Email</span>
                </dt>
                <dd>
                  <a href="mailto:yvk.ravikumar@pilani.bits-pilani.ac.in">
                    yvk.ravikumar@pilani.bits-pilani.ac.in
                  </a>
                </dd>
              </div>

              <div className="ss-about-contact-row">
                <dt>
                  <span className="ss-about-contact-icon">
                    <PhoneIcon />
                  </span>
                  <span>Contact Number</span>
                </dt>
                <dd>
                  <a href="tel:+919490233116">+91 94902 33116</a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="ss-about-appreciation-panel">
            <span className="ss-about-appreciation-label">
              Note of Appreciation
            </span>
            <p>
              Behind every beautiful tradition is someone who takes the
              initiative to bring people together.
            </p>
            <p>
              A special note of appreciation to Dr. Y V K Ravikumar for
              organising Secret Santa for its third consecutive year and
              creating another opportunity for colleagues to connect, share
              happiness and celebrate friendship beyond their everyday
              professional lives.
            </p>
            <p>
              It&apos;s thoughtful initiatives like these that turn colleagues
              into friends and simple occasions into lasting memories.
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================
          6. CELEBRATING THREE WONDERFUL YEARS
         ================================================================ */}
      <section className="ss-about-timeline-section ss-about-reveal">
        <div className="ss-about-section-header">
          <span className="ss-about-section-kicker">
            CELEBRATING THREE WONDERFUL YEARS
          </span>
          <h2>A Tradition Worth Continuing</h2>
        </div>

        <div className="ss-about-timeline-grid">
          {TIMELINE_YEARS.map((item, idx) => (
            <article
              key={item.year}
              className={`ss-about-timeline-card ${
                idx === TIMELINE_YEARS.length - 1 ? 'is-current' : ''
              }`}
            >
              <div className="ss-about-timeline-marker">
                <span className="ss-about-timeline-dot" aria-hidden="true" />
                <span className="ss-about-timeline-year">{item.year}</span>
              </div>
              <h3>
                {item.year} — {item.label}
              </h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ================================================================
          7. CLOSING SECTION
         ================================================================ */}
      <section className="ss-about-closing ss-about-reveal">
        <div className="ss-about-closing-inner">
          <span className="ss-about-sparkle-inline" aria-hidden="true">
            ✦
          </span>
          <h2>Let&apos;s Make Someone Smile This Year</h2>
          <p>
            Another year is coming to an end, and what better way to celebrate
            it than by bringing a little happiness into someone else&apos;s
            life?
          </p>
          <p>
            Let&apos;s make Secret Santa 2026 another beautiful chapter in our
            shared tradition.
          </p>

          <div className="ss-about-closing-highlight">
            One Secret Friend. One Thoughtful Gift. Countless Smiles.
          </div>

          <div className="ss-about-closing-actions">
            <button
              type="button"
              onClick={onJoinCelebration}
              className="ss-about-btn-primary"
            >
              Join the Celebration
            </button>
            <button
              type="button"
              onClick={onBackToHome}
              className="ss-about-btn-secondary"
            >
              Back to Home
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
