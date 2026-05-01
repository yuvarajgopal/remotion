/**
 * PayrollPitch — ElevenLabs voiceover generator
 *
 * Usage:
 *   node --experimental-strip-types generate-voiceover.ts
 *
 * API key is read from .env (ELEVENLABS_API_KEY=sk_...)
 * Writes MP3 files to public/voiceover/payroll-pitch/slide-N.mp3
 */

import { writeFileSync, mkdirSync, readFileSync, existsSync } from "fs";
import { join } from "path";

// Load .env file
const envPath = join(process.cwd(), ".env");
if (existsSync(envPath)) {
  const lines = readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [key, ...rest] = trimmed.split("=");
    if (key && rest.length) process.env[key.trim()] = rest.join("=").trim();
  }
}

const API_KEY = process.env.ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error("❌  Set ELEVENLABS_API_KEY before running this script.");
  process.exit(1);
}

// Sarah — Mature, Reassuring, Confident
const VOICE_ID = "EXAVITQu4vr4xnSDxMaL";

// ─── Voice settings tuned for: warm, kind, informative, trustworthy ─────────
// Lower stability → more expressive and natural variation
// Lower style → less dramatic, more conversational
// Slight speed reduction for clarity and warmth
const VOICE_SETTINGS = {
  stability: 0.35,          // expressive, natural
  similarity_boost: 0.70,   // natural character
  style: 0.08,              // conversational, not theatrical
  use_speaker_boost: true,
};

const SLIDES = [
  {
    id: "slide-0",
    // Warm, trustworthy, proud — like a founder introducing their company
    text: "At Infra Delta Solutions, we believe great technology should feel effortless. We're a full-stack technology company — delivering cloud computing, software development, web and SaaS solutions, AI agents, and digital marketing. We've helped over fifty businesses grow smarter, and we're just getting started.",
  },
  {
    id: "slide-t",
    // Apple-style pause and reveal — quiet, cinematic, building anticipation
    text: "And today... we'd like to share something we've spent a lot of time building. Something designed for every HR and payroll team.",
  },
  {
    id: "slide-1",
    // Warm product intro — informative, not pushy
    text: "Say hello to PayrollGen. A thoughtfully built platform for complete HR and payroll management. More than ten modules working together seamlessly — fully compliant with government regulations, and yes, powered by AI.",
  },
  {
    id: "slide-2",
    // Empathetic — acknowledge the pain without being aggressive
    text: "We understand. Managing HR and payroll manually is genuinely hard. Scattered data, errors that take hours to fix, compliance deadlines that creep up — it's a lot. Your team works hard, and they deserve tools that work just as hard for them.",
  },
  {
    id: "slide-3",
    // Informative and warm
    text: "With PayrollGen, managing your people becomes refreshingly simple. Digital onboarding gets new employees set up in minutes. Multi-organisation support lets you manage every entity from one place. And role-based access ensures everyone sees exactly what they need.",
  },
  {
    id: "slide-4",
    // Informative, conversational
    text: "Tracking attendance is finally effortless. Employees simply scan their personal QR code to check in — no special hardware needed. Shifts are logged in real time. And with support for over ten leave types, every request is handled with care and full transparency.",
  },
  {
    id: "slide-5",
    // Confident but warm — "it just works"
    text: "Payroll that runs itself — and we really mean that. PayrollGen auto-generates payslips the moment you're ready, handles variable pay and bonuses, and even manages employee loans with automatic EMI deductions. Accurate, on time, every single month.",
  },
  {
    id: "slide-6",
    // Reassuring — compliance shouldn't be scary
    text: "Staying compliant with government regulations can feel overwhelming. PayrollGen takes care of that for you — covering over ten statutory forms, managing professional tax, and letting you export everything in PDF or Excel in just a few clicks.",
  },
  {
    id: "slide-7",
    // Inspiring, forward-looking
    text: "Imagine having a knowledgeable HR assistant available twenty-four seven. With PayrollGen's visual dashboards, detailed multi-format reports, and built-in AI assistant, every answer is just one question away — for your whole team.",
  },
  {
    id: "slide-8",
    // Warm close — invitation, not hard sell
    text: "We'd genuinely love to show you what PayrollGen can do for your team. Reach out to us at Infra Delta Solutions — we'll set up a free, personalised demo at a time that works for you. Let's make HR and payroll something your team actually enjoys.",
  },
];

const OUT_DIR = join(process.cwd(), "public", "voiceover", "payroll-pitch");
mkdirSync(OUT_DIR, { recursive: true });

async function generateSlide(slide: { id: string; text: string }) {
  console.log(`  Generating ${slide.id}…`);

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": API_KEY!,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: slide.text,
        model_id: "eleven_multilingual_v2",
        voice_settings: VOICE_SETTINGS,
      }),
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`ElevenLabs error for ${slide.id}: ${response.status} — ${err}`);
  }

  const audioBuffer = Buffer.from(await response.arrayBuffer());
  const outPath = join(OUT_DIR, `${slide.id}.mp3`);
  writeFileSync(outPath, audioBuffer);
  console.log(`  ✓ Saved ${outPath} (${(audioBuffer.byteLength / 1024).toFixed(0)} KB)`);
}

async function main() {
  console.log("🎙  PayrollPitch voiceover generator");
  console.log(`   Voice: Sarah (warm, kind, informative)`);
  console.log(`   Slides: ${SLIDES.length}`);
  console.log(`   Tone: conversational · trustworthy · informative\n`);

  for (const slide of SLIDES) {
    await generateSlide(slide);
  }

  console.log("\n✅  All voiceover files written to public/voiceover/payroll-pitch/");
}

main().catch((e) => {
  console.error("Fatal:", e.message);
  process.exit(1);
});
