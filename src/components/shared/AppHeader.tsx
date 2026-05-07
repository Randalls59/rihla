"use client";

interface AppHeaderProps {
  onLogoClick?: () => void;
}

export default function AppHeader({ onLogoClick }: AppHeaderProps) {
  return (
    <header
      style={{
        position: "fixed",
        top: 0, left: 0, right: 0,
        zIndex: 100,
        height: 58,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 28px",
        background: "rgba(8,8,16,0.75)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.045)",
      }}
    >
      {/* Logo */}
      <button
        onClick={onLogoClick}
        style={{
          background: "none", border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", gap: 10, padding: 0,
        }}
      >
        {/* Logotype mark */}
        <div
          style={{
            width: 30, height: 30, borderRadius: 9,
            background: "linear-gradient(135deg, #7c6eff 0%, #b09bff 50%, #d4a847 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 15, lineHeight: 1,
            boxShadow: "0 0 14px rgba(124,110,255,0.35)",
          }}
        >
          ✈
        </div>
        <span
          style={{
            fontSize: 18, fontWeight: 750, letterSpacing: "-0.03em",
            color: "#eeeef8",
            fontFeatureSettings: '"ss01"',
          }}
        >
          Voyai
        </span>
      </button>

      {/* Right side */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span
          style={{
            fontSize: 11, fontWeight: 600,
            color: "rgba(238,238,248,0.3)",
            letterSpacing: "0.07em",
            textTransform: "uppercase",
          }}
        >
          Beta
        </span>
        {/* Live indicator */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div
            style={{
              width: 6, height: 6, borderRadius: "50%",
              background: "#3ecf8e",
              boxShadow: "0 0 7px rgba(62,207,142,0.8)",
              animation: "pulse-dot 2.5s ease infinite",
            }}
          />
          <span style={{ fontSize: 11, color: "rgba(238,238,248,0.3)", fontWeight: 500 }}>
            Live
          </span>
        </div>
      </div>
    </header>
  );
}
