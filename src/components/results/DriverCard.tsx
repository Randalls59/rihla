"use client";

import { useState } from "react";
import type { DriverOption } from "@/lib/types";

interface DriverCardProps {
  driver: DriverOption;
}

export default function DriverCard({ driver }: DriverCardProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: "var(--r-lg)",
        background: "var(--surface)",
        border: `1px solid ${hovered ? "var(--border-md)" : "var(--border)"}`,
        overflow: "hidden",
        transition: "border-color 0.2s, box-shadow 0.2s",
        boxShadow: hovered
          ? "0 16px 48px rgba(0,0,0,0.5)"
          : "0 8px 32px rgba(0,0,0,0.35)",
      }}
    >
      {/* Accent bar */}
      <div style={{ height: 2, background: "linear-gradient(90deg, #7c6eff, #d4a847)" }} />

      <div style={{ padding: "22px 22px 20px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* Icon */}
            <div style={{
              width: 48, height: 48, borderRadius: 14,
              background: "rgba(124,110,255,0.1)",
              border: "1px solid rgba(124,110,255,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22, flexShrink: 0,
            }}>
              🚐
            </div>
            <div>
              <p style={{ fontSize: 11, color: "var(--text-4)", fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 3 }}>
                Private driver
              </p>
              <h3 style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--text)", lineHeight: 1.2 }}>
                {driver.provider}
              </h3>
              <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>
                {driver.vehicleType}
              </p>
            </div>
          </div>

          {/* Pricing */}
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4, justifyContent: "flex-end" }}>
              <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.04em", color: "var(--text)" }}>
                ${driver.pricePerDay}
              </span>
              <span style={{ fontSize: 12, color: "var(--text-3)" }}>/day</span>
            </div>
            <p style={{ fontSize: 11, color: "var(--text-4)", marginTop: 2 }}>
              or ${driver.pricePerHour}/hr
            </p>
          </div>
        </div>

        {/* Languages */}
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 11, color: "var(--text-4)", fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
            Languages
          </p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {driver.languages.map((lang) => (
              <span
                key={lang}
                style={{
                  padding: "4px 12px", borderRadius: 99,
                  background: "rgba(124,110,255,0.1)",
                  border: "1px solid rgba(124,110,255,0.18)",
                  fontSize: 12, fontWeight: 500, color: "var(--accent-2)",
                }}
              >
                {lang}
              </span>
            ))}
          </div>
        </div>

        {/* Features */}
        <div style={{ marginBottom: 18 }}>
          <p style={{ fontSize: 11, color: "var(--text-4)", fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
            Includes
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 12px" }}>
            {driver.features.map((feat) => (
              <div key={feat} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <span style={{
                  width: 16, height: 16, borderRadius: 5,
                  background: "rgba(62,207,142,0.12)",
                  border: "1px solid rgba(62,207,142,0.25)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 9, color: "var(--green)", flexShrink: 0,
                }}>✓</span>
                <span style={{ fontSize: 12, color: "var(--text-2)" }}>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI reason */}
        <div style={{
          padding: "12px 14px", borderRadius: "var(--r-sm)",
          background: "rgba(124,110,255,0.06)",
          border: "1px solid rgba(124,110,255,0.1)",
          marginBottom: 18,
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
            <span style={{ fontSize: 13, marginTop: 1, color: "var(--accent-2)" }}>✦</span>
            <p style={{ fontSize: 12, color: "var(--text-2)", lineHeight: 1.7 }}>
              {driver.aiReason}
            </p>
          </div>
        </div>

        {/* CTAs */}
        <div style={{ display: "flex", gap: 10 }}>
          <a
            href={driver.deeplink}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              flex: 1, display: "block",
              padding: "11px 0", textAlign: "center",
              borderRadius: "var(--r-sm)",
              background: "linear-gradient(135deg, #7c6eff 0%, #a78bfa 100%)",
              color: "#fff", fontSize: 14, fontWeight: 650,
              textDecoration: "none", cursor: "pointer",
              fontFamily: "inherit",
              boxShadow: "0 4px 16px rgba(124,110,255,0.4)",
              transition: "opacity 0.15s, transform 0.15s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.opacity = "0.85";
              (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.opacity = "1";
              (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)";
            }}
          >
            Request driver →
          </a>
          <button
            style={{
              padding: "11px 18px",
              borderRadius: "var(--r-sm)",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid var(--border-md)",
              color: "var(--text-2)", fontSize: 13, fontWeight: 500,
              cursor: "pointer", fontFamily: "inherit",
              transition: "background 0.15s, color 0.15s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.07)";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--text)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.04)";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--text-2)";
            }}
          >
            See all drivers
          </button>
        </div>
      </div>
    </div>
  );
}
