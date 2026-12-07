// Layout audit, only when the render is started with inputProps {audit: true}.
// After each frame is drawn it measures every visible text and every character head and logs
// "AUDIT <json>" with: text/text overlaps, text over a head, and text cut by the frame edge.
import React, { useEffect } from "react";
import { continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";

const W = 1920;
const H = 1080;

type Box = { l: number; t: number; r: number; b: number; label: string };

const visible = (el: Element): number => {
  let o = 1;
  for (let e: Element | null = el; e && e.tagName.toLowerCase() !== "body"; e = e.parentElement) {
    const cs = getComputedStyle(e);
    if (cs.display === "none" || cs.visibility === "hidden") return 0;
    o *= Number(cs.opacity || 1);
  }
  return o;
};

const inter = (a: Box, b: Box) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
const area = (a: Box) => (a.r - a.l) * (a.b - a.t);

const measure = () => {
  const texts: Box[] = [];
  document.querySelectorAll("text").forEach((el) => {
    const label = (el.textContent || "").trim();
    if (!label || visible(el) < 0.35) return;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return;
    // the em box is taller than the glyphs: keep the ink band
    // captions and labels (screen space) are marked [o]; words painted in the set pan with the camera
    const o = el.closest("[data-overlay]") ? " [o]" : "";
    texts.push({ l: r.left, r: r.right, t: r.top + r.height * 0.22, b: r.bottom - r.height * 0.2, label: label + o });
  });
  const heads: Box[] = [];
  document.querySelectorAll("[data-head]").forEach((el) => {
    if (visible(el) < 0.35) return;
    const r = el.getBoundingClientRect();
    if (r.width < 30) return; // tiny portraits and far crowds
    heads.push({ l: r.left, r: r.right, t: r.top, b: r.bottom, label: "head" });
  });
  const issues: string[] = [];
  for (let i = 0; i < texts.length; i++) {
    const a = texts[i];
    for (let j = i + 1; j < texts.length; j++) {
      const b = texts[j];
      const x = inter(a, b);
      if (x > 0.04 * Math.min(area(a), area(b))) issues.push(`text/text: "${a.label}" x "${b.label}"`);
    }
    for (const h of heads) {
      if (inter(a, h) > 0.08 * area(a)) issues.push(`text/head: "${a.label}"`);
    }
    const onScreen = inter(a, { l: 0, t: 0, r: W, b: H, label: "" });
    if (onScreen > 0 && onScreen < 0.98 * area(a)) issues.push(`edge: "${a.label}"`);
  }
  return { issues, n: texts.length, heads: heads.length };
};

export const OverlapAudit: React.FC = () => {
  const frame = useCurrentFrame();
  const on = Boolean((getInputProps() as { audit?: boolean }).audit);
  useEffect(() => {
    if (!on) return;
    const h = delayRender("audit");
    requestAnimationFrame(() => {
      const m = measure();
      console.log("AUDIT " + JSON.stringify({ frame, ...m }));
      continueRender(h);
    });
  }, [frame, on]);
  return null;
};
