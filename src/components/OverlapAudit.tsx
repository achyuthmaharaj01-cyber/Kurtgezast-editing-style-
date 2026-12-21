// Layout audit, only when the render is started with inputProps {audit: true}.
// After each frame is drawn it measures every visible text and every character head and logs
// "AUDIT <json>" with: text/text overlaps, text over a head, and text cut by the frame edge.
// Text is measured as drawn: only the part its clip-paths let through, skipped when an opaque
// shape painted later covers it, and world text (not [o]) may cross the edge while the shot's
// camera moves (the shot marks itself data-cam-moving="1"). [data-audit-picture] wraps images
// of whole scenes (a recalled page), whose words and faces are not layout.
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

/** Screen box of the clip-path regions above `el` (intersected), or null when nothing clips it. */
const clipBox = (el: Element): Box | null => {
  let box: Box | null = null;
  for (let e: Element | null = el; e && e.tagName.toLowerCase() !== "body"; e = e.parentElement) {
    const ref = e.getAttribute("clip-path");
    const m = ref && ref.match(/url\(#([^)]+)\)/);
    if (!m) continue;
    const cp = document.getElementById(m[1]);
    const ctm = (e as unknown as SVGGraphicsElement).getScreenCTM?.();
    if (!cp || !ctm) continue;
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    cp.querySelectorAll("rect,circle,ellipse,path,polygon").forEach((shape) => {
      const bb = (shape as SVGGraphicsElement).getBBox();
      for (const [x, y] of [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]]) {
        const px = ctm.a * x + ctm.c * y + ctm.e, py = ctm.b * x + ctm.d * y + ctm.f;
        l = Math.min(l, px); r = Math.max(r, px); t = Math.min(t, py); b = Math.max(b, py);
      }
    });
    if (!isFinite(l)) continue;
    const c = { l, t, r, b, label: "" };
    box = box ? { l: Math.max(box.l, c.l), t: Math.max(box.t, c.t), r: Math.min(box.r, c.r), b: Math.min(box.b, c.b), label: "" } : c;
  }
  return box;
};


/** Whether an opaque shape painted after `el` lies over the point. Other text on top does not
 * count (text over text is the overlap the audit reports); screen-wide HTML washes are ignored. */
const hidden = (el: Element, x: number, y: number): boolean => {
  for (const e of document.elementsFromPoint(x, y)) {
    if (e === el || el.contains(e) || e.contains(el)) return false;
    if (!(e instanceof SVGGeometryElement)) continue;
    // painted later = the text precedes it in document order
    if (!(e.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)) return false;
    const cs = getComputedStyle(e);
    if (cs.fill !== "none" && Number(cs.fillOpacity || 1) >= 0.9 && visible(e) >= 0.9) return true;
  }
  return false;
};

/** Share of sample points in the box where an opaque shape painted after `el` covers it. */
const covered = (el: Element, bx: Box): number => {
  let hit = 0, n = 0;
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      const x = bx.l + ((i + 0.5) / 5) * (bx.r - bx.l), y = bx.t + ((j + 0.5) / 3) * (bx.b - bx.t);
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      n++;
      if (hidden(el, x, y)) hit++;
    }
  return n ? hit / n : 0;
};

/** Whether two texts' drawn areas really meet: some point of the box overlap hits both and
 * neither is hidden there under an opaque shape (hit testing honours clip-paths, so the two
 * halves of a torn word do not meet, nor does a header half-covered by the page torn off it). */
const meet = (ea: Element, eb: Element, a: Box, b: Box): boolean => {
  const l = Math.max(a.l, b.l), r = Math.min(a.r, b.r), t = Math.max(a.t, b.t), btm = Math.min(a.b, b.b);
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 4; j++) {
      const x = l + ((i + 0.5) / 8) * (r - l), y = t + ((j + 0.5) / 4) * (btm - t);
      const st = document.elementsFromPoint(x, y);
      if (st.some((e) => e === ea || ea.contains(e)) && st.some((e) => e === eb || eb.contains(e)) && !hidden(ea, x, y) && !hidden(eb, x, y)) return true;
    }
  return false;
};

const measure = () => {
  // hit-test everything while measuring (some overlays switch pointer events off)
  const force = document.createElement("style");
  force.textContent = "* { pointer-events: auto !important; }";
  document.head.appendChild(force);
  const texts: Box[] = [];
  const els: Element[] = [];
  document.querySelectorAll("text").forEach((el) => {
    const label = (el.textContent || "").trim();
    if (!label || visible(el) < 0.35) return;
    // embedded pictures (a recalled page, a photo of a scene) are images, not layout
    if (el.closest("[data-audit-picture]")) return;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return;
    // the em box is taller than the glyphs: keep the ink band
    // captions and labels (screen space) are marked [o]; words painted in the set pan with the camera
    const o = el.closest("[data-overlay]") ? " [o]" : "";
    let bx: Box = { l: r.left, r: r.right, t: r.top + r.height * 0.22, b: r.bottom - r.height * 0.2, label: label + o };
    // only the part a clip-path lets through is on screen (rolling digits, wipes, torn halves)
    const cb = clipBox(el);
    if (cb) {
      const vis = { l: Math.max(bx.l, cb.l), t: Math.max(bx.t, cb.t), r: Math.min(bx.r, cb.r), b: Math.max(Math.min(bx.b, cb.b), Math.max(bx.t, cb.t)), label: bx.label };
      if (vis.r - vis.l < 4 || vis.b - vis.t < 4 || area(vis) < 0.15 * area(bx)) return;
      bx = vis;
    }
    // text hidden under an opaque card or page painted on top of it
    if (covered(el, bx) > 0.6) return;
    // world text sliding past the frame edge while the camera moves is allowed
    (bx as Box & { moving?: boolean }).moving = !o && Boolean(el.closest("[data-cam-moving='1']"));
    texts.push(bx);
    els.push(el);
  });
  const heads: Box[] = [];
  document.querySelectorAll("[data-head]").forEach((el) => {
    if (visible(el) < 0.35 || el.closest("[data-audit-picture]")) return;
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
      if (x > 0.04 * Math.min(area(a), area(b)) && meet(els[i], els[j], a, b)) issues.push(`text/text: "${a.label}" x "${b.label}"`);
    }
    for (const h of heads) {
      if (inter(a, h) > 0.08 * area(a)) issues.push(`text/head: "${a.label}"`);
    }
    const onScreen = inter(a, { l: 0, t: 0, r: W, b: H, label: "" });
    if (onScreen > 0 && onScreen < 0.98 * area(a) && !(a as Box & { moving?: boolean }).moving) issues.push(`edge: "${a.label}"`);
  }
  force.remove();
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
