"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MOCK_TRIP } from "@/lib/mock-data";
import type {
  TripPlan, TripIntent, Activity, DriverOption,
  FlightOption, HotelOption, CarOption,
} from "@/lib/types";

interface ResultsPageProps {
  tripBrief: string;
  intent:    TripIntent | null;
  onReset:   () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

function buildFlightLink(intent: TripIntent | null): string {
  const origin = intent?.origin      ?? "Austin";
  const dest   = intent?.destination ?? "Tokyo";
  const date   = intent?.departureDate ? " on " + intent.departureDate : "";
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(
    `Flights from ${origin} to ${dest}${date}`
  )}`;
}

/* ── Thin hover-lift card wrapper ─────────────────────────────────────────── */
function Card({
  children,
  delay = 0,
  dark  = false,
  noPad = false,
}: {
  children: React.ReactNode;
  delay?: number;
  dark?:  boolean;
  noPad?: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE, delay }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 20,
        background:   dark ? "#111" : "#fff",
        border:       dark ? "none"  : "1px solid rgba(0,0,0,0.08)",
        boxShadow: hovered
          ? dark
            ? "0 28px 70px rgba(0,0,0,0.28), 0 8px 24px rgba(0,0,0,0.16)"
            : "0 12px 48px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06)"
          : dark
            ? "0 20px 56px rgba(0,0,0,0.20), 0 4px 16px rgba(0,0,0,0.12)"
            : "0 4px 24px rgba(0,0,0,0.05), 0 1px 4px rgba(0,0,0,0.04)",
        transform:  hovered ? "translateY(-3px)" : "translateY(0px)",
        transition: "transform 0.22s ease, box-shadow 0.22s ease",
        overflow: "hidden",
        padding: noPad ? 0 : undefined,
      }}
    >
      {children}
    </motion.div>
  );
}

/* ── Small tag chip ──────────────────────────────────────────────────────── */
function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      padding: "4px 12px", borderRadius: 99,
      background: "rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.08)",
      fontSize: 12, fontWeight: 500, color: "#111",
    }}>
      {children}
    </span>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
export default function ResultsPage({ tripBrief, intent, onReset }: ResultsPageProps) {
  const [phase, setPhase] = useState<"thinking" | "results">("thinking");
  const [plan]            = useState<TripPlan>(MOCK_TRIP);

  useEffect(() => {
    const t = setTimeout(() => setPhase("results"), 2000);
    return () => clearTimeout(t);
  }, []);

  const dest   = intent?.destination ?? plan.hotel.location;
  const nights = intent?.nights      ?? plan.hotel.nights;
  const pax    = intent?.travelers   ?? 1;

  return (
    <>
      <style>{`
        .book-primary:hover  { opacity: 0.82 !important; }
        .book-ghost:hover    { background: rgba(255,255,255,0.12) !important; }
        .cta-link:hover      { opacity: 0.72 !important; }
        .inner-card          { transition: box-shadow 0.2s ease, transform 0.2s ease; }
        .inner-card:hover    { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.09) !important; }
        .activity-book:hover { opacity: 0.75 !important; }
        .chip-hover:hover    { border-color: #111 !important; color: #111 !important; }
      `}</style>

      <div style={{ minHeight: "100svh", background: "#fff" }}>

        {/* ── Fixed header ──────────────────────────────────────────────── */}
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
          height: 56,
          background: "rgba(255,255,255,0.88)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          borderBottom: "1px solid rgba(0,0,0,0.07)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 24px",
        }}>
          <span style={{
            fontSize: 16, fontWeight: 700,
            letterSpacing: "0.18em", textTransform: "uppercase", color: "#111",
          }}>
            Rihla
          </span>
          <button
            onClick={onReset}
            style={{
              padding: "7px 16px", borderRadius: 99,
              border: "1px solid rgba(0,0,0,0.10)",
              background: "transparent",
              color: "rgba(0,0,0,0.5)", fontSize: 13, fontWeight: 500,
              cursor: "pointer", fontFamily: "inherit",
              transition: "border-color 0.15s, color 0.15s",
            }}
            onMouseEnter={(e) => {
              const b = e.currentTarget as HTMLButtonElement;
              b.style.borderColor = "#111"; b.style.color = "#111";
            }}
            onMouseLeave={(e) => {
              const b = e.currentTarget as HTMLButtonElement;
              b.style.borderColor = "rgba(0,0,0,0.10)";
              b.style.color = "rgba(0,0,0,0.5)";
            }}
          >
            ← New search
          </button>
        </div>

        {/* ── Scrollable content ────────────────────────────────────────── */}
        <div style={{ paddingTop: 56 }}>
          <div style={{
            maxWidth: 720, margin: "0 auto",
            padding: "32px 20px 80px",
            display: "flex", flexDirection: "column", gap: 16,
          }}>

            {/* User's message bubble */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              style={{ display: "flex", justifyContent: "flex-end" }}
            >
              <div style={{
                maxWidth: "80%",
                padding: "13px 18px",
                borderRadius: "18px 18px 4px 18px",
                background: "#111", color: "#fff",
                fontSize: 15, lineHeight: 1.65,
              }}>
                {tripBrief}
              </div>
            </motion.div>

            {/* ── THINKING state ──────────────────────────────────────── */}
            <AnimatePresence>
              {phase === "thinking" && (
                <motion.div
                  key="thinking"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}
                >
                  {/* Bouncing dots */}
                  <div style={{ display: "flex", gap: 6, alignItems: "center", paddingLeft: 4 }}>
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ y: [0, -5, 0], opacity: [0.3, 1, 0.3] }}
                        transition={{
                          duration: 1.1,
                          repeat: Infinity,
                          delay: i * 0.18,
                          ease: "easeInOut",
                        }}
                        style={{
                          width: 7, height: 7,
                          borderRadius: "50%",
                          background: "#111",
                        }}
                      />
                    ))}
                  </div>

                  {/* Skeleton cards animate in while thinking */}
                  {[300, 260, 220].map((h, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.12 }}
                      style={{
                        width: "100%", height: h, borderRadius: 20,
                        border: "1px solid rgba(0,0,0,0.06)",
                        background: "linear-gradient(105deg, #f5f5f3 0%, #ebebeb 45%, #f5f5f3 80%)",
                        backgroundSize: "200% 100%",
                        animation: "shimmer 1.8s ease infinite",
                      }}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── RESULTS ─────────────────────────────────────────────── */}
            <AnimatePresence>
              {phase === "results" && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ display: "flex", flexDirection: "column", gap: 16 }}
                >
                  {/* Summary strip */}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}
                  >
                    <span style={{ fontSize: 13, color: "rgba(0,0,0,0.38)", marginRight: 2 }}>
                      Best plan found ·
                    </span>
                    <Chip>{dest}</Chip>
                    <Chip>{nights} nights</Chip>
                    <Chip>{pax} traveler{pax > 1 ? "s" : ""}</Chip>
                    <Chip>${plan.totalCost.toLocaleString()} total</Chip>
                    <span style={{
                      padding: "4px 12px", borderRadius: 99,
                      background: "#f0fdf4", border: "1px solid rgba(22,163,74,0.2)",
                      fontSize: 12, fontWeight: 600, color: "#16a34a",
                    }}>
                      ↓ ${plan.savings.toLocaleString()} saved
                    </span>
                  </motion.div>

                  {/* CARD 0 — AI summary */}
                  <Card delay={0.04}>
                    <div style={{ padding: "22px 24px", display: "flex", gap: 14, alignItems: "flex-start" }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                        background: "#111",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 15, color: "#fff",
                      }}>✦</div>
                      <div>
                        <p style={{
                          fontSize: 11, fontWeight: 600, letterSpacing: "0.08em",
                          textTransform: "uppercase", color: "rgba(0,0,0,0.32)", marginBottom: 7,
                        }}>Your AI concierge</p>
                        <p style={{ fontSize: 15, color: "#111", lineHeight: 1.72 }}>
                          {plan.aiSummary}
                        </p>
                      </div>
                    </div>
                  </Card>

                  {/* CARD 1 — Flight (dark) */}
                  <Card delay={0.13} dark>
                    <FlightPanel flight={plan.flight} intent={intent} />
                  </Card>

                  {/* CARD 2 — Hotel */}
                  <Card delay={0.22} noPad>
                    <HotelPanel hotel={plan.hotel} />
                  </Card>

                  {/* CARD 3 — Transport */}
                  {(plan.car || plan.driver) && (
                    <Card delay={0.31}>
                      <TransportPanel car={plan.car} driver={plan.driver} />
                    </Card>
                  )}

                  {/* CARD 4 — Activities */}
                  {plan.activities.length > 0 && (
                    <Card delay={0.40}>
                      <ActivitiesPanel activities={plan.activities} />
                    </Card>
                  )}

                  {/* CARD 5 — Itinerary */}
                  <Card delay={0.49}>
                    <ItineraryPanel plan={plan} />
                  </Card>

                  {/* FINAL — Book CTA block */}
                  <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: EASE, delay: 0.58 }}
                    style={{
                      borderRadius: 20, background: "#111",
                      padding: "28px 28px",
                      display: "flex", alignItems: "center",
                      justifyContent: "space-between", flexWrap: "wrap", gap: 20,
                    }}
                  >
                    <div>
                      <p style={{
                        fontSize: 11, fontWeight: 600, letterSpacing: "0.08em",
                        textTransform: "uppercase", color: "rgba(255,255,255,0.38)", marginBottom: 6,
                      }}>Ready to book</p>
                      <p style={{
                        fontSize: 32, fontWeight: 800,
                        letterSpacing: "-0.04em", color: "#fff", lineHeight: 1,
                      }}>
                        ${plan.totalCost.toLocaleString()}
                      </p>
                      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.38)", marginTop: 5 }}>
                        Flight + {plan.hotel.nights} nights + experiences
                      </p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <button
                        className="book-primary"
                        style={{
                          padding: "13px 28px", borderRadius: 12,
                          background: "#fff", border: "none",
                          color: "#111", fontSize: 14, fontWeight: 650,
                          cursor: "pointer", fontFamily: "inherit",
                          transition: "opacity 0.15s", whiteSpace: "nowrap",
                        }}
                      >
                        Book entire trip →
                      </button>
                      <button
                        className="book-ghost"
                        style={{
                          padding: "11px 28px", borderRadius: 12,
                          background: "rgba(255,255,255,0.07)",
                          border: "1px solid rgba(255,255,255,0.12)",
                          color: "rgba(255,255,255,0.55)", fontSize: 13, fontWeight: 500,
                          cursor: "pointer", fontFamily: "inherit",
                          transition: "background 0.15s", whiteSpace: "nowrap",
                        }}
                      >
                        Save itinerary
                      </button>
                    </div>
                  </motion.div>

                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>
      </div>
    </>
  );
}

/* ── FLIGHT PANEL ────────────────────────────────────────────────────────── */
function FlightPanel({ flight, intent }: { flight: FlightOption; intent: TripIntent | null }) {
  const link = buildFlightLink(intent);
  return (
    <div style={{ padding: "24px 24px 20px" }}>
      <p style={{
        fontSize: 11, fontWeight: 600, letterSpacing: "0.08em",
        textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 22,
      }}>✈ Selected flight</p>

      {/* Route */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: 22 }}>
        <div>
          <p style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-0.04em", color: "#fff", lineHeight: 1 }}>
            {flight.origin}
          </p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 5 }}>
            {flight.departureTime}
          </p>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "0 18px", gap: 5 }}>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.32)", letterSpacing: "0.03em" }}>
            {flight.duration} · {flight.stops === 0 ? "Nonstop" : `${flight.stops} stop`}
          </p>
          <div style={{ width: "100%", display: "flex", alignItems: "center", gap: 0 }}>
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.14)" }} />
            <span style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", margin: "0 8px", transform: "rotate(0deg)" }}>✈</span>
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.14)" }} />
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <p style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-0.04em", color: "#fff", lineHeight: 1 }}>
            {flight.destination}
          </p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 5 }}>
            {flight.arrivalTime}
          </p>
        </div>
      </div>

      {/* Bottom row */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        paddingTop: 18, borderTop: "1px solid rgba(255,255,255,0.08)",
        flexWrap: "wrap", gap: 14,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: "rgba(255,255,255,0.1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.75)",
          }}>
            {flight.airlineLogo}
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 650, color: "#fff" }}>{flight.airline}</p>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.38)" }}>{flight.cabin}</p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.035em", color: "#fff" }}>
              ${flight.price.toLocaleString()}
            </p>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>per person</p>
          </div>
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-link"
            style={{
              padding: "11px 20px", borderRadius: 11,
              background: "#fff", color: "#111",
              fontSize: 13, fontWeight: 650,
              textDecoration: "none", whiteSpace: "nowrap",
              transition: "opacity 0.15s",
            }}
          >
            View flights →
          </a>
        </div>
      </div>

      <p style={{ fontSize: 12, color: "rgba(255,255,255,0.32)", lineHeight: 1.65, marginTop: 14 }}>
        ✦ {flight.aiReason}
      </p>
    </div>
  );
}

/* ── HOTEL PANEL ─────────────────────────────────────────────────────────── */
function HotelPanel({ hotel }: { hotel: HotelOption }) {
  return (
    <div>
      {/* Photo */}
      <div style={{ position: "relative", height: 220, flexShrink: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={hotel.image}
          alt={hotel.name}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to bottom, transparent 35%, rgba(0,0,0,0.55) 100%)",
        }} />
        {/* Stars */}
        <div style={{
          position: "absolute", top: 14, right: 14,
          padding: "4px 10px", borderRadius: 99,
          background: "rgba(0,0,0,0.52)", backdropFilter: "blur(10px)",
          fontSize: 12, fontWeight: 600, color: "#c9a84c",
        }}>
          {"★".repeat(hotel.stars)}
        </div>
        {/* Name overlaid */}
        <div style={{ position: "absolute", bottom: 16, left: 20, right: 20 }}>
          <p style={{ fontSize: 20, fontWeight: 700, color: "#fff", letterSpacing: "-0.02em", lineHeight: 1.2 }}>
            {hotel.name}
          </p>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.68)", marginTop: 3 }}>
            {hotel.neighborhood} · {hotel.location}
          </p>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "20px 24px 22px" }}>
        <p style={{
          fontSize: 11, fontWeight: 600, letterSpacing: "0.08em",
          textTransform: "uppercase", color: "rgba(0,0,0,0.3)", marginBottom: 14,
        }}>◈ Where you&apos;ll stay</p>

        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ color: "#c9a84c", fontSize: 14 }}>★</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#111" }}>{hotel.rating}</span>
            <span style={{ fontSize: 12, color: "rgba(0,0,0,0.38)" }}>
              ({hotel.reviewCount.toLocaleString()} reviews)
            </span>
          </div>
          <span style={{ width: 3, height: 3, borderRadius: "50%", background: "rgba(0,0,0,0.15)" }} />
          <span style={{ fontSize: 13, color: "rgba(0,0,0,0.45)" }}>{hotel.nights} nights</span>
        </div>

        {/* Amenities */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 18 }}>
          {hotel.amenities.map((a) => (
            <span key={a} className="chip-hover" style={{
              padding: "4px 12px", borderRadius: 99,
              border: "1px solid rgba(0,0,0,0.09)",
              background: "rgba(0,0,0,0.025)",
              fontSize: 12, color: "rgba(0,0,0,0.55)",
              transition: "border-color 0.15s, color 0.15s",
            }}>{a}</span>
          ))}
        </div>

        {/* Price + CTA */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.03em", color: "#111" }}>
              ${hotel.totalPrice.toLocaleString()}
            </span>
            <span style={{ fontSize: 13, color: "rgba(0,0,0,0.38)", marginLeft: 7 }}>
              total · ${hotel.pricePerNight}/night
            </span>
          </div>
          <a
            href={hotel.deeplink}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-link"
            style={{
              padding: "11px 20px", borderRadius: 11,
              background: "#111", color: "#fff",
              fontSize: 13, fontWeight: 650,
              textDecoration: "none",
              transition: "opacity 0.15s",
            }}
          >
            View hotel →
          </a>
        </div>

        <p style={{
          fontSize: 12, color: "rgba(0,0,0,0.35)", lineHeight: 1.65,
          marginTop: 16, paddingTop: 14, borderTop: "1px solid rgba(0,0,0,0.06)",
        }}>
          ✦ {hotel.aiReason}
        </p>
      </div>
    </div>
  );
}

/* ── TRANSPORT PANEL ─────────────────────────────────────────────────────── */
function TransportPanel({ car, driver }: { car?: CarOption; driver?: DriverOption }) {
  return (
    <div style={{ padding: "22px 24px" }}>
      <p style={{
        fontSize: 11, fontWeight: 600, letterSpacing: "0.08em",
        textTransform: "uppercase", color: "rgba(0,0,0,0.3)", marginBottom: 18,
      }}>◎ Getting around</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {/* Car */}
        {car && (
          <div
            className="inner-card"
            style={{
              borderRadius: 14, border: "1px solid rgba(0,0,0,0.08)",
              padding: "16px 16px 18px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}
          >
            <div style={{ fontSize: 24, marginBottom: 10 }}>🚗</div>
            <p style={{ fontSize: 13, fontWeight: 700, color: "#111", marginBottom: 2 }}>{car.carModel}</p>
            <p style={{ fontSize: 12, color: "rgba(0,0,0,0.42)", marginBottom: 12 }}>
              {car.carType} · {car.days} day{car.days > 1 ? "s" : ""}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
              {car.features.map((f) => (
                <span key={f} style={{
                  fontSize: 11, padding: "3px 9px", borderRadius: 99,
                  background: "rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.08)",
                  color: "rgba(0,0,0,0.5)",
                }}>{f}</span>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.03em", color: "#111" }}>
                ${car.totalPrice}
              </span>
              <a
                href={car.deeplink}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-link"
                style={{
                  fontSize: 12, fontWeight: 650, color: "#111",
                  textDecoration: "none", padding: "7px 14px",
                  borderRadius: 8, background: "rgba(0,0,0,0.05)",
                  border: "1px solid rgba(0,0,0,0.10)",
                  transition: "opacity 0.15s",
                }}
              >
                Reserve →
              </a>
            </div>
          </div>
        )}

        {/* Driver */}
        {driver && (
          <div
            className="inner-card"
            style={{
              borderRadius: 14, border: "1px solid rgba(0,0,0,0.08)",
              padding: "16px 16px 18px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}
          >
            <div style={{ fontSize: 24, marginBottom: 10 }}>🚐</div>
            <p style={{ fontSize: 13, fontWeight: 700, color: "#111", marginBottom: 2 }}>{driver.provider}</p>
            <p style={{ fontSize: 12, color: "rgba(0,0,0,0.42)", marginBottom: 10 }}>{driver.vehicleType}</p>
            <div style={{ display: "flex", gap: 5, marginBottom: 10, flexWrap: "wrap" }}>
              {driver.languages.map((l) => (
                <span key={l} style={{
                  fontSize: 11, padding: "3px 9px", borderRadius: 99,
                  background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.22)",
                  color: "#c9a84c", fontWeight: 650,
                }}>{l}</span>
              ))}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
              {driver.features.map((f) => (
                <span key={f} style={{
                  fontSize: 11, padding: "3px 9px", borderRadius: 99,
                  background: "rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.08)",
                  color: "rgba(0,0,0,0.5)",
                }}>{f}</span>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.03em", color: "#111" }}>
                  ${driver.pricePerDay}
                </span>
                <span style={{ fontSize: 11, color: "rgba(0,0,0,0.35)", marginLeft: 3 }}>/day</span>
              </div>
              <a
                href={driver.deeplink}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-link"
                style={{
                  fontSize: 12, fontWeight: 650, color: "#fff",
                  textDecoration: "none", padding: "7px 14px",
                  borderRadius: 8, background: "#111",
                  transition: "opacity 0.15s",
                }}
              >
                Request →
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Gold tip */}
      <div style={{
        marginTop: 14, padding: "11px 14px", borderRadius: 10,
        background: "rgba(201,168,76,0.05)", border: "1px solid rgba(201,168,76,0.16)",
      }}>
        <p style={{ fontSize: 12, color: "rgba(0,0,0,0.48)", lineHeight: 1.65 }}>
          💡 Tokyo public transport (IC Card) covers 90% of the city for ~$3/day — your agent can load funds remotely
        </p>
      </div>
    </div>
  );
}

/* ── ACTIVITIES PANEL ────────────────────────────────────────────────────── */
function ActivitiesPanel({ activities }: { activities: Activity[] }) {
  return (
    <div style={{ padding: "22px 24px" }}>
      <p style={{
        fontSize: 11, fontWeight: 600, letterSpacing: "0.08em",
        textTransform: "uppercase", color: "rgba(0,0,0,0.3)", marginBottom: 18,
      }}>✦ Curated experiences</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {activities.map((act) => (
          <div
            key={act.id}
            className="inner-card"
            style={{
              borderRadius: 14, border: "1px solid rgba(0,0,0,0.07)",
              overflow: "hidden",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}
          >
            {/* Photo */}
            <div style={{ position: "relative", height: 120 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={act.image}
                alt={act.name}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
              <div style={{
                position: "absolute", top: 8, right: 8,
                padding: "3px 9px", borderRadius: 99,
                background: act.price === 0 ? "#16a34a" : "rgba(0,0,0,0.6)",
                backdropFilter: "blur(8px)",
                fontSize: 11, fontWeight: 700, color: "#fff",
              }}>
                {act.price === 0 ? "Free" : `$${act.price}`}
              </div>
            </div>
            {/* Info */}
            <div style={{ padding: "12px 12px 14px" }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: "#111", marginBottom: 4, lineHeight: 1.3 }}>
                {act.name}
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 10 }}>
                <span style={{ fontSize: 11, color: "#c9a84c" }}>★</span>
                <span style={{ fontSize: 11, fontWeight: 650, color: "#111" }}>{act.rating}</span>
                <span style={{ fontSize: 10, color: "rgba(0,0,0,0.32)" }}>· {act.duration}</span>
              </div>
              <a
                href={act.deeplink}
                target="_blank"
                rel="noopener noreferrer"
                className="activity-book"
                style={{
                  display: "block", width: "100%",
                  padding: "8px 0", textAlign: "center",
                  borderRadius: 8, background: "#111", color: "#fff",
                  fontSize: 12, fontWeight: 650, textDecoration: "none",
                  transition: "opacity 0.15s",
                }}
              >
                {act.price === 0 ? "Add to trip" : `Book $${act.price}`}
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── ITINERARY PANEL ─────────────────────────────────────────────────────── */
function ItineraryPanel({ plan }: { plan: TripPlan }) {
  return (
    <div style={{ padding: "22px 24px" }}>
      <p style={{
        fontSize: 11, fontWeight: 600, letterSpacing: "0.08em",
        textTransform: "uppercase", color: "rgba(0,0,0,0.3)", marginBottom: 18,
      }}>📅 Day by day</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {plan.itinerary.map((day, i) => (
          <div
            key={day.day}
            style={{
              display: "flex", gap: 14, position: "relative",
              paddingBottom: i < plan.itinerary.length - 1 ? 18 : 0,
            }}
          >
            {i < plan.itinerary.length - 1 && (
              <div style={{
                position: "absolute", left: 17, top: 34, bottom: 0,
                width: 1, background: "rgba(0,0,0,0.08)",
              }} />
            )}
            <div style={{
              width: 34, height: 34, borderRadius: "50%", flexShrink: 0, zIndex: 1,
              background: i === 0 || i === plan.itinerary.length - 1 ? "#111" : "rgba(0,0,0,0.04)",
              border: "1px solid rgba(0,0,0,0.08)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14,
            }}>
              {day.icon}
            </div>
            <div style={{ paddingTop: 5 }}>
              <p style={{ fontSize: 11, color: "rgba(0,0,0,0.32)", marginBottom: 2 }}>{day.date}</p>
              <p style={{ fontSize: 14, fontWeight: 700, color: "#111", letterSpacing: "-0.01em", marginBottom: 2 }}>
                {day.label}
              </p>
              <p style={{ fontSize: 12, color: "rgba(0,0,0,0.42)", lineHeight: 1.55 }}>{day.summary}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
