import {
  AbsoluteFill,
  interpolate,
  Easing,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
  staticFile,
  CalculateMetadataFunction,
} from "remotion";
import { Audio } from "@remotion/media";
import { Input, ALL_FORMATS, UrlSource } from "mediabunny";

// ─── Design tokens ─────────────────────────────────────────────────────────
const C = {
  bgTop:        "#071528",
  bgMid:        "#0F2A50",
  bgBot:        "#1A3570",
  primary:      "#4F46E5",
  primaryLight: "#6366F1",
  accent:       "#60A5FA",
  accentSoft:   "#93C5FD",
  highlight:    "#A5B4FC",
  white:        "#FFFFFF",
  muted:        "#94A3B8",
  danger:       "#F87171",
  dangerBg:     "rgba(248,113,113,0.12)",
  dangerBorder: "rgba(248,113,113,0.3)",
  cardBg:       "rgba(255,255,255,0.07)",
  cardBorder:   "rgba(255,255,255,0.12)",
  cardBgStrong: "rgba(255,255,255,0.11)",
  green:        "#34D399",
  greenBg:      "rgba(52,211,153,0.12)",
  greenBorder:  "rgba(52,211,153,0.3)",
  amber:        "#FBBF24",
  amberBg:      "rgba(251,191,36,0.12)",
};

const FONT = `"Inter","DM Sans","Plus Jakarta Sans",system-ui,sans-serif`;

// ─── Helpers ───────────────────────────────────────────────────────────────
const enter = (f: number, s: number, dur: number, from = 0, to = 1) =>
  interpolate(f, [s, s + dur], [from, to], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

const fadeOut = (f: number, s: number, dur: number) =>
  interpolate(f, [s, s + dur], [1, 0], {
    easing: Easing.bezier(0.4, 0, 1, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// ─── Background ────────────────────────────────────────────────────────────
const Bg: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = interpolate(f % 180, [0, 90, 180], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ background:`linear-gradient(160deg,${C.bgTop} 0%,${C.bgMid} 55%,${C.bgBot} 100%)` }}>
      <div style={{ position:"absolute", top:-200, left:-200, width:700, height:700, borderRadius:"50%",
        background:`radial-gradient(circle,rgba(79,70,229,${0.12+pulse*0.06}) 0%,transparent 70%)` }} />
      <div style={{ position:"absolute", bottom:-150, right:-100, width:600, height:600, borderRadius:"50%",
        background:`radial-gradient(circle,rgba(96,165,250,${0.10+pulse*0.05}) 0%,transparent 70%)` }} />
      <div style={{ position:"absolute", inset:0,
        backgroundImage:`linear-gradient(rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.02) 1px,transparent 1px)`,
        backgroundSize:"80px 80px" }} />
    </AbsoluteFill>
  );
};

// ─── Particles ─────────────────────────────────────────────────────────────
const DOTS = [
  {x:120,y:200,r:3,sp:0.3,d:0},{x:300,y:550,r:2,sp:0.2,d:20},
  {x:900,y:150,r:4,sp:0.25,d:10},{x:1100,y:500,r:2.5,sp:0.35,d:35},
  {x:650,y:650,r:3,sp:0.2,d:50},{x:200,y:400,r:2,sp:0.3,d:15},
  {x:1050,y:300,r:3,sp:0.22,d:5},{x:500,y:100,r:2,sp:0.28,d:40},
];
const Particles: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents:"none" }}>
      {DOTS.map((d,i) => {
        const fy = Math.sin(((f+d.d)/60)*d.sp*Math.PI*2)*20;
        const op = 0.3+Math.sin(((f+d.d)/45)*d.sp*Math.PI)*0.2;
        return <div key={i} style={{ position:"absolute", left:d.x, top:d.y+fy,
          width:d.r*2, height:d.r*2, borderRadius:"50%", background:C.accent, opacity:op,
          boxShadow:`0 0 ${d.r*3}px ${C.accent}` }} />;
      })}
    </AbsoluteFill>
  );
};

