"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as htmlToImage from "html-to-image";

const VIBES = [
  { id: "morning", label: "Morning Energy" },
  { id: "discipline", label: "Discipline & Consistency" },
  { id: "strength", label: "Strength & Grit" },
  { id: "recovery", label: "Recovery & Breath" },
  { id: "yoga", label: "Yogic Wisdom" },
];

const LENGTHS = [
  { id: "ultra", label: "Ultra?short (1 line)" },
  { id: "short", label: "Short (1?2 lines)" },
  { id: "thread", label: "Thread (2?3 lines)" },
];

function sample(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildGenerator() {
  const emojis = {
    spark: ["?", "??", "??", "??", "??", "?"],
    breath: ["???", "?????", "???????", "??", "??", "??"],
    grit: ["???", "?", "??", "??", "??", "??"],
  };

  const words = {
    action: [
      "Breathe",
      "Move",
      "Rise",
      "Ground",
      "Flow",
      "Begin",
      "Return",
      "Align",
      "Show up",
      "Stay steady",
    ],
    discipline: [
      "one choice at a time",
      "with calm focus",
      "with loving discipline",
      "with clean form",
      "with presence",
      "with humility",
      "with curiosity",
    ],
    yogic: [
      "Abhyasa: steady practice",
      "Vairagya: let go of the rest",
      "Tapas: heat of transformation",
      "Svadhyaya: study yourself",
      "Ishvara pranidhana: surrender ego",
    ],
    morning: [
      "Sun is up. So are we.",
      "Win the morning, win the day.",
      "First breath. First rep.",
      "Gratitude. Breath. Movement.",
    ],
    recovery: [
      "Slow is strong.",
      "Rest is training.",
      "Exhale the noise.",
      "Softness builds power.",
    ],
    strength: [
      "Progress over perfection.",
      "Form over ego.",
      "Tiny reps. Massive shifts.",
      "Strong spine. Soft face.",
    ],
  };

  const hashtags = [
    "#ShaktiFlow",
    "#YogicDiscipline",
    "#BreatheMoveRise",
    "#DailyPractice",
    "#StrongRoots",
    "#ModernYogi",
  ];

  const ultraTemplates = [
    () => `${sample(words.action)}. ${sample(words.discipline)}. ${sample(emojis.spark)}`,
    () => `Tapas today. Ease tonight. ${sample(emojis.grit)}`,
    () => `${sample(words.morning)} ${sample(emojis.spark)}`,
    () => `Inhale length. Exhale noise. ${sample(emojis.breath)}`,
    () => `${sample(words.strength)} ${sample(emojis.grit)}`,
  ];

  const shortTemplates = [
    () =>
      `${sample(words.action)} ${sample(words.discipline)}.\n` +
      `${sample(words.yogic)}.`,
    () =>
      `${sample(words.morning)}\n` +
      `Abhyasa: steady practice. ${sample(emojis.spark)}`,
    () =>
      `Form first. Breath steady.\n` +
      `Progress compounds. ${sample(emojis.grit)}`,
    () =>
      `Slow your breath, not your belief.\n` +
      `${sample(emojis.breath)} ${sample(emojis.spark)}`,
  ];

  const threadTemplates = [
    () =>
      `${sample(words.morning)}\n` +
      `${sample(words.action)} ${sample(words.discipline)}.\n` +
      `${sample(words.yogic)}.`,
    () =>
      `Strong spine. Soft face.\n` +
      `Less noise. More presence.\n` +
      `Return to breath. ${sample(emojis.breath)}`,
    () =>
      `Tiny reps. Massive shifts.\n` +
      `Stack wins today.\n` +
      `Tapas transforms. ${sample(emojis.grit)}`,
  ];

  function byVibe(text, vibe) {
    switch (vibe) {
      case "morning":
        return `${sample(words.morning)}\n${text}`;
      case "discipline":
        return `${text}\n${sample(words.discipline)}.`;
      case "strength":
        return `${text}\n${sample(words.strength)}`;
      case "recovery":
        return `${text}\n${sample(words.recovery)} ${sample(emojis.breath)}`;
      case "yoga":
        return `${text}\n${sample(words.yogic)}.`;
      default:
        return text;
    }
  }

  function generate({ vibe, length, withEmoji, withHashtags }) {
    let base =
      length === "ultra"
        ? sample(ultraTemplates)()
        : length === "short"
        ? sample(shortTemplates)()
        : sample(threadTemplates)();

    base = byVibe(base, vibe);

    if (!withEmoji) {
      base = base.replace(
        /(\p{Emoji_Presentation}|\p{Emoji}\uFE0F|\p{Extended_Pictographic})/gu,
        ""
      );
      base = base.replace(/ {2,}/g, " ").trim();
    }

    if (withHashtags) {
      const tags = [...hashtags].sort(() => 0.5 - Math.random()).slice(0, 3);
      base = `${base}\n\n${tags.join(" ")}`;
    }

    return base;
  }

  return { generate };
}

export default function HomePage() {
  const { generate } = useMemo(buildGenerator, []);
  const [vibe, setVibe] = useState("morning");
  const [length, setLength] = useState("short");
  const [withEmoji, setWithEmoji] = useState(true);
  const [withHashtags, setWithHashtags] = useState(false);
  const [text, setText] = useState("");
  const previewRef = useRef(null);

  function runGenerate() {
    setText(
      generate({
        vibe,
        length,
        withEmoji,
        withHashtags,
      })
    );
  }

  function randomize() {
    setVibe(sample(VIBES).id);
    setLength(sample(LENGTHS).id);
    setWithEmoji(Math.random() > 0.25);
    setWithHashtags(Math.random() > 0.65);
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
  }

  async function downloadImage() {
    if (!previewRef.current) return;
    const node = previewRef.current;
    const dataUrl = await htmlToImage.toPng(node, {
      pixelRatio: 2,
      backgroundColor: "#0b1320",
      width: node.offsetWidth,
      height: node.offsetHeight,
    });
    const link = document.createElement("a");
    link.download = "shaktiflow-post.png";
    link.href = dataUrl;
    link.click();
  }

  useEffect(() => {
    runGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="container">
      <header style={{ marginBottom: 24 }}>
        <div className="row" style={{ alignItems: "baseline", justifyContent: "space-between" }}>
          <div>
            <h1 className="title">ShaktiFlow Motivator</h1>
            <p className="muted">Uplifting. Rooted. Disciplined. Yogic. Modern. Energetic.</p>
          </div>
          <span className="badge">by Sheryl</span>
        </div>
      </header>

      <section className="card" style={{ marginBottom: 16 }}>
        <div className="row" style={{ marginBottom: 12 }}>
          <label style={{ flex: 1, minWidth: 220 }}>
            <div className="muted" style={{ marginBottom: 6 }}>Vibe</div>
            <select
              className="select"
              value={vibe}
              onChange={(e) => setVibe(e.target.value)}
            >
              {VIBES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>

          <label style={{ flex: 1, minWidth: 220 }}>
            <div className="muted" style={{ marginBottom: 6 }}>Length</div>
            <select
              className="select"
              value={length}
              onChange={(e) => setLength(e.target.value)}
            >
              {LENGTHS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="row" style={{ marginBottom: 12 }}>
          <label className="row" style={{ alignItems: "center" }}>
            <input
              type="checkbox"
              checked={withEmoji}
              onChange={(e) => setWithEmoji(e.target.checked)}
              style={{ marginRight: 8 }}
            />
            Emojis
          </label>
          <label className="row" style={{ alignItems: "center" }}>
            <input
              type="checkbox"
              checked={withHashtags}
              onChange={(e) => setWithHashtags(e.target.checked)}
              style={{ marginRight: 8 }}
            />
            Hashtags
          </label>
        </div>

        <div className="row">
          <button className="btn accent" onClick={runGenerate}>Generate</button>
          <button className="btn secondary" onClick={randomize}>Randomize</button>
        </div>
      </section>

      <section className="card" style={{ marginBottom: 16 }}>
        <div
          ref={previewRef}
          className="preview"
          style={{
            minHeight: 160,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          {text || "Your motivation will appear here..."}
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn" onClick={copyText}>Copy Text</button>
          <button className="btn secondary" onClick={downloadImage}>Download Image</button>
        </div>
      </section>

      <footer className="muted" style={{ fontSize: 12 }}>
        Tip: Keep it short, keep it steady. Share to Telegram/WhatsApp/Arattai.
      </footer>
    </main>
  );
}

