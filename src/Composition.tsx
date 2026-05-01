import {
  AbsoluteFill,
  interpolate,
  Easing,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
} from "remotion";

// ─── Design tokens (mirrors PayrollGen theme) ────────────────────────────────
const COLORS = {
  bgTop: "#071528",
  bgMid: "#0F2A50",
  bgBot: "#1A3570",
  primary: "#4F46E5",
  primaryLight: "#6366F1",
  accent: "#60A5FA",
  highlight: "#A5B4FC",
  white: "#FFFFFF",
  muted: "#94A3B8",
  cardBg: "rgba(255, 255, 255, 0.07)",
  cardBorder: "rgba(255, 255, 255, 0.14)",
  glowBlue: "rgba(96, 165, 250, 0.18)",
};

const FONT = `"Inter", "DM Sans", "Plus Jakarta Sans", system-ui, sans-serif`;

// ─── Helper: smooth enter interpolation ──────────────────────────────────────
function enter(
  frame: number,
  start: number,
  duration: number,
  from = 0,
  to = 1
) {
  return interpolate(frame, [start, start + duration], [from, to], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

function exitFade(
  frame: number,
  start: number,
  duration: number
) {
  return interpolate(frame, [start, start + duration], [1, 0], {
    easing: Easing.bezier(0.4, 0, 1, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

// ─── Shared background ───────────────────────────────────────────────────────
const Background: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => {
  const frame = useCurrentFrame();

  // Slowly shifting radial pulse
  const pulse = interpolate(frame % 180, [0, 90, 180], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${COLORS.bgTop} 0%, ${COLORS.bgMid} 55%, ${COLORS.bgBot} 100%)`,
        opacity,
      }}
    >
      {/* Radial glow top-left */}
      <div
        style={{
          position: "absolute",
          top: -200,
          left: -200,
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(79, 70, 229, ${0.12 + pulse * 0.06}) 0%, transparent 70%)`,
        }}
      />
      {/* Radial glow bottom-right */}
      <div
        style={{
          position: "absolute",
          bottom: -150,
          right: -100,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(96, 165, 250, ${0.10 + pulse * 0.05}) 0%, transparent 70%)`,
        }}
      />
      {/* Subtle grid lines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
        }}
      />
    </AbsoluteFill>
  );
};

// ─── Floating particle dots ───────────────────────────────────────────────────
const Particles: React.FC = () => {
  const frame = useCurrentFrame();
  const dots = [
    { x: 120, y: 200, r: 3, speed: 0.3, delay: 0 },
    { x: 300, y: 550, r: 2, speed: 0.2, delay: 20 },
    { x: 900, y: 150, r: 4, speed: 0.25, delay: 10 },
    { x: 1100, y: 500, r: 2.5, speed: 0.35, delay: 35 },
    { x: 650, y: 650, r: 3, speed: 0.2, delay: 50 },
    { x: 200, y: 400, r: 2, speed: 0.3, delay: 15 },
    { x: 1050, y: 300, r: 3, speed: 0.22, delay: 5 },
    { x: 500, y: 100, r: 2, speed: 0.28, delay: 40 },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {dots.map((d, i) => {
        const floatY = Math.sin(((frame + d.delay) / 60) * d.speed * Math.PI * 2) * 20;
        const opacity = 0.3 + Math.sin(((frame + d.delay) / 45) * d.speed * Math.PI) * 0.2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: d.x,
              top: d.y + floatY,
              width: d.r * 2,
              height: d.r * 2,
              borderRadius: "50%",
              background: COLORS.accent,
              opacity,
              boxShadow: `0 0 ${d.r * 3}px ${COLORS.accent}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ─── Scene 1: Logo Reveal (0 – 7 s = 0 – 210 f) ─────────────────────────────
const SceneLogo: React.FC = () => {
  const frame = useCurrentFrame();

  // Logo box: scale + opacity 0→1 over 0–45f
  const logoScale = enter(frame, 0, 45, 0.3, 1);
  const logoOpacity = enter(frame, 0, 30, 0, 1);

  // Glow ring behind logo
  const glowScale = enter(frame, 0, 60, 0.5, 1.6);
  const glowOpacity = enter(frame, 0, 60, 0, 0.35);

  // Brand name slides up 30→75f
  const brandY = enter(frame, 30, 45, 40, 0);
  const brandOpacity = enter(frame, 30, 45, 0, 1);

  // Tagline typewriter 75→175f
  const taglineFull = "Complete Payroll Management";
  const taglineChars = Math.floor(
    interpolate(frame, [75, 175], [0, taglineFull.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const taglineText = taglineFull.slice(0, taglineChars);

  // Underline extends 155→200f
  const underlineWidth = enter(frame, 155, 45, 0, 280);
  const underlineOpacity = enter(frame, 155, 20, 0, 1);

  // Fade out entire scene near end 185→210f
  const sceneOpacity = exitFade(frame, 185, 25);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: sceneOpacity,
      }}
    >
      {/* Glow behind logo */}
      <div
        style={{
          position: "absolute",
          width: 200,
          height: 200,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(99,102,241,0.5) 0%, transparent 70%)`,
          transform: `scale(${glowScale})`,
          opacity: glowOpacity,
        }}
      />

      {/* Logo box — mirrors .login-logo style */}
      <div
        style={{
          width: 96,
          height: 96,
          borderRadius: 24,
          background: `linear-gradient(135deg, ${COLORS.primaryLight} 0%, ${COLORS.primary} 100%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 20px 40px rgba(79, 70, 229, 0.45), inset 0 1px 0 rgba(255,255,255,0.2)`,
          transform: `scale(${logoScale})`,
          opacity: logoOpacity,
        }}
      >
        <span
          style={{
            fontFamily: FONT,
            fontSize: 40,
            fontWeight: 800,
            color: "#FFFFFF",
            letterSpacing: -1,
          }}
        >
          PG
        </span>
      </div>

      {/* Brand name */}
      <div
        style={{
          marginTop: 28,
          fontFamily: FONT,
          fontSize: 56,
          fontWeight: 800,
          color: COLORS.white,
          letterSpacing: -2,
          transform: `translateY(${brandY}px)`,
          opacity: brandOpacity,
        }}
      >
        Payroll
        <span style={{ color: COLORS.accent }}>Gen</span>
      </div>

      {/* Tagline */}
      <div
        style={{
          marginTop: 16,
          fontFamily: FONT,
          fontSize: 22,
          fontWeight: 400,
          color: COLORS.muted,
          letterSpacing: 1,
          minHeight: 32,
        }}
      >
        {taglineText}
        {taglineChars < taglineFull.length && (
          <span
            style={{
              display: "inline-block",
              width: 2,
              height: 22,
              background: COLORS.accent,
              marginLeft: 2,
              verticalAlign: "middle",
              opacity: Math.round(frame / 8) % 2 === 0 ? 1 : 0,
            }}
          />
        )}
      </div>

      {/* Animated underline */}
      <div
        style={{
          marginTop: 12,
          height: 3,
          width: underlineWidth,
          borderRadius: 2,
          background: `linear-gradient(90deg, ${COLORS.primaryLight}, ${COLORS.accent})`,
          opacity: underlineOpacity,
        }}
      />
    </AbsoluteFill>
  );
};

// ─── Scene 2: Feature Showcase (7 – 18 s = 210 – 540 f) ──────────────────────
const FEATURES = [
  { icon: "₹", label: "Process Payroll",       desc: "Automated salary calculations" },
  { icon: "👥", label: "Employee Management",   desc: "Full employee lifecycle" },
  { icon: "📅", label: "Attendance Tracking",   desc: "Biometric & barcode support" },
  { icon: "🌴", label: "Leave Management",       desc: "Apply, approve & track leaves" },
  { icon: "📋", label: "Statutory Forms",        desc: "Muster rolls, ECR & more" },
  { icon: "📊", label: "Payroll Insights",       desc: "Reports & analytics dashboard" },
];

const FeatureCard: React.FC<{
  icon: string;
  label: string;
  desc: string;
  delay: number;
}> = ({ icon, label, desc, delay }) => {
  const frame = useCurrentFrame();

  const cardY = enter(frame, delay, 40, 50, 0);
  const cardOpacity = enter(frame, delay, 35, 0, 1);

  return (
    <div
      style={{
        opacity: cardOpacity,
        transform: `translateY(${cardY}px)`,
        background: COLORS.cardBg,
        border: `1px solid ${COLORS.cardBorder}`,
        borderRadius: 16,
        padding: "20px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        backdropFilter: "blur(8px)",
        boxShadow: `0 4px 20px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.08)`,
      }}
    >
      <div style={{ fontSize: 28 }}>{icon}</div>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 17,
          fontWeight: 700,
          color: COLORS.white,
          lineHeight: 1.2,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 13,
          fontWeight: 400,
          color: COLORS.muted,
          lineHeight: 1.4,
        }}
      >
        {desc}
      </div>
    </div>
  );
};

const SceneFeatures: React.FC = () => {
  const frame = useCurrentFrame();

  const headingOpacity = enter(frame, 0, 30, 0, 1);
  const headingY = enter(frame, 0, 30, 20, 0);

  // Fade out 280→330f (local)
  const sceneOpacity = exitFade(frame, 280, 50);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 80px",
        opacity: sceneOpacity,
      }}
    >
      {/* Section heading */}
      <div
        style={{
          fontFamily: FONT,
          fontSize: 15,
          fontWeight: 600,
          color: COLORS.accent,
          letterSpacing: 3,
          textTransform: "uppercase",
          marginBottom: 12,
          opacity: headingOpacity,
          transform: `translateY(${headingY}px)`,
        }}
      >
        Everything You Need
      </div>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 38,
          fontWeight: 800,
          color: COLORS.white,
          letterSpacing: -1,
          marginBottom: 40,
          opacity: headingOpacity,
          transform: `translateY(${headingY}px)`,
        }}
      >
        Powerful Features
      </div>

      {/* Feature grid — 3 columns × 2 rows */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 20,
          width: "100%",
          maxWidth: 1100,
        }}
      >
        {FEATURES.map((f, i) => (
          <FeatureCard
            key={f.label}
            icon={f.icon}
            label={f.label}
            desc={f.desc}
            delay={20 + i * 30}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 3: Impact (18 – 26 s = 540 – 780 f) ───────────────────────────────
const PILLARS = [
  { icon: "⚡", title: "Automate",  body: "End-to-end payroll processing in minutes" },
  { icon: "🛡️", title: "Comply",    body: "Stay current with all statutory requirements" },
  { icon: "🚀", title: "Grow",      body: "Insights and tools to scale your workforce" },
];

const SceneImpact: React.FC = () => {
  const frame = useCurrentFrame();

  // "One Platform" big reveal — split left/right
  const leftX = enter(frame, 0, 50, -80, 0);
  const rightX = enter(frame, 0, 50, 80, 0);
  const titleOpacity = enter(frame, 0, 40, 0, 1);

  // Subtitle
  const subOpacity = enter(frame, 50, 30, 0, 1);
  const subY = enter(frame, 50, 30, 20, 0);

  // Divider line
  const dividerWidth = enter(frame, 70, 40, 0, 320);

  // Pillar cards
  const pillarOpacity = (i: number) => enter(frame, 100 + i * 30, 40, 0, 1);
  const pillarY = (i: number) => enter(frame, 100 + i * 30, 40, 40, 0);

  // Fade out near end 200→240f
  const sceneOpacity = exitFade(frame, 200, 40);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 80px",
        opacity: sceneOpacity,
      }}
    >
      {/* Large headline — split reveal */}
      <div
        style={{
          display: "flex",
          gap: 16,
          alignItems: "baseline",
          opacity: titleOpacity,
          marginBottom: 8,
        }}
      >
        <span
          style={{
            fontFamily: FONT,
            fontSize: 72,
            fontWeight: 900,
            color: COLORS.white,
            letterSpacing: -3,
            transform: `translateX(${leftX}px)`,
            display: "inline-block",
          }}
        >
          One
        </span>
        <span
          style={{
            fontFamily: FONT,
            fontSize: 72,
            fontWeight: 900,
            letterSpacing: -3,
            background: `linear-gradient(90deg, ${COLORS.primaryLight}, ${COLORS.accent})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            transform: `translateX(${rightX}px)`,
            display: "inline-block",
          }}
        >
          Platform.
        </span>
      </div>

      {/* Subtitle */}
      <div
        style={{
          fontFamily: FONT,
          fontSize: 26,
          fontWeight: 400,
          color: COLORS.muted,
          letterSpacing: 0.5,
          opacity: subOpacity,
          transform: `translateY(${subY}px)`,
          marginBottom: 16,
        }}
      >
        Complete HR &amp; Payroll Solution
      </div>

      {/* Divider */}
      <div
        style={{
          height: 2,
          width: dividerWidth,
          borderRadius: 1,
          background: `linear-gradient(90deg, transparent, ${COLORS.accent}, transparent)`,
          marginBottom: 44,
        }}
      />

      {/* Three pillars */}
      <div
        style={{
          display: "flex",
          gap: 32,
          width: "100%",
          maxWidth: 960,
          justifyContent: "center",
        }}
      >
        {PILLARS.map((p, i) => (
          <div
            key={p.title}
            style={{
              flex: 1,
              background: COLORS.cardBg,
              border: `1px solid ${COLORS.cardBorder}`,
              borderRadius: 20,
              padding: "32px 24px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 12,
              opacity: pillarOpacity(i),
              transform: `translateY(${pillarY(i)}px)`,
              boxShadow: `0 8px 32px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.08)`,
            }}
          >
            <div style={{ fontSize: 40 }}>{p.icon}</div>
            <div
              style={{
                fontFamily: FONT,
                fontSize: 24,
                fontWeight: 700,
                color: COLORS.white,
              }}
            >
              {p.title}
            </div>
            <div
              style={{
                fontFamily: FONT,
                fontSize: 14,
                fontWeight: 400,
                color: COLORS.muted,
                lineHeight: 1.5,
              }}
            >
              {p.body}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 4: Outro (26 – 30 s = 780 – 900 f) ────────────────────────────────
const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();

  const logoScale = enter(frame, 10, 40, 0.5, 1);
  const logoOpacity = enter(frame, 10, 30, 0, 1);

  const brandOpacity = enter(frame, 40, 30, 0, 1);
  const brandY = enter(frame, 40, 30, 20, 0);

  // Tagline words pop in one-by-one
  const words = ["Simplify.", "Automate.", "Grow."];
  const wordOpacity = (i: number) => enter(frame, 65 + i * 20, 25, 0, 1);
  const wordY = (i: number) => enter(frame, 65 + i * 20, 25, 18, 0);

  // Final fade out 100→120f
  const sceneOpacity = exitFade(frame, 100, 20);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: sceneOpacity,
      }}
    >
      {/* Glow */}
      <div
        style={{
          position: "absolute",
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)`,
          transform: `scale(${logoScale})`,
          opacity: logoOpacity * 0.7,
        }}
      />

      {/* Logo */}
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: 20,
          background: `linear-gradient(135deg, ${COLORS.primaryLight} 0%, ${COLORS.primary} 100%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 16px 40px rgba(79, 70, 229, 0.5)`,
          transform: `scale(${logoScale})`,
          opacity: logoOpacity,
        }}
      >
        <span
          style={{
            fontFamily: FONT,
            fontSize: 32,
            fontWeight: 800,
            color: "#FFFFFF",
            letterSpacing: -1,
          }}
        >
          PG
        </span>
      </div>

      {/* Brand */}
      <div
        style={{
          marginTop: 24,
          fontFamily: FONT,
          fontSize: 48,
          fontWeight: 800,
          color: COLORS.white,
          letterSpacing: -1.5,
          opacity: brandOpacity,
          transform: `translateY(${brandY}px)`,
        }}
      >
        Payroll<span style={{ color: COLORS.accent }}>Gen</span>
      </div>

      {/* Tagline words */}
      <div
        style={{
          marginTop: 20,
          display: "flex",
          gap: 16,
          alignItems: "baseline",
        }}
      >
        {words.map((w, i) => (
          <span
            key={w}
            style={{
              fontFamily: FONT,
              fontSize: 28,
              fontWeight: 600,
              color: i === 2 ? COLORS.accent : COLORS.muted,
              opacity: wordOpacity(i),
              transform: `translateY(${wordY(i)}px)`,
              display: "inline-block",
              letterSpacing: 0.5,
            }}
          >
            {w}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ─── Root composition ─────────────────────────────────────────────────────────
export const MyComposition: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      {/* Background always visible */}
      <Background />
      <Particles />

      {/* Scene 1: Logo Reveal 0–7s */}
      <Sequence from={0} durationInFrames={7 * fps} premountFor={fps}>
        <SceneLogo />
      </Sequence>

      {/* Scene 2: Feature Showcase 7–18s */}
      <Sequence from={7 * fps} durationInFrames={11 * fps} premountFor={fps}>
        <SceneFeatures />
      </Sequence>

      {/* Scene 3: Impact Statement 18–26s */}
      <Sequence from={18 * fps} durationInFrames={8 * fps} premountFor={fps}>
        <SceneImpact />
      </Sequence>

      {/* Scene 4: Outro 26–30s */}
      <Sequence from={26 * fps} durationInFrames={4 * fps} premountFor={fps}>
        <SceneOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
