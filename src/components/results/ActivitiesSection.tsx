"use client";

import { useState } from "react";
import type { Activity } from "@/lib/types";

interface ActivitiesSectionProps {
  activities: Activity[];
}

export default function ActivitiesSection({ activities }: ActivitiesSectionProps) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
      {activities.map((act) => (
        <ActivityCard key={act.id} activity={act} />
      ))}
    </div>
  );
}

function ActivityCard({ activity }: { activity: Activity }) {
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
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Image */}
      <div style={{ position: "relative", height: 160, overflow: "hidden", flexShrink: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activity.image}
          alt={activity.name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: hovered ? "brightness(0.75) saturate(1.1)" : "brightness(0.6) saturate(0.95)",
            transform: hovered ? "scale(1.04)" : "scale(1)",
            transition: "filter 0.35s ease, transform 0.45s ease",
            display: "block",
          }}
        />
        {/* Category pill */}
        <div style={{
          position: "absolute", top: 12, left: 12,
          padding: "4px 10px", borderRadius: 99,
          background: "rgba(8,8,16,0.72)", backdropFilter: "blur(10px)",
          border: "1px solid rgba(255,255,255,0.1)",
          display: "flex", alignItems: "center", gap: 5,
          fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.85)",
        }}>
          <span style={{ fontSize: 13 }}>{activity.categoryIcon}</span>
          <span>{activity.category}</span>
        </div>
        {/* Price badge */}
        <div style={{
          position: "absolute", top: 12, right: 12,
          padding: "4px 10px", borderRadius: 99,
          background: activity.price === 0
            ? "rgba(62,207,142,0.9)"
            : "rgba(8,8,16,0.72)",
          backdropFilter: "blur(10px)",
          border: activity.price === 0
            ? "1px solid rgba(62,207,142,0.4)"
            : "1px solid rgba(255,255,255,0.1)",
          fontSize: 12, fontWeight: 700,
          color: activity.price === 0 ? "#fff" : "rgba(255,255,255,0.9)",
        }}>
          {activity.price === 0 ? "Free" : `$${activity.price}`}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "16px 16px 18px", display: "flex", flexDirection: "column", flex: 1 }}>
        {/* Name */}
        <h3 style={{
          fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em",
          color: "var(--text)", marginBottom: 4, lineHeight: 1.3,
        }}>
          {activity.name}
        </h3>

        {/* Meta row */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
          {/* Rating */}
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ color: "#d4a847", fontSize: 12 }}>★</span>
            <span style={{ fontSize: 12, fontWeight: 650, color: "var(--text)" }}>{activity.rating.toFixed(1)}</span>
            <span style={{ fontSize: 11, color: "var(--text-4)" }}>
              ({activity.reviewCount >= 1000
                ? `${(activity.reviewCount / 1000).toFixed(1)}k`
                : activity.reviewCount})
            </span>
          </div>
          <span style={{ width: 3, height: 3, borderRadius: "50%", background: "var(--border-md)" }} />
          {/* Duration */}
          <span style={{ fontSize: 11, color: "var(--text-3)", fontWeight: 500 }}>
            ⏱ {activity.duration}
          </span>
          <span style={{ width: 3, height: 3, borderRadius: "50%", background: "var(--border-md)" }} />
          {/* Neighborhood */}
          <span style={{ fontSize: 11, color: "var(--text-3)" }}>📍 {activity.neighborhood}</span>
        </div>

        {/* AI reason */}
        <div style={{
          padding: "10px 12px", borderRadius: "var(--r-sm)",
          background: "rgba(124,110,255,0.06)",
          border: "1px solid rgba(124,110,255,0.1)",
          marginBottom: 14, flex: 1,
        }}>
          <p style={{ fontSize: 12, color: "var(--text-2)", lineHeight: 1.65 }}>
            {activity.aiReason}
          </p>
        </div>

        {/* CTA */}
        <a
          href={activity.deeplink}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "block", width: "100%",
            padding: "10px 0", textAlign: "center",
            borderRadius: "var(--r-sm)",
            background: activity.price === 0
              ? "rgba(62,207,142,0.1)"
              : "linear-gradient(135deg, #7c6eff 0%, #a78bfa 100%)",
            border: activity.price === 0
              ? "1px solid rgba(62,207,142,0.25)"
              : "none",
            color: activity.price === 0 ? "var(--green)" : "#fff",
            fontSize: 13, fontWeight: 650, textDecoration: "none",
            cursor: "pointer", fontFamily: "inherit",
            boxShadow: activity.price === 0
              ? "none"
              : "0 4px 16px rgba(124,110,255,0.4)",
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
          {activity.price === 0 ? "Add to itinerary →" : `Book for $${activity.price} →`}
        </a>
      </div>
    </div>
  );
}