// ─── Slide wrapper ─────────────────────────────────────────────────────────
const SlideWrap: React.FC<{ children: React.ReactNode; dur: number }> = ({ children, dur }) => {
  const f = useCurrentFrame();
  const opacity = Math.min(enter(f, 0, 20, 0, 1), fadeOut(f, dur - 20, 20));
  return (
    <AbsoluteFill style={{ opacity, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column" }}>
      {children}
    </AbsoluteFill>
  );
};

// ─── Shared UI primitives ──────────────────────────────────────────────────
const Badge: React.FC<{ label: string; color?: string; bg?: string; border?: string }> = ({
  label, color=C.accentSoft, bg=C.cardBg, border=C.cardBorder,
}) => (
  <div style={{ display:"inline-flex", alignItems:"center", padding:"6px 16px",
    borderRadius:100, border:`1px solid ${border}`, background:bg,
    fontFamily:FONT, fontSize:13, fontWeight:600, color, letterSpacing:0.5 }}>
    {label}
  </div>
);

const Bullet: React.FC<{ icon:string; text:string; sub?:string; f:number; delay:number }> = ({
  icon, text, sub, f, delay,
}) => (
  <div style={{ display:"flex", alignItems:"flex-start", gap:14,
    opacity:enter(f,delay,30,0,1), transform:`translateX(${enter(f,delay,30,30,0)}px)` }}>
    <div style={{ width:40, height:40, borderRadius:12, background:C.cardBgStrong,
      border:`1px solid ${C.cardBorder}`, display:"flex", alignItems:"center",
      justifyContent:"center", fontSize:20, flexShrink:0 }}>
      {icon}
    </div>
    <div>
      <div style={{ fontFamily:FONT, fontSize:18, fontWeight:700, color:C.white }}>{text}</div>
      {sub && <div style={{ fontFamily:FONT, fontSize:13, color:C.muted, marginTop:3 }}>{sub}</div>}
    </div>
  </div>
);

const SlideHeading: React.FC<{ label:string; title:string; color?:string; f:number }> = ({
  label, title, color=C.accent, f,
}) => (
  <div style={{ marginBottom:28, opacity:enter(f,0,25,0,1), transform:`translateY(${enter(f,0,25,20,0)}px)` }}>
    <div style={{ fontFamily:FONT, fontSize:11, fontWeight:700, color, letterSpacing:3,
      textTransform:"uppercase", marginBottom:6 }}>{label}</div>
    <div style={{ fontFamily:FONT, fontSize:36, fontWeight:800, color:C.white, letterSpacing:-1.2 }}>{title}</div>
  </div>
);

// ─── Infographic: Org Chart (Slide 3) ─────────────────────────────────────
const OrgChart: React.FC<{ f: number }> = ({ f }) => {
  const nodes = [
    { label:"Super Admin", color:C.primaryLight, level:0, x:50 },
    { label:"HR Manager",  color:C.accent,       level:1, x:25 },
    { label:"Payroll Mgr", color:C.accent,       level:1, x:75 },
    { label:"Employee",    color:C.muted,         level:2, x:10 },
    { label:"Employee",    color:C.muted,         level:2, x:40 },
    { label:"Employee",    color:C.muted,         level:2, x:60 },
    { label:"Employee",    color:C.muted,         level:2, x:90 },
  ];
  const levelY = [0, 70, 140];

  return (
    <div style={{ position:"relative", width:360, height:220 }}>
      {/* Connecting lines */}
      <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", overflow:"visible" }}>
        {[
          [50,18, 25,70],[50,18, 75,70],
          [25,88, 10,140],[25,88, 40,140],
          [75,88, 60,140],[75,88, 90,140],
        ].map(([x1,y1,x2,y2],i) => {
          const len = enter(f, 30+i*10, 25, 0, 1);
          return (
            <line key={i}
              x1={`${x1}%`} y1={y1} x2={`${x1+(x2-x1)*len}%`} y2={y1+(y2-y1)*len}
              stroke="rgba(96,165,250,0.35)" strokeWidth={1.5} />
          );
        })}
      </svg>
      {/* Nodes */}
      {nodes.map((n,i) => (
        <div key={i} style={{
          position:"absolute",
          left:`calc(${n.x}% - ${n.level===0?50:n.level===1?44:36}px)`,
          top: levelY[n.level],
          opacity: enter(f, 15+i*10, 25, 0, 1),
          transform: `scale(${enter(f, 15+i*10, 25, 0.7, 1)})`,
        }}>
          <div style={{
            padding: n.level===0 ? "7px 16px" : n.level===1 ? "6px 14px" : "5px 12px",
            borderRadius: 8,
            background: `rgba(${n.level===0?"99,102,241":n.level===1?"96,165,250":"148,163,184"},0.18)`,
            border: `1px solid ${n.color}44`,
            fontFamily: FONT,
            fontSize: n.level===0 ? 12 : n.level===1 ? 11 : 10,
            fontWeight: n.level<2 ? 700 : 500,
            color: n.color,
            whiteSpace: "nowrap",
            textAlign: "center",
          }}>
            {n.label}
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── Infographic: Attendance Ring (Slide 4) ───────────────────────────────
const AttendanceRing: React.FC<{ f: number }> = ({ f }) => {
  const pct = enter(f, 10, 90, 0, 98);
  const r = 72; const cx = 90; const cy = 90;
  const circ = 2 * Math.PI * r;
  const dash = circ * (pct / 100);

  const stat1Op = enter(f, 80, 25, 0, 1);
  const stat2Op = enter(f, 100, 25, 0, 1);
  const stat3Op = enter(f, 120, 25, 0, 1);

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:16 }}>
      {/* Ring */}
      <div style={{ position:"relative", width:180, height:180, opacity: enter(f, 5, 30, 0, 1) }}>
        <svg width={180} height={180}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={10} />
          <circle cx={cx} cy={cy} r={r} fill="none"
            stroke={`url(#ringGrad)`} strokeWidth={10}
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            transform={`rotate(-90 ${cx} ${cy})`} />
          <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={C.primaryLight} />
              <stop offset="100%" stopColor={C.accent} />
            </linearGradient>
          </defs>
        </svg>
        <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column",
          alignItems:"center", justifyContent:"center" }}>
          <div style={{ fontFamily:FONT, fontSize:34, fontWeight:900, color:C.white,
            letterSpacing:-1 }}>{Math.round(pct)}%</div>
          <div style={{ fontFamily:FONT, fontSize:10, color:C.muted, letterSpacing:1,
            textTransform:"uppercase" }}>On-Time</div>
        </div>
      </div>
      {/* Stats */}
      {[
        { label:"Daily Check-ins", value:"500+", op:stat1Op, color:C.accent },
        { label:"Leave Requests / mo", value:"120+", op:stat2Op, color:C.green },
        { label:"Shift Types", value:"10+",  op:stat3Op, color:C.highlight },
      ].map(s => (
        <div key={s.label} style={{ opacity:s.op, display:"flex", justifyContent:"space-between",
          alignItems:"center", width:200,
          background:C.cardBg, border:`1px solid ${C.cardBorder}`,
          borderRadius:10, padding:"8px 14px" }}>
          <span style={{ fontFamily:FONT, fontSize:12, color:C.muted }}>{s.label}</span>
          <span style={{ fontFamily:FONT, fontSize:15, fontWeight:700, color:s.color }}>{s.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Infographic: Payslip Card (Slide 5) ──────────────────────────────────
const PayslipCard: React.FC<{ f: number }> = ({ f }) => {
  const cardOp = enter(f, 10, 35, 0, 1);
  const cardY  = enter(f, 10, 35, 30, 0);
  const amt    = Math.floor(enter(f, 40, 70, 0, 42500));

  const rows = [
    { label:"Basic Salary",   val:"₹28,000", color:C.white },
    { label:"HRA",            val:"₹8,400",  color:C.white },
    { label:"Variable Pay",   val:"₹4,500",  color:C.green },
    { label:"PF Deduction",   val:"−₹3,360", color:C.danger },
    { label:"Prof. Tax",      val:"−₹200",   color:C.danger },
  ];

  return (
    <div style={{ opacity:cardOp, transform:`translateY(${cardY}px)`, width:280 }}>
      {/* Card header */}
      <div style={{ background:`linear-gradient(135deg,${C.primary},${C.primaryLight})`,
        borderRadius:"14px 14px 0 0", padding:"14px 18px",
        display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <div style={{ fontFamily:FONT, fontSize:10, color:"rgba(255,255,255,0.7)",
            letterSpacing:1, textTransform:"uppercase" }}>Monthly Payslip</div>
          <div style={{ fontFamily:FONT, fontSize:13, fontWeight:700, color:C.white, marginTop:2 }}>
            May 2025
          </div>
        </div>
        <div style={{ fontFamily:FONT, fontSize:11, color:"rgba(255,255,255,0.6)" }}>PayrollGen</div>
      </div>
      {/* Rows */}
      <div style={{ background:C.cardBg, border:`1px solid ${C.cardBorder}`,
        borderTop:"none", padding:"12px 18px", display:"flex", flexDirection:"column", gap:8 }}>
        {rows.map((r,i) => (
          <div key={r.label} style={{ display:"flex", justifyContent:"space-between",
            opacity:enter(f, 55+i*12, 20, 0, 1) }}>
            <span style={{ fontFamily:FONT, fontSize:12, color:C.muted }}>{r.label}</span>
            <span style={{ fontFamily:FONT, fontSize:12, fontWeight:600, color:r.color }}>{r.val}</span>
          </div>
        ))}
        {/* Net pay */}
        <div style={{ borderTop:`1px solid ${C.cardBorder}`, paddingTop:8, marginTop:4,
          display:"flex", justifyContent:"space-between", alignItems:"center",
          opacity:enter(f, 115, 25, 0, 1) }}>
          <span style={{ fontFamily:FONT, fontSize:12, fontWeight:700, color:C.white }}>Net Pay</span>
          <span style={{ fontFamily:FONT, fontSize:18, fontWeight:900, color:C.green }}>
            ₹{amt.toLocaleString("en-IN")}
          </span>
        </div>
      </div>
    </div>
  );
};

// ─── Infographic: Compliance Checklist (Slide 6) ──────────────────────────
const ComplianceChecklist: React.FC<{ f: number }> = ({ f }) => {
  const forms = [
    "Form X — Muster Roll",
    "Form XIV — Register of Leave",
    "Form 19 — Payslip Register",
    "ECR — PF Monthly Return",
    "Form A — Professional Tax",
    "Form XIII — Minimum Wages",
    "Form XXIII — Overtime Register",
  ];

  const progress = Math.round(enter(f, 10, 100, 0, forms.length));

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:8, width:280 }}>
      {/* Progress header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
        marginBottom:4, opacity:enter(f, 5, 25, 0, 1) }}>
        <span style={{ fontFamily:FONT, fontSize:12, color:C.muted }}>Forms covered</span>
        <span style={{ fontFamily:FONT, fontSize:14, fontWeight:700, color:C.green }}>
          {progress}/{forms.length}
        </span>
      </div>
      {/* Progress bar */}
      <div style={{ height:4, borderRadius:2, background:"rgba(255,255,255,0.1)",
        marginBottom:8, overflow:"hidden", opacity:enter(f, 5, 25, 0, 1) }}>
        <div style={{ height:"100%", borderRadius:2, width:`${(progress/forms.length)*100}%`,
          background:`linear-gradient(90deg,${C.primaryLight},${C.green})` }} />
      </div>
      {forms.map((name, i) => {
        const checked = enter(f, 20+i*10, 12, 0, 1) === 1;
        const op = enter(f, 15+i*10, 18, 0, 1);
        return (
          <div key={name} style={{ display:"flex", alignItems:"center", gap:10, opacity:op }}>
            <div style={{ width:20, height:20, borderRadius:6, flexShrink:0,
              background: checked ? C.greenBg : C.cardBg,
              border: `1px solid ${checked ? C.green : C.cardBorder}`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:11 }}>
              {checked ? "✓" : ""}
            </div>
            <span style={{ fontFamily:FONT, fontSize:11, color: checked ? C.white : C.muted,
              fontWeight: checked ? 600 : 400 }}>{name}</span>
          </div>
        );
      })}
    </div>
  );
};

// ─── Infographic: KPI Cards (Slide 7) ─────────────────────────────────────
const KPICards: React.FC<{ f: number }> = ({ f }) => {
  const kpis = [
    { value:"99.9%", label:"Payroll Accuracy",   color:C.green,    bg:C.greenBg    },
    { value:"< 2min",label:"Payroll Run Time",   color:C.accent,   bg:C.cardBg     },
    { value:"10+",   label:"Export Formats",     color:C.highlight,bg:C.cardBg     },
    { value:"24/7",  label:"AI HR Assistant",    color:C.amber,    bg:C.amberBg    },
  ];
  return (
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, width:260 }}>
      {kpis.map((k,i) => (
        <div key={k.label} style={{
          opacity: enter(f, 20+i*18, 25, 0, 1),
          transform: `scale(${enter(f, 20+i*18, 25, 0.8, 1)})`,
          background:k.bg, border:`1px solid ${k.color}44`,
          borderRadius:14, padding:"14px 12px", textAlign:"center" }}>
          <div style={{ fontFamily:FONT, fontSize:22, fontWeight:900, color:k.color,
            letterSpacing:-0.5 }}>{k.value}</div>
          <div style={{ fontFamily:FONT, fontSize:10, color:C.muted, marginTop:4,
            lineHeight:1.3 }}>{k.label}</div>
        </div>
      ))}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// Slide 0 — Infra Delta Solutions intro
// ═══════════════════════════════════════════════════════════════════════════
const IDS_SERVICES = [
  { icon:"☁️",  label:"Cloud Computing",      sub:"AWS, Azure & GCP infrastructure" },
  { icon:"💻",  label:"Software Development",  sub:"Custom enterprise applications" },
  { icon:"🌐",  label:"Web Development",        sub:"Modern, responsive web solutions" },
  { icon:"📦",  label:"SaaS Products",          sub:"Scalable software as a service" },
  { icon:"🤖",  label:"AI Agents",              sub:"Intelligent automation & GenAI" },
  { icon:"📈",  label:"Digital Marketing",      sub:"Growth-driven digital strategies" },
];

export const Slide0Intro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const logoOp  = enter(f, 0, 30, 0, 1);
  const logoS   = enter(f, 0, 30, 0.5, 1);
  const nameOp  = enter(f, 25, 35, 0, 1);
  const nameY   = enter(f, 25, 35, 30, 0);
  const tagOp   = enter(f, 55, 25, 0, 1);
  const tagY    = enter(f, 55, 25, 16, 0);
  const divW    = enter(f, 70, 35, 0, 380);

  // Trust badge strip
  const trustOp = enter(f, 80, 25, 0, 1);

  return (
    <SlideWrap dur={dur}>
      <div style={{ position:"absolute", width:320, height:320, borderRadius:"50%",
        background:`radial-gradient(circle,rgba(96,165,250,0.22) 0%,transparent 70%)`,
        transform:`scale(${logoS})`, opacity:logoOp*0.7 }} />

      {/* Logo */}
      <div style={{ opacity:logoOp, transform:`scale(${logoS})` }}>
        <div style={{ width:72, height:72, borderRadius:18,
          background:`linear-gradient(135deg,#1d4ed8 0%,#3b82f6 50%,#60a5fa 100%)`,
          display:"flex", alignItems:"center", justifyContent:"center",
          boxShadow:`0 16px 40px rgba(59,130,246,0.5),inset 0 1px 0 rgba(255,255,255,0.2)` }}>
          <span style={{ fontFamily:FONT, fontSize:30, fontWeight:900, color:"#fff", letterSpacing:-1 }}>IΔ</span>
        </div>
      </div>

      {/* Name */}
      <div style={{ marginTop:18, textAlign:"center", opacity:nameOp, transform:`translateY(${nameY}px)` }}>
        <div style={{ fontFamily:FONT, fontSize:42, fontWeight:900, color:C.white, letterSpacing:-1.5 }}>
          Infra <span style={{ color:C.accent }}>Delta</span> Solutions
        </div>
      </div>

      {/* Tagline */}
      <div style={{ marginTop:8, fontFamily:FONT, fontSize:15, fontWeight:400, color:C.muted,
        letterSpacing:0.5, opacity:tagOp, transform:`translateY(${tagY}px)` }}>
        Building Tomorrow's Digital Infrastructure
      </div>

      {/* Trust badges */}
      <div style={{ display:"flex", gap:10, marginTop:14, opacity:trustOp }}>
        {["🏆 5+ Years Experience","🌏 50+ Global Clients","⭐ 4.9/5 Client Rating"].map(b => (
          <div key={b} style={{ background:"rgba(96,165,250,0.1)", border:`1px solid rgba(96,165,250,0.25)`,
            borderRadius:100, padding:"5px 14px",
            fontFamily:FONT, fontSize:11, fontWeight:600, color:C.accentSoft }}>
            {b}
          </div>
        ))}
      </div>

      {/* Divider */}
      <div style={{ height:2, width:divW, borderRadius:1, margin:"18px 0",
        background:`linear-gradient(90deg,transparent,${C.accent},transparent)` }} />

      {/* Services grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, width:860 }}>
        {IDS_SERVICES.map((s,i) => (
          <div key={s.label} style={{
            opacity: enter(f, 90+i*15, 25, 0, 1),
            transform: `translateY(${enter(f, 90+i*15, 25, 20, 0)}px)`,
            background:C.cardBg, border:`1px solid ${C.cardBorder}`,
            borderRadius:14, padding:"14px 16px", display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ fontSize:20, flexShrink:0 }}>{s.icon}</div>
            <div>
              <div style={{ fontFamily:FONT, fontSize:13, fontWeight:700, color:C.white }}>{s.label}</div>
              <div style={{ fontFamily:FONT, fontSize:11, color:C.muted, marginTop:2 }}>{s.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </SlideWrap>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// Slide T — Apple-style product announcement transition
// ═══════════════════════════════════════════════════════════════════════════
export const SlideTransition: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();

  // Deep dark overlay fades in first
  const overlayOp = enter(f, 0, 20, 0, 0.75);

  // "Infra Delta Solutions presents" — quiet label
  const labelOp = enter(f, 15, 30, 0, 1);

  // Glow ring builds
  const glowS = enter(f, 10, 70, 0.2, 2.0);
  const glowOp = enter(f, 10, 60, 0, 0.55);

  // "Introducing..." typewriter
  const introFull = "Introducing...";
  const introChars = Math.floor(enter(f, 50, 50, 0, introFull.length + 1));

  // Product name dramatic reveal
  const nameOp = enter(f, 100, 40, 0, 1);
  const nameS  = enter(f, 100, 40, 0.6, 1);

  // Tagline
  const tagOp = enter(f, 135, 30, 0, 1);
  const tagY  = enter(f, 135, 30, 12, 0);

  const outOp = fadeOut(f, dur - 20, 20);

  return (
    <AbsoluteFill style={{ opacity: Math.min(enter(f, 0, 15, 0, 1), outOp) }}>
      {/* Extra darkness for cinematic feel */}
      <AbsoluteFill style={{ background:`rgba(2,6,23,${overlayOp})` }} />

      {/* Glow orb */}
      <AbsoluteFill style={{ display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div style={{ width:400, height:400, borderRadius:"50%",
          background:`radial-gradient(circle,rgba(99,102,241,0.45) 0%,transparent 65%)`,
          transform:`scale(${glowS})`, opacity:glowOp }} />
      </AbsoluteFill>

      <AbsoluteFill style={{ display:"flex", flexDirection:"column",
        alignItems:"center", justifyContent:"center" }}>

        {/* Quiet label */}
        <div style={{ fontFamily:FONT, fontSize:12, fontWeight:500, color:C.muted,
          letterSpacing:3.5, textTransform:"uppercase", opacity:labelOp, marginBottom:36 }}>
          Infra Delta Solutions Presents
        </div>

        {/* "Introducing..." */}
        <div style={{ fontFamily:FONT, fontSize:20, fontWeight:300, color:C.accentSoft,
          letterSpacing:2.5, marginBottom:18, minHeight:28 }}>
          {introFull.slice(0, introChars)}
        </div>

        {/* PayrollGen reveal */}
        <div style={{ opacity:nameOp, transform:`scale(${nameS})`, lineHeight:1 }}>
          <span style={{ fontFamily:FONT, fontSize:88, fontWeight:900,
            letterSpacing:-4, color:C.white }}>Payroll</span>
          <span style={{ fontFamily:FONT, fontSize:88, fontWeight:900,
            letterSpacing:-4,
            background:`linear-gradient(90deg,${C.accent},${C.highlight})`,
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Gen</span>
        </div>

        {/* Tagline */}
        <div style={{ marginTop:18, fontFamily:FONT, fontSize:17, fontWeight:300,
          color:C.muted, letterSpacing:1.5, opacity:tagOp,
          transform:`translateY(${tagY}px)` }}>
          Complete HR &amp; Payroll Management
        </div>

        {/* Subtle divider line */}
        <div style={{ marginTop:22, height:1, width:enter(f, 145, 35, 0, 320),
          background:`linear-gradient(90deg,transparent,rgba(96,165,250,0.5),transparent)`,
          opacity:tagOp }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// Slide 1 — Hero
// ═══════════════════════════════════════════════════════════════════════════
export const Slide1Hero: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const logoScale = enter(f, 0, 40, 0.4, 1);
  const logoOp    = enter(f, 0, 25, 0, 1);
  const brandOp   = enter(f, 25, 35, 0, 1);
  const brandY    = enter(f, 25, 35, 30, 0);
  const tagOp     = enter(f, 55, 25, 0, 1);
  const tagY      = enter(f, 55, 25, 20, 0);
  const badge1Op  = enter(f, 75, 25, 0, 1);
  const badge2Op  = enter(f, 90, 25, 0, 1);
  const badge3Op  = enter(f, 105, 25, 0, 1);

  return (
    <SlideWrap dur={dur}>
      <div style={{ position:"absolute", width:300, height:300, borderRadius:"50%",
        background:`radial-gradient(circle,rgba(99,102,241,0.4) 0%,transparent 70%)`,
        transform:`scale(${logoScale})`, opacity:logoOp*0.6 }} />

      <div style={{ width:88, height:88, borderRadius:22, display:"flex",
        alignItems:"center", justifyContent:"center",
        background:`linear-gradient(135deg,${C.primaryLight} 0%,${C.primary} 100%)`,
        boxShadow:`0 20px 40px rgba(79,70,229,0.5),inset 0 1px 0 rgba(255,255,255,0.2)`,
        transform:`scale(${logoScale})`, opacity:logoOp }}>
        <span style={{ fontFamily:FONT, fontSize:34, fontWeight:800, color:"#fff", letterSpacing:-1 }}>PG</span>
      </div>

      <div style={{ marginTop:24, fontFamily:FONT, fontSize:62, fontWeight:900,
        letterSpacing:-2.5, opacity:brandOp, transform:`translateY(${brandY}px)` }}>
        <span style={{ color:C.white }}>Payroll</span>
        <span style={{ color:C.accent }}>Gen</span>
      </div>

      <div style={{ marginTop:10, fontFamily:FONT, fontSize:20, fontWeight:400,
        color:C.muted, letterSpacing:0.5, opacity:tagOp, transform:`translateY(${tagY}px)` }}>
        Complete HR &amp; Payroll Management
      </div>

      <div style={{ display:"flex", gap:12, marginTop:28 }}>
        {[
          { label:"✦ 10+ HR & Payroll Modules", op:badge1Op },
          { label:"✓ 100% Compliant",            op:badge2Op },
          { label:"⚡ AI Powered",                op:badge3Op },
        ].map(b => (
          <div key={b.label} style={{ opacity:b.op }}>
            <Badge label={b.label} color={C.white}
              bg="rgba(79,70,229,0.25)" border="rgba(99,102,241,0.5)" />
          </div>
        ))}
      </div>
    </SlideWrap>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// Slide 2 — Problem
// ═══════════════════════════════════════════════════════════════════════════
const PROBLEMS = [
  { icon:"⚠️", title:"Payroll Errors",     sub:"Manual data entry causes costly salary mistakes and employee disputes" },
  { icon:"📂", title:"Scattered HR Data",  sub:"Employee records, leaves, and attendance spread across multiple tools" },
  { icon:"🚨", title:"Compliance Risk",    sub:"Missing statutory deadlines leads to penalties and legal exposure" },
  { icon:"⏱️", title:"Time Drain",         sub:"HR & payroll teams spend 30%+ of their week on repetitive manual tasks" },
];

export const Slide2Problem: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <SlideWrap dur={dur}>
      <SlideHeading label="The Challenge" title="Does This Sound Familiar?" color={C.danger} f={f} />
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, width:900 }}>
        {PROBLEMS.map((p,i) => (
          <div key={p.title} style={{
            opacity: enter(f, 22+i*20, 28, 0, 1),
            transform: `translateY(${enter(f, 22+i*20, 28, 24, 0)}px)`,
            background:C.dangerBg, border:`1px solid ${C.dangerBorder}`,
            borderRadius:16, padding:"18px 20px", display:"flex", alignItems:"flex-start", gap:14 }}>
            <div style={{ fontSize:26, flexShrink:0, marginTop:2 }}>{p.icon}</div>
            <div>
              <div style={{ fontFamily:FONT, fontSize:16, fontWeight:700, color:C.white }}>{p.title}</div>
              <div style={{ fontFamily:FONT, fontSize:12, color:C.muted, marginTop:4, lineHeight:1.5 }}>{p.sub}</div>
            </div>
          </div>
        ))}
      </div>
      {/* Bottom reassurance */}
      <div style={{ marginTop:22, opacity:enter(f, 110, 25, 0, 1),
        fontFamily:FONT, fontSize:15, fontWeight:500, color:C.accentSoft,
        letterSpacing:0.3, textAlign:"center" }}>
        💡 PayrollGen was built to solve every one of these — thoughtfully.
      </div>
    </SlideWrap>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// Slide 3 — Employee Management  (2-column: bullets + org chart)
// ═══════════════════════════════════════════════════════════════════════════
export const Slide3Employees: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <SlideWrap dur={dur}>
      <div style={{ display:"flex", gap:60, alignItems:"flex-start", width:1000 }}>
        <div style={{ flex:1 }}>
          <SlideHeading label="HR Module 01" title="Employee Management" f={f} />
          <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
            <Bullet f={f} delay={25} icon="🚀" text="Fast Onboarding"
              sub="Digital employee setup with document uploads and auto-filled forms" />
            <Bullet f={f} delay={50} icon="🏢" text="Multi-Organisation"
              sub="Manage multiple establishments under a single account" />
            <Bullet f={f} delay={75} icon="🔐" text="Role-Based Access"
              sub="Granular permissions for SuperAdmin, ClientAdmin, and Members" />
          </div>
        </div>
        {/* Org chart infographic */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center",
          gap:14, paddingTop:8, opacity:enter(f, 10, 30, 0, 1) }}>
          <div style={{ fontFamily:FONT, fontSize:11, color:C.muted, letterSpacing:2,
            textTransform:"uppercase", marginBottom:4 }}>Organisation Hierarchy</div>
          <OrgChart f={f} />
        </div>
      </div>
    </SlideWrap>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// Slide 4 — Attendance & Leave  (2-column: bullets + stats ring)
// ═══════════════════════════════════════════════════════════════════════════
export const Slide4Attendance: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <SlideWrap dur={dur}>
      <div style={{ display:"flex", gap:60, alignItems:"flex-start", width:1000 }}>
        <div style={{ flex:1 }}>
          <SlideHeading label="HR Module 02" title="Attendance & Leave" f={f} />
          <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
            <Bullet f={f} delay={25} icon="📱" text="QR Barcode Check-In"
              sub="Employees scan their personal QR code — no hardware needed" />
            <Bullet f={f} delay={50} icon="🕐" text="Shift & Live Tracking"
              sub="Real-time logs, overtime detection, and auto muster roll" />
            <Bullet f={f} delay={75} icon="🌴" text="10+ Leave Types"
              sub="Earn, apply, approve and carry-forward with full audit trail" />
          </div>
        </div>
        {/* Attendance ring + stats */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center",
          paddingTop:8, opacity:enter(f, 10, 30, 0, 1) }}>
          <div style={{ fontFamily:FONT, fontSize:11, color:C.muted, letterSpacing:2,
            textTransform:"uppercase", marginBottom:16 }}>Live Attendance Stats</div>
          <AttendanceRing f={f} />
        </div>
      </div>
    </SlideWrap>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// Slide 5 — Payroll & Compensation  (2-column: bullets + payslip card)
// ═══════════════════════════════════════════════════════════════════════════
export const Slide5Payroll: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <SlideWrap dur={dur}>
      <div style={{ display:"flex", gap:60, alignItems:"flex-start", width:1000 }}>
        <div style={{ flex:1 }}>
          <SlideHeading label="Payroll Module 01" title="Payroll & Compensation" f={f} />
          <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
            <Bullet f={f} delay={25} icon="₹" text="Auto Payslip Generation"
              sub="One-click payroll with PDF payslips and bank transfer files" />
            <Bullet f={f} delay={50} icon="🎁" text="Variable Pay & Bonuses"
              sub="Incentives, allowances, deductions, and advance adjustments" />
            <Bullet f={f} delay={75} icon="💳" text="Loans & Recoveries"
              sub="Track employee loans with EMI-based auto-deductions" />
          </div>
        </div>
        {/* Payslip card */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center",
          paddingTop:8, opacity:enter(f, 10, 30, 0, 1) }}>
          <div style={{ fontFamily:FONT, fontSize:11, color:C.muted, letterSpacing:2,
            textTransform:"uppercase", marginBottom:16 }}>Sample Payslip</div>
          <PayslipCard f={f} />
        </div>
      </div>
    </SlideWrap>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// Slide 6 — Compliance & Forms  (2-column: counter + checklist)
// ═══════════════════════════════════════════════════════════════════════════
export const Slide6Compliance: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const count = Math.floor(enter(f, 20, 60, 0, 11));

  return (
    <SlideWrap dur={dur}>
      <div style={{ display:"flex", gap:60, alignItems:"flex-start", width:1000 }}>
        <div style={{ flex:1 }}>
          <SlideHeading label="Payroll Module 02" title="Compliance & Forms" f={f} />

          {/* Animated counter */}
          <div style={{ opacity:enter(f,20,25,0,1), marginBottom:22,
            background:"rgba(79,70,229,0.18)", border:"1px solid rgba(99,102,241,0.4)",
            borderRadius:14, padding:"12px 24px", display:"inline-block" }}>
            <span style={{ fontFamily:FONT, fontSize:44, fontWeight:900,
              color:C.primaryLight, letterSpacing:-2 }}>
              {count === 11 ? "10+" : count}
            </span>
            <span style={{ fontFamily:FONT, fontSize:17, fontWeight:500,
              color:C.muted, marginLeft:8 }}>govt. forms covered</span>
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <Bullet f={f} delay={80} icon="📤" text="Instant PDF & Excel Export"
              sub="Download any form in seconds, ready for submission" />
            <Bullet f={f} delay={105} icon="🔄" text="Auto-Updated Templates"
              sub="Always aligned with the latest government regulations" />
          </div>
        </div>
        {/* Compliance checklist */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center",
          paddingTop:8, opacity:enter(f, 10, 30, 0, 1) }}>
          <div style={{ fontFamily:FONT, fontSize:11, color:C.muted, letterSpacing:2,
            textTransform:"uppercase", marginBottom:16 }}>Forms Included</div>
          <ComplianceChecklist f={f} />
        </div>
      </div>
    </SlideWrap>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// Slide 7 — Reports & AI  (bar chart left + KPI cards right)
// ═══════════════════════════════════════════════════════════════════════════
export const Slide7Reports: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const bars = [0.55, 0.72, 0.65, 0.88, 0.76, 0.92, 0.83];

  return (
    <SlideWrap dur={dur}>
      <div style={{ display:"flex", gap:50, alignItems:"flex-start", width:1060 }}>
        {/* Left: heading + chart + bullets */}
        <div style={{ flex:1.2 }}>
          <SlideHeading label="HR & Payroll Intelligence" title="Reports & AI Insights" f={f} />

          {/* Bar chart */}
          <div style={{ opacity:enter(f,20,30,0,1), background:C.cardBg,
            border:`1px solid ${C.cardBorder}`, borderRadius:14, padding:"16px 20px", marginBottom:18 }}>
            <div style={{ fontFamily:FONT, fontSize:11, color:C.muted, marginBottom:12,
              letterSpacing:0.5 }}>Monthly Payroll Cost Trend (₹ Lakhs)</div>
            <div style={{ display:"flex", gap:6, alignItems:"flex-end", height:70 }}>
              {bars.map((h,i) => {
                const barH = enter(f, 30+i*8, 30, 0, h*70);
                const months = ["Nov","Dec","Jan","Feb","Mar","Apr","May"];
                return (
                  <div key={i} style={{ flex:1, display:"flex", flexDirection:"column",
                    alignItems:"center", gap:4 }}>
                    <div style={{ width:"100%", height:barH, borderRadius:4,
                      background:`linear-gradient(180deg,${C.primaryLight},${C.accent})` }} />
                    <div style={{ fontFamily:FONT, fontSize:9, color:C.muted }}>{months[i]}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Bullet f={f} delay={20} icon="📊" text="HR & Payroll Dashboards"
              sub="Visual breakdowns of headcount, cost, and deduction trends" />
            <Bullet f={f} delay={45} icon="🤖" text="AI HR Assistant"
              sub="Ask anything — HR queries, leave balances, payroll questions" />
          </div>
        </div>

        {/* Right: KPI cards */}
        <div style={{ flex:0.8, display:"flex", flexDirection:"column", alignItems:"center",
          paddingTop:8, opacity:enter(f,10,30,0,1) }}>
          <div style={{ fontFamily:FONT, fontSize:11, color:C.muted, letterSpacing:2,
            textTransform:"uppercase", marginBottom:16 }}>Key Metrics</div>
          <KPICards f={f} />
        </div>
      </div>
    </SlideWrap>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// Slide 8 — CTA
// ═══════════════════════════════════════════════════════════════════════════
export const Slide8CTA: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const titleOp = enter(f, 0, 35, 0, 1);
  const titleY  = enter(f, 0, 35, 40, 0);
  const subOp   = enter(f, 35, 30, 0, 1);
  const subY    = enter(f, 35, 30, 20, 0);
  const divW    = enter(f, 55, 40, 0, 420);
  const btn1Op  = enter(f, 75, 30, 0, 1);
  const btn1S   = enter(f, 75, 30, 0.7, 1);
  const btn2Op  = enter(f, 95, 30, 0, 1);
  const logoOp  = enter(f, 0, 30, 0, 1);
  const logoS   = enter(f, 0, 30, 0.6, 1);
  const pulse   = 1 + Math.sin((f / 18) * Math.PI) * 0.025;
  const outOp   = fadeOut(f, dur - 15, 15);

  return (
    <AbsoluteFill style={{
      opacity: Math.min(enter(f, 0, 20, 0, 1), outOp),
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>

      <div style={{ position:"absolute", width:500, height:500, borderRadius:"50%",
        background:`radial-gradient(circle,rgba(79,70,229,0.35) 0%,transparent 70%)`,
        transform:`scale(${logoS})`, opacity:logoOp*0.7 }} />

      {/* Logo */}
      <div style={{ width:72, height:72, borderRadius:18, display:"flex",
        alignItems:"center", justifyContent:"center",
        background:`linear-gradient(135deg,${C.primaryLight} 0%,${C.primary} 100%)`,
        boxShadow:`0 16px 40px rgba(79,70,229,0.6)`,
        transform:`scale(${logoS})`, opacity:logoOp, marginBottom:22 }}>
        <span style={{ fontFamily:FONT, fontSize:28, fontWeight:800, color:"#fff" }}>PG</span>
      </div>

      {/* Headline */}
      <div style={{ textAlign:"center", opacity:titleOp, transform:`translateY(${titleY}px)` }}>
        <div style={{ fontFamily:FONT, fontSize:58, fontWeight:900, letterSpacing:-2.5, lineHeight:1.1 }}>
          <span style={{ color:C.white }}>Ready to Transform Your</span><br />
          <span style={{ background:`linear-gradient(90deg,${C.primaryLight},${C.accent})`,
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            HR &amp; Payroll?
          </span>
        </div>
      </div>

      {/* Subtitle */}
      <div style={{ marginTop:14, fontFamily:FONT, fontSize:17, fontWeight:400,
        color:C.muted, opacity:subOp, transform:`translateY(${subY}px)`,
        textAlign:"center", maxWidth:580, lineHeight:1.6 }}>
        Get a personalised walkthrough of PayrollGen's complete<br />
        <span style={{ color:C.accent, fontWeight:600 }}>HR &amp; Payroll Management</span> platform from{" "}
        <span style={{ color:C.white, fontWeight:600 }}>Infra Delta Solutions</span>
      </div>

      <div style={{ height:2, width:divW, borderRadius:1, marginTop:20,
        background:`linear-gradient(90deg,transparent,${C.accent},transparent)` }} />

      {/* Contact chips */}
      <div style={{ display:"flex", gap:16, marginTop:20, opacity:subOp,
        transform:`translateY(${subY}px)` }}>
        {[
          { icon:"🌐", text:"www.infradelta.com" },
          { icon:"📧", text:"hello@infradelta.com" },
          { icon:"📞", text:"+91 98765 43210" },
        ].map(c => (
          <div key={c.text} style={{ display:"flex", alignItems:"center", gap:8,
            background:C.cardBg, border:`1px solid ${C.cardBorder}`,
            borderRadius:10, padding:"9px 16px" }}>
            <span style={{ fontSize:15 }}>{c.icon}</span>
            <span style={{ fontFamily:FONT, fontSize:12, fontWeight:500, color:C.muted }}>{c.text}</span>
          </div>
        ))}
      </div>

      {/* Buttons */}
      <div style={{ display:"flex", gap:16, marginTop:26 }}>
        <div style={{ opacity:btn1Op, transform:`scale(${btn1S * pulse})` }}>
          <div style={{ padding:"14px 40px", borderRadius:50,
            background:`linear-gradient(135deg,${C.primaryLight},${C.primary})`,
            boxShadow:`0 0 32px rgba(99,102,241,0.55),0 4px 16px rgba(0,0,0,0.3),inset 0 1px 0 rgba(255,255,255,0.2)`,
            fontFamily:FONT, fontSize:17, fontWeight:700, color:C.white, letterSpacing:0.3 }}>
            Book a Free Demo →
          </div>
        </div>
        <div style={{ opacity:btn2Op }}>
          <div style={{ padding:"14px 36px", borderRadius:50,
            background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.2)",
            fontFamily:FONT, fontSize:17, fontWeight:600, color:C.white, letterSpacing:0.3 }}>
            Learn More
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// Props & calculateMetadata  (10 slides: 0, T, 1–8)
// ═══════════════════════════════════════════════════════════════════════════
const SLIDE_IDS = [
  "slide-0", "slide-t",
  "slide-1","slide-2","slide-3","slide-4",
  "slide-5","slide-6","slide-7","slide-8",
];

const FPS = 30;
const FALLBACK_DURS = [300, 180, 240, 240, 240, 240, 240, 240, 240, 360];

export type PayrollPitchProps = {
  slideDurations: number[];
  slideHasAudio:  boolean[];
};

async function probeAudioDuration(src: string): Promise<number | null> {
  try {
    const res = await fetch(src, { method: "HEAD" });
    if (!res.ok) return null;
    const input = new Input({ formats:ALL_FORMATS, source:new UrlSource(src, { getRetryDelay:() => null }) });
    return await input.computeDuration();
  } catch { return null; }
}

export const payrollPitchCalculateMetadata: CalculateMetadataFunction<PayrollPitchProps> = async () => {
  const durations: number[] = [];
  const hasAudio: boolean[]  = [];

  for (let i = 0; i < SLIDE_IDS.length; i++) {
    const src  = staticFile(`voiceover/payroll-pitch/${SLIDE_IDS[i]}.mp3`);
    const secs = await probeAudioDuration(src);
    if (secs !== null) {
      durations.push(Math.max(Math.ceil((secs + 0.6) * FPS), 7 * FPS));
      hasAudio.push(true);
    } else {
      durations.push(FALLBACK_DURS[i]);
      hasAudio.push(false);
    }
  }

  return {
    durationInFrames: durations.reduce((s,d) => s+d, 0),
    props: { slideDurations: durations, slideHasAudio: hasAudio },
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// Root composition
// ═══════════════════════════════════════════════════════════════════════════
export const PayrollPitch: React.FC<PayrollPitchProps> = ({ slideDurations, slideHasAudio }) => {
  const { fps } = useVideoConfig();
  const durs     = slideDurations.length === 10 ? slideDurations : FALLBACK_DURS;
  const hasAudio = slideHasAudio?.length === 10 ? slideHasAudio : SLIDE_IDS.map(() => false);

  const starts = durs.reduce<number[]>((acc, d) => {
    acc.push(acc.length === 0 ? 0 : acc[acc.length-1] + durs[acc.length-1]);
    return acc;
  }, []);

  const slides = [
    <Slide0Intro      dur={durs[0]} />,
    <SlideTransition  dur={durs[1]} />,
    <Slide1Hero       dur={durs[2]} />,
    <Slide2Problem    dur={durs[3]} />,
    <Slide3Employees  dur={durs[4]} />,
    <Slide4Attendance dur={durs[5]} />,
    <Slide5Payroll    dur={durs[6]} />,
    <Slide6Compliance dur={durs[7]} />,
    <Slide7Reports    dur={durs[8]} />,
    <Slide8CTA        dur={durs[9]} />,
  ];

  return (
    <AbsoluteFill>
      <Bg />
      <Particles />
      {slides.map((slide, i) => (
        <Sequence key={SLIDE_IDS[i]} from={starts[i]} durationInFrames={durs[i]} premountFor={fps}>
          {hasAudio[i] && (
            <Audio
              src={staticFile(`voiceover/payroll-pitch/${SLIDE_IDS[i]}.mp3`)}
              volume={(f) => interpolate(f, [0, 15], [0, 1], { extrapolateLeft:"clamp", extrapolateRight:"clamp" })}
            />
          )}
          {slide}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
