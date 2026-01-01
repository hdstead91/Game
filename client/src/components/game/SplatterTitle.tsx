const TITLE_COLORS = ["#FF6B9D", "#00D4FF", "#7CFF6B", "#FFE066", "#FF6B6B", "#B66BFF"];

export function SplatterTitle() {
  const title = "SPLAT VISION";
  const subtitle = "Dichoptic Target Practice";

  return (
    <div style={{ textAlign: "center", position: "relative", zIndex: 10 }}>
      <h1 style={{
        fontSize: "42px",
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        margin: 0,
        letterSpacing: "-1px",
        textShadow: "3px 3px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000",
        display: "flex",
        justifyContent: "center",
        gap: "2px",
      }}>
        {title.split("").map((char, i) => (
          <span
            key={i}
            style={{
              color: char === " " ? "transparent" : TITLE_COLORS[i % TITLE_COLORS.length],
              display: "inline-block",
              transform: `rotate(${(Math.random() - 0.5) * 6}deg)`,
            }}
          >
            {char}
          </span>
        ))}
      </h1>
      <p style={{
        fontSize: "16px",
        fontWeight: "600",
        fontFamily: "Inter, sans-serif",
        color: "white",
        textShadow: "1px 1px 0 #000",
        marginTop: "4px",
      }}>
        {subtitle}
      </p>
    </div>
  );
}
