"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { HotelOption } from "@/lib/types";

interface HotelCardProps {
  hotel: HotelOption;
  onSwap?: () => void;
}

export default function HotelCard({ hotel, onSwap }: HotelCardProps) {
  return (
    <motion.article
      className="card"
      style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
    >
      {/* ── Photo ─────────────────────────────────────────────────────── */}
      <div style={{
        position: "relative", height: 156,
        background: "var(--surface-2)",
        overflow: "hidden",
      }}>
        {hotel.image ? (
          <Image
            src={hotel.image} alt={hotel.name} fill
            style={{ objectFit: "cover", filter: "brightness(0.88) saturate(1.1)" }}
            unoptimized
          />
        ) : (
          <div style={{
            width: "100%", height: "100%",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 44, opacity: 0.25,
          }}>🏨</div>
        )}
        {/* Image overlay gradient */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, height: 80,
          background: "linear-gradient(to top, rgba(17,17,32,0.9), transparent)",
        }} />
        {/* Rating badge */}
        <div style={{
          position: "absolute", top: 12, right: 12,
          background: "rgba(8,8,16,0.8)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 10,
          padding: "6px 11px",
          display: "flex", alignItems: "baseline", gap: 3,
        }}>
          <span style={{ fontSize: 16, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.03em" }}>
            {hotel.rating}
          </span>
          <span style={{ fontSize: 11, color: "var(--text-3)" }}>/10</span>
        </div>
        {/* Nightly rate overlay */}
        <div style={{
          position: "absolute", bottom: 12, left: 14,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <span className="pill pill-gold" style={{ fontSize: 11 }}>
            ${hotel.pricePerNight}/night
          </span>
        </div>
      </div>

      {/* ── Colour strip ──────────────────────────────────────────────── */}
      <div style={{ height: 2, background: "linear-gradient(90deg, #d4a847, #f0c96a)" }} />

      {/* ── Content ───────────────────────────────────────────────────── */}
      <div style={{ padding: "18px 22px 22px", display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>

        {/* Name + price */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 11, color: "var(--gold)", letterSpacing: "0.04em", marginBottom: 4 }}>
              {"★".repeat(hotel.stars)}
            </p>
            <h3 style={{
              fontSize: 15, fontWeight: 700, color: "var(--text)",
              letterSpacing: "-0.02em", lineHeight: 1.3,
            }}>
              {hotel.name}
            </h3>
            <p style={{ fontSize: 12, color: "var(--text-3)", marginTop: 4 }}>
              📍 {hotel.neighborhood}
            </p>
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <p style={{
              fontSize: 22, fontWeight: 800, letterSpacing: "-0.04em",
              color: "var(--text)", lineHeight: 1,
            }}>
              ${hotel.totalPrice.toLocaleString()}
            </p>
            <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 3 }}>
              {hotel.nights} nights total
            </p>
          </div>
        </div>

        {/* Amenities */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {hotel.amenities.slice(0, 5).map((a) => (
            <span key={a} style={{
              fontSize: 11, padding: "3px 9px",
              borderRadius: 6,
              background: "var(--surface-3)",
              border: "1px solid var(--border)",
              color: "var(--text-2)",
            }}>
              {a}
            </span>
          ))}
        </div>

        {/* AI reason */}
        <p style={{
          fontSize: 12, color: "var(--text-2)", lineHeight: 1.65,
          paddingLeft: 14,
          borderLeft: "2px solid rgba(212,168,71,0.35)",
        }}>
          {hotel.aiReason}
        </p>

        {/* Actions */}
        <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
          <button className="btn-ghost" onClick={onSwap} style={{ flex: 1 }}>
            Swap
          </button>
          <a
            href={hotel.deeplink}
            style={{
              flex: 2, padding: "11px 24px",
              borderRadius: "var(--r-sm)",
              background: "linear-gradient(135deg, #c49535, #e0b84a)",
              color: "#07070f",
              fontSize: 14, fontWeight: 750,
              textAlign: "center", textDecoration: "none",
              display: "flex", alignItems: "center", justifyContent: "center",
              letterSpacing: "-0.01em",
              boxShadow: "0 0 20px rgba(212,168,71,0.25)",
              transition: "opacity 0.15s, transform 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.88"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            Book hotel →
          </a>
        </div>
      </div>
    </motion.article>
  );
}
