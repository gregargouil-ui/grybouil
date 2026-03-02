import React, { useState, useRef, useEffect, useCallback } from "react";

// ─── PALETTE ────────────────────────────────────────────────────────────────
const C = {
  bg0: "#080810",
  bg1: "#10101a",
  bg2: "#181828",
  bg3: "#1f1f32",
  border: "#2a2a44",
  accent: "#f59e0b",
  accentD: "#b45309",
  blue: "#4f8ef7",
  green: "#34d399",
  red: "#f87171",
  purple: "#a78bfa",
  text: "#e2e2f0",
  muted: "#5a5a78",
  dim: "#3a3a55",
};

// ─── INITIAL DATA ───────────────────────────────────────────────────────────
const makeFrame = (id: number) => ({
  id,
  label: `F${id}`,
  camera: { x: 0, y: 0, zoom: 1, rotation: 0 },
  elements: [],
  layerData: {},
});

const makeScene = (id: number, name: string) => ({
  id,
  name,
  frames: [makeFrame(1), makeFrame(2), makeFrame(3)],
  elements: [],
  thumbnail: null,
});

const makeEpisode = (id: number, title: string) => ({
  id,
  title,
  scenes: [makeScene(1, "Intro"), makeScene(2, "Acte I"), makeScene(3, "Climax")],
  palette: ["#f59e0b", "#4f8ef7", "#34d399", "#f87171", "#a78bfa"],
  notes: "",
});

const INITIAL_EPISODES = [
  makeEpisode(1, "Épisode 1 – L'Éveil"),
  makeEpisode(2, "Épisode 2 – Les Ombres"),
];

const INITIAL_LAYERS = [
  { id: 1, name: "Fond", visible: true, locked: false, opacity: 100, color: C.blue },
  { id: 2, name: "Décors", visible: true, locked: false, opacity: 100, color: C.green },
  { id: 3, name: "Personnages", visible: true, locked: false, opacity: 100, color: C.accent },
  { id: 4, name: "Effets", visible: true, locked: false, opacity: 80, color: C.purple },
];

// ─── UTILS ──────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 8);

// ─── ICON COMPONENTS ────────────────────────────────────────────────────────
const Icon = ({ d, size = 16, color = "currentColor", fill = "none" }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

// ─── SYNC PULSE ─────────────────────────────────────────────────────────────
function SyncPulse({ active }: { active: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: active ? C.green : C.muted }}>
      <div style={{
        width: 8, height: 8, borderRadius: "50%",
        background: active ? C.green : C.dim,
        boxShadow: active ? `0 0 8px ${C.green}` : "none",
        animation: active ? "pulse 1.2s infinite" : "none",
      }} />
      {active ? "SYNC ACTIF" : "HORS LIGNE"}
    </div>
  );
}

// ─── TOOLBAR BUTTON ─────────────────────────────────────────────────────────
function ToolBtn({ active, onClick, children, title, shortcut }: any) {
  return (
    <button
      title={`${title}${shortcut ? ` [${shortcut}]` : ""}`}
      onClick={onClick}
      style={{
        background: active ? C.accent : "transparent",
        border: `1px solid ${active ? C.accent : C.border}`,
        borderRadius: 6,
        padding: "6px 8px",
        cursor: "pointer",
        color: active ? C.bg0 : C.text,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.15s",
        minWidth: 34,
        minHeight: 34,
      }}
    >
      {children}
    </button>
  );
}

// ─── PANEL ──────────────────────────────────────────────────────────────────
function Panel({ title, children, style = {}, headerRight }: any) {
  return (
    <div style={{ background: C.bg1, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden", display: "flex", flexDirection: "column", ...style }}>
      <div style={{ padding: "8px 12px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", background: C.bg2 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: "monospace" }}>{title}</span>
        {headerRight}
      </div>
      <div style={{ flex: 1, overflow: "hidden" }}>{children}</div>
    </div>
  );
}

// ─── MAIN APP ───────────────────────────────────────────────────────────────
export default function AnimStudio({ onBack, deductCoins }: any) {
  const [view, setView] = useState("studio"); // "studio" | "cartography" | "preview"
  const [episodes, setEpisodes] = useState(INITIAL_EPISODES);
  const [activeEpId, setActiveEpId] = useState(1);
  const [activeSceneId, setActiveSceneId] = useState(1);
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const [layers, setLayers] = useState(INITIAL_LAYERS);
  const [activeLayerId, setActiveLayerId] = useState(3);
  const [tool, setTool] = useState("pencil");
  const [brushSize, setBrushSize] = useState(4);
  const [brushColor, setBrushColor] = useState(C.accent);
  const [syncActive, setSyncActive] = useState(true);
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1, rotation: 0 });
  const [cameraMode, setCameraMode] = useState(false);
  const [showLightPanel, setShowLightPanel] = useState(false);
  const [lighting, setLighting] = useState({ ambient: 70, intensity: 100, angle: 45, color: "#ffffff" } as any);
  const [playback, setPlayback] = useState(false);
  const [elementRegistry, setElementRegistry] = useState([
    { id: "e1", name: "Héros", layer: "Personnages", color: "#f59e0b", x: 512, y: 300, visible: true, sceneId: 1 },
    { id: "e2", name: "Arbre", layer: "Décors", color: "#34d399", x: 200, y: 400, visible: true, sceneId: 1 },
  ]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const lastPos = useRef<any>(null);
  const layerCanvases = useRef<any>({});
  const playbackTimer = useRef<any>(null);

  const activeEp = episodes.find(e => e.id === activeEpId);
  const activeScene = activeEp?.scenes.find(s => s.id === activeSceneId);
  const frames = activeScene?.frames || [];
  const activeFrame = frames[activeFrameIdx];

  // ── Canvas helpers ──────────────────────────────────────────────────────
  const getLayerCanvas = useCallback((layerId: number) => {
    const key = `${activeEpId}_${activeSceneId}_${activeFrameIdx}_${layerId}`;
    if (!layerCanvases.current[key]) {
      const c = document.createElement("canvas");
      c.width = 1024; c.height = 576;
      const ctx = c.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, c.width, c.height);
      layerCanvases.current[key] = c;
    }
    return layerCanvases.current[key];
  }, [activeEpId, activeSceneId, activeFrameIdx]);

  const compositeToMain = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Background
    ctx.fillStyle = "#0d0d1a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Grid
    ctx.strokeStyle = "#1a1a2e";
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke(); }
    for (let y = 0; y < canvas.height; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
    // Camera transform
    ctx.save();
    const cx = canvas.width / 2, cy = canvas.height / 2;
    ctx.translate(cx + camera.x, cy + camera.y);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.rotate((camera.rotation * Math.PI) / 180);
    ctx.translate(-cx, -cy);
    // Composite layers
    layers.forEach(layer => {
      if (!layer.visible) return;
      const lc = getLayerCanvas(layer.id);
      ctx.globalAlpha = layer.opacity / 100;
      ctx.drawImage(lc, 0, 0);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
    // Frame border
    ctx.strokeStyle = C.accent + "44";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
  }, [layers, camera, getLayerCanvas]);

  useEffect(() => { compositeToMain(); }, [compositeToMain, activeFrameIdx, activeSceneId, activeEpId]);

  // ── Drawing ─────────────────────────────────────────────────────────────
  const getCanvasPos = (e: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    // Inverse camera transform
    const cx = canvas.width / 2, cy = canvas.height / 2;
    let px = (e.clientX - rect.left) * scaleX;
    let py = (e.clientY - rect.top) * scaleY;
    px = (px - cx - camera.x) / camera.zoom + cx;
    py = (py - cy - camera.y) / camera.zoom + cy;
    return { x: px, y: py };
  };

  const startDraw = (e: any) => {
    if (cameraMode) return;
    isDrawing.current = true;
    const pos = getCanvasPos(e);
    lastPos.current = pos;
    const lc = getLayerCanvas(activeLayerId);
    const ctx = lc.getContext("2d");
    if (!ctx) return;
    if (tool === "fill") {
      ctx.fillStyle = brushColor;
      ctx.fillRect(0, 0, lc.width, lc.height);
      compositeToMain();
      return;
    }
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, brushSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = tool === "eraser" ? "rgba(0,0,0,0)" : brushColor;
    if (tool === "eraser") ctx.clearRect(pos.x - brushSize, pos.y - brushSize, brushSize * 2, brushSize * 2);
    else ctx.fill();
    compositeToMain();
  };

  const draw = (e: any) => {
    if (!isDrawing.current || cameraMode) return;
    const pos = getCanvasPos(e);
    const lc = getLayerCanvas(activeLayerId);
    const ctx = lc.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = brushSize * 3;
    } else {
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
    lastPos.current = pos;
    compositeToMain();
  };

  const endDraw = () => { isDrawing.current = false; lastPos.current = null; };

  // ── Camera drag ─────────────────────────────────────────────────────────
  const camDragStart = useRef<any>(null);
  const startCamDrag = (e: any) => { if (!cameraMode) return; camDragStart.current = { mx: e.clientX, my: e.clientY, cx: camera.x, cy: camera.y }; };
  const doCamDrag = (e: any) => {
    if (!cameraMode || !camDragStart.current) return;
    setCamera(c => ({ ...c, x: camDragStart.current.cx + e.clientX - camDragStart.current.mx, y: camDragStart.current.cy + e.clientY - camDragStart.current.my }));
  };
  const endCamDrag = () => { camDragStart.current = null; };

  const handleWheel = (e: any) => {
    e.preventDefault();
    setCamera(c => ({ ...c, zoom: Math.max(0.1, Math.min(5, c.zoom - e.deltaY * 0.001)) }));
  };

  // ── Playback ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (playback) {
      playbackTimer.current = setInterval(() => {
        setActiveFrameIdx(i => (i + 1) % frames.length);
      }, 100);
    } else clearInterval(playbackTimer.current);
    return () => clearInterval(playbackTimer.current);
  }, [playback, frames.length]);

  // ── Frame management ─────────────────────────────────────────────────────
  const addFrame = () => {
    setEpisodes((eps: any) => eps.map((ep: any) => ep.id !== activeEpId ? ep : {
      ...ep, scenes: ep.scenes.map((sc: any) => sc.id !== activeSceneId ? sc : {
        ...sc, frames: [...sc.frames, makeFrame(sc.frames.length + 1)]
      })
    }));
    if (syncActive) setSyncActive(s => { setTimeout(() => setSyncActive(true), 300); return false; });
  };

  const dupFrame = () => {
    if (!activeFrame) return;
    const newF = { ...makeFrame(frames.length + 1), camera: { ...activeFrame.camera } };
    setEpisodes((eps: any) => eps.map((ep: any) => ep.id !== activeEpId ? ep : {
      ...ep, scenes: ep.scenes.map((sc: any) => sc.id !== activeSceneId ? sc : {
        ...sc, frames: [...sc.frames, newF]
      })
    }));
  };

  const saveFrameCamera = () => {
    setEpisodes((eps: any) => eps.map((ep: any) => ep.id !== activeEpId ? ep : {
      ...ep, scenes: ep.scenes.map((sc: any) => sc.id !== activeSceneId ? sc : {
        ...sc, frames: sc.frames.map((f: any, i: number) => i !== activeFrameIdx ? f : { ...f, camera: { ...camera } })
      })
    }));
  };

  const loadFrameCamera = (frame: any) => {
    if (frame?.camera) setCamera({ ...frame.camera });
  };

  // ── Add element ───────────────────────────────────────────────────────────
  const addElement = () => {
    const names = ["Personnage", "Objet", "Décor", "Lumière", "FX"];
    const name = `${names[Math.floor(Math.random() * names.length)]} ${elementRegistry.length + 1}`;
    const colors = [C.accent, C.blue, C.green, C.purple, C.red];
    setElementRegistry(r => [...r, {
      id: uid(), name, layer: "Personnages",
      color: colors[Math.floor(Math.random() * colors.length)],
      x: Math.random() * 800 + 100, y: Math.random() * 400 + 50,
      visible: true, sceneId: activeSceneId
    }]);
  };

  const handleGenerateEpisode = () => {
    if (deductCoins && deductCoins(500, "Génération d'épisode complet par IA")) {
        alert("Génération en cours... (L'IA crée les plans, les drames, l'audio, et compile avec l'intro)");
    }
  };

  // ── Views ─────────────────────────────────────────────────────────────────

  const renderCartography = () => (
    <div style={{ padding: 20, height: "100%", overflow: "auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
        <h2 style={{ color: C.text, fontSize: 18, fontFamily: "monospace", margin: 0 }}>
          🗺 CARTOGRAPHIE — {activeEp?.title}
        </h2>
        <SyncPulse active={syncActive} />
      </div>
      {activeEp?.scenes.map(scene => (
        <div key={scene.id} style={{ marginBottom: 24 }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 10, marginBottom: 10,
            padding: "8px 12px", background: C.bg2, borderRadius: 6, border: `1px solid ${C.border}`,
            cursor: "pointer"
          }} onClick={() => { setActiveSceneId(scene.id); setView("studio"); }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.accent }} />
            <span style={{ color: C.text, fontWeight: 600, fontSize: 13 }}>{scene.name}</span>
            <span style={{ color: C.muted, fontSize: 11, fontFamily: "monospace" }}>{scene.frames.length} frames</span>
            <span style={{ marginLeft: "auto", color: C.blue, fontSize: 11 }}>
              {elementRegistry.filter(e => e.sceneId === scene.id).length} éléments
            </span>
          </div>
          <div style={{ display: "flex", gap: 6, paddingLeft: 20, flexWrap: "wrap" }}>
            {scene.frames.map((frame, fi) => (
              <div
                key={frame.id}
                onClick={() => { setActiveSceneId(scene.id); setActiveFrameIdx(fi); setView("studio"); loadFrameCamera(frame); }}
                style={{
                  width: 80, height: 50, background: C.bg3,
                  border: `1px solid ${activeSceneId === scene.id && activeFrameIdx === fi ? C.accent : C.border}`,
                  borderRadius: 4, cursor: "pointer", display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center", gap: 2,
                  transition: "border-color 0.2s",
                  boxShadow: activeSceneId === scene.id && activeFrameIdx === fi ? `0 0 8px ${C.accent}44` : "none",
                }}
              >
                <span style={{ fontSize: 10, color: C.muted, fontFamily: "monospace" }}>{frame.label}</span>
                <div style={{ fontSize: 9, color: C.dim }}>
                  z:{frame.camera.zoom.toFixed(1)} r:{frame.camera.rotation}°
                </div>
              </div>
            ))}
            <div
              onClick={() => { setActiveSceneId(scene.id); addFrame(); }}
              style={{
                width: 80, height: 50, background: "transparent",
                border: `1px dashed ${C.dim}`, borderRadius: 4, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 20,
              }}
            >+</div>
          </div>
        </div>
      ))}
      {/* Element registry */}
      <div style={{ marginTop: 30 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <span style={{ color: C.text, fontWeight: 600, fontSize: 14 }}>Registre des Éléments</span>
          <button onClick={addElement} style={{ padding: "3px 10px", background: C.accentD, border: "none", borderRadius: 4, color: C.text, fontSize: 11, cursor: "pointer" }}>+ Ajouter</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
          {elementRegistry.map(el => (
            <div key={el.id} style={{ padding: "10px 12px", background: C.bg2, border: `1px solid ${C.border}`, borderRadius: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: el.color }} />
                <span style={{ color: C.text, fontSize: 12, fontWeight: 600 }}>{el.name}</span>
              </div>
              <div style={{ fontSize: 10, color: C.muted, fontFamily: "monospace" }}>
                x:{Math.round(el.x)} y:{Math.round(el.y)} • {el.layer}
              </div>
              <div style={{ fontSize: 10, color: C.muted, fontFamily: "monospace" }}>
                Scène #{el.sceneId} • {el.visible ? "visible" : "masqué"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStudio = () => (
    <div style={{ display: "flex", flex: 1, overflow: "hidden", gap: 0 }}>
      {/* Left: Layers */}
      <div style={{ width: 190, background: C.bg1, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column" }}>
        <Panel title="Calques" style={{ flex: 1, border: "none", borderRadius: 0 }}
          headerRight={
            <button onClick={() => setLayers(l => [...l, { id: Date.now(), name: `Calque ${l.length + 1}`, visible: true, locked: false, opacity: 100, color: C.purple }])}
              style={{ background: "none", border: "none", color: C.accent, cursor: "pointer", fontSize: 16 }}>+</button>
          }>
          <div style={{ overflow: "auto", maxHeight: "100%" }}>
            {[...layers].reverse().map(layer => (
              <div key={layer.id}
                onClick={() => setActiveLayerId(layer.id)}
                style={{
                  padding: "8px 10px", cursor: "pointer", borderBottom: `1px solid ${C.border}`,
                  background: activeLayerId === layer.id ? C.bg3 : "transparent",
                  display: "flex", alignItems: "center", gap: 8,
                  borderLeft: activeLayerId === layer.id ? `2px solid ${C.accent}` : "2px solid transparent",
                }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: layer.color }} />
                <span style={{ color: C.text, fontSize: 12, flex: 1 }}>{layer.name}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); setLayers(ls => ls.map(l => l.id === layer.id ? { ...l, visible: !l.visible } : l)); compositeToMain(); }}
                  style={{ background: "none", border: "none", cursor: "pointer", color: layer.visible ? C.text : C.dim, fontSize: 14, padding: 0 }}
                >{layer.visible ? "👁" : "🚫"}</button>
              </div>
            ))}
          </div>
        </Panel>
        {/* Lighting */}
        <div style={{ borderTop: `1px solid ${C.border}` }}>
          <button
            onClick={() => setShowLightPanel(s => !s)}
            style={{ width: "100%", padding: "8px 12px", background: showLightPanel ? C.bg3 : "transparent", border: "none", cursor: "pointer", color: C.muted, fontSize: 11, textAlign: "left", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "0.1em" }}
          >💡 Éclairage {showLightPanel ? "▲" : "▼"}</button>
          {showLightPanel && (
            <div style={{ padding: "8px 12px", background: C.bg2, display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                ["Ambiance", "ambient", 0, 100],
                ["Intensité", "intensity", 0, 200],
                ["Angle", "angle", 0, 360],
              ].map(([label, key, min, max]) => (
                <div key={key}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ color: C.muted, fontSize: 10 }}>{label}</span>
                    <span style={{ color: C.accent, fontSize: 10, fontFamily: "monospace" }}>{lighting[key]}</span>
                  </div>
                  <input type="range" min={min} max={max} value={lighting[key]}
                    onChange={e => setLighting((l: any) => ({ ...l, [key]: +e.target.value }))}
                    style={{ width: "100%", accentColor: C.accent }} />
                </div>
              ))}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: C.muted, fontSize: 10 }}>Couleur</span>
                <input type="color" value={lighting.color} onChange={e => setLighting((l: any) => ({ ...l, color: e.target.value }))}
                  style={{ width: 30, height: 20, border: "none", background: "none", cursor: "pointer" }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center: Canvas */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", background: C.bg0 }}>
        {/* Toolbar */}
        <div style={{ padding: "6px 12px", borderBottom: `1px solid ${C.border}`, background: C.bg1, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          {[
            { key: "pencil", label: "✏️", title: "Crayon", shortcut: "P" },
            { key: "eraser", label: "🧹", title: "Gomme", shortcut: "E" },
            { key: "fill", label: "🪣", title: "Remplissage", shortcut: "F" },
          ].map(t => (
            <ToolBtn key={t.key} active={tool === t.key && !cameraMode} onClick={() => { setTool(t.key); setCameraMode(false); }} title={t.title} shortcut={t.shortcut}>
              {t.label}
            </ToolBtn>
          ))}
          <div style={{ width: 1, height: 28, background: C.border, margin: "0 4px" }} />
          <ToolBtn active={cameraMode} onClick={() => setCameraMode(c => !c)} title="Caméra" shortcut="C">🎬</ToolBtn>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: 8 }}>
            <span style={{ color: C.muted, fontSize: 11 }}>Taille:</span>
            <input type="range" min={1} max={50} value={brushSize} onChange={e => setBrushSize(+e.target.value)}
              style={{ width: 70, accentColor: C.accent }} />
            <span style={{ color: C.accent, fontSize: 11, fontFamily: "monospace", width: 24 }}>{brushSize}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: C.muted, fontSize: 11 }}>Couleur:</span>
            <input type="color" value={brushColor} onChange={e => setBrushColor(e.target.value)}
              style={{ width: 32, height: 28, border: "none", borderRadius: 4, cursor: "pointer" }} />
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
            <button onClick={handleGenerateEpisode}
              style={{ padding: "4px 10px", background: C.purple, border: "none", borderRadius: 5, color: C.bg0, fontSize: 11, cursor: "pointer", fontWeight: "bold" }}>✨ GÉNÉRER ÉPISODE (IA)</button>
            <button onClick={() => setCamera({ x: 0, y: 0, zoom: 1, rotation: 0 })}
              style={{ padding: "4px 10px", background: C.bg3, border: `1px solid ${C.border}`, borderRadius: 5, color: C.muted, fontSize: 11, cursor: "pointer" }}>Reset cam</button>
            <button onClick={saveFrameCamera}
              style={{ padding: "4px 10px", background: C.accentD, border: "none", borderRadius: 5, color: C.text, fontSize: 11, cursor: "pointer" }}>💾 Save cam</button>
          </div>
        </div>
        {/* Canvas area */}
        <div style={{ flex: 1, overflow: "hidden", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <canvas
            ref={canvasRef}
            width={1024} height={576}
            style={{ maxWidth: "100%", maxHeight: "100%", borderRadius: 4, boxShadow: `0 0 40px rgba(0,0,0,0.8)`, cursor: cameraMode ? "grab" : tool === "eraser" ? "cell" : "crosshair" }}
            onMouseDown={(e) => { startDraw(e); startCamDrag(e); }}
            onMouseMove={(e) => { draw(e); doCamDrag(e); }}
            onMouseUp={() => { endDraw(); endCamDrag(); }}
            onMouseLeave={() => { endDraw(); endCamDrag(); }}
            onWheel={handleWheel}
          />
          {/* Camera HUD */}
          <div style={{ position: "absolute", top: 24, right: 24, background: C.bg2 + "cc", borderRadius: 6, padding: "6px 10px", fontFamily: "monospace", fontSize: 11, color: C.muted, border: `1px solid ${C.border}`, backdropFilter: "blur(4px)", pointerEvents: "none" }}>
            <div style={{ color: C.accent, marginBottom: 4, fontWeight: 700 }}>📷 CAMÉRA</div>
            <div>X: <span style={{ color: C.text }}>{Math.round(camera.x)}</span></div>
            <div>Y: <span style={{ color: C.text }}>{Math.round(camera.y)}</span></div>
            <div>Zoom: <span style={{ color: C.text }}>{camera.zoom.toFixed(2)}x</span></div>
            <div>Rot: <span style={{ color: C.text }}>{camera.rotation}°</span></div>
          </div>
        </div>
        {/* Camera rotation slider */}
        {cameraMode && (
          <div style={{ padding: "6px 16px", background: C.bg1, borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ color: C.muted, fontSize: 11 }}>Rotation:</span>
            <input type="range" min={-180} max={180} value={camera.rotation}
              onChange={e => setCamera(c => ({ ...c, rotation: +e.target.value }))}
              style={{ flex: 1, accentColor: C.accent }} />
            <span style={{ color: C.accent, fontFamily: "monospace", fontSize: 11, width: 40 }}>{camera.rotation}°</span>
            <span style={{ color: C.muted, fontSize: 11 }}>Zoom:</span>
            <input type="range" min={10} max={500} value={Math.round(camera.zoom * 100)}
              onChange={e => setCamera(c => ({ ...c, zoom: Number(e.target.value) / 100 }))}
              style={{ flex: 1, accentColor: C.blue }} />
            <span style={{ color: C.blue, fontFamily: "monospace", fontSize: 11, width: 40 }}>{camera.zoom.toFixed(2)}x</span>
          </div>
        )}
        {/* Timeline */}
        <div style={{ background: C.bg1, borderTop: `1px solid ${C.border}`, padding: "8px 12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span style={{ color: C.muted, fontSize: 11, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "0.1em" }}>Timeline — {activeScene?.name}</span>
            <span style={{ color: C.accent, fontFamily: "monospace", fontSize: 11 }}>F{activeFrameIdx + 1}/{frames.length}</span>
            <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
              <button onClick={() => setActiveFrameIdx(Math.max(0, activeFrameIdx - 1))}
                style={{ padding: "3px 8px", background: C.bg3, border: `1px solid ${C.border}`, borderRadius: 4, color: C.text, cursor: "pointer", fontSize: 13 }}>⏮</button>
              <button onClick={() => setPlayback(p => !p)}
                style={{ padding: "3px 10px", background: playback ? C.red : C.green, border: "none", borderRadius: 4, color: C.bg0, cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
                {playback ? "⏸" : "▶"}</button>
              <button onClick={() => setActiveFrameIdx(Math.min(frames.length - 1, activeFrameIdx + 1))}
                style={{ padding: "3px 8px", background: C.bg3, border: `1px solid ${C.border}`, borderRadius: 4, color: C.text, cursor: "pointer", fontSize: 13 }}>⏭</button>
              <button onClick={addFrame}
                style={{ padding: "3px 8px", background: C.accentD, border: "none", borderRadius: 4, color: C.text, cursor: "pointer", fontSize: 11 }}>+ Frame</button>
              <button onClick={dupFrame}
                style={{ padding: "3px 8px", background: C.bg3, border: `1px solid ${C.border}`, borderRadius: 4, color: C.muted, cursor: "pointer", fontSize: 11 }}>Dupliquer</button>
            </div>
          </div>
          <div style={{ display: "flex", gap: 4, overflowX: "auto", paddingBottom: 4 }}>
            {frames.map((frame, fi) => (
              <div key={frame.id}
                onClick={() => { setActiveFrameIdx(fi); loadFrameCamera(frame); }}
                style={{
                  minWidth: 48, height: 36, background: fi === activeFrameIdx ? C.accent : C.bg3,
                  border: `1px solid ${fi === activeFrameIdx ? C.accent : C.border}`,
                  borderRadius: 4, cursor: "pointer", display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center", transition: "all 0.15s",
                  boxShadow: fi === activeFrameIdx ? `0 0 12px ${C.accent}66` : "none",
                }}>
                <span style={{ fontSize: 10, color: fi === activeFrameIdx ? C.bg0 : C.muted, fontFamily: "monospace" }}>{frame.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Properties */}
      <div style={{ width: 200, background: C.bg1, borderLeft: `1px solid ${C.border}`, display: "flex", flexDirection: "column", overflow: "auto" }}>
        <Panel title="Propriétés" style={{ border: "none", borderRadius: 0, flex: "none" }}>
          <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <div style={{ color: C.muted, fontSize: 10, marginBottom: 4, fontFamily: "monospace" }}>FRAME</div>
              <div style={{ color: C.accent, fontFamily: "monospace", fontSize: 12 }}>{activeFrame?.label || "—"}</div>
            </div>
            <div>
              <div style={{ color: C.muted, fontSize: 10, marginBottom: 4, fontFamily: "monospace" }}>SCÈNE</div>
              <div style={{ color: C.text, fontSize: 12 }}>{activeScene?.name}</div>
            </div>
            <div>
              <div style={{ color: C.muted, fontSize: 10, marginBottom: 4, fontFamily: "monospace" }}>ÉCLAIRAGE</div>
              <div style={{ color: C.text, fontSize: 11, fontFamily: "monospace" }}>
                <div>Amb: {lighting.ambient}%</div>
                <div>Int: {lighting.intensity}%</div>
                <div>Angle: {lighting.angle}°</div>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  Col: <span style={{ display: "inline-block", width: 12, height: 12, background: lighting.color, borderRadius: 2 }} />
                </div>
              </div>
            </div>
          </div>
        </Panel>
        <Panel title="Éléments Scène" style={{ border: "none", borderRadius: 0, borderTop: `1px solid ${C.border}`, flex: 1 }}
          headerRight={<button onClick={addElement} style={{ background: "none", border: "none", color: C.accent, cursor: "pointer", fontSize: 14 }}>+</button>}>
          <div style={{ overflow: "auto", maxHeight: 300 }}>
            {elementRegistry.filter(e => e.sceneId === activeSceneId).map(el => (
              <div key={el.id} style={{ padding: "8px 10px", borderBottom: `1px solid ${C.border}`, display: "flex", flexDirection: "column", gap: 3 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: el.color }} />
                  <span style={{ color: C.text, fontSize: 11 }}>{el.name}</span>
                </div>
                <div style={{ color: C.muted, fontSize: 10, fontFamily: "monospace" }}>
                  {Math.round(el.x)},{Math.round(el.y)}
                </div>
              </div>
            ))}
          </div>
        </Panel>
        {/* Palette */}
        <div style={{ padding: "10px 12px", borderTop: `1px solid ${C.border}` }}>
          <div style={{ color: C.muted, fontSize: 10, fontFamily: "monospace", marginBottom: 6, letterSpacing: "0.1em" }}>PALETTE ÉPISODE</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {activeEp?.palette.map((c, i) => (
              <div key={i} onClick={() => setBrushColor(c)}
                style={{ width: 24, height: 24, borderRadius: 4, background: c, cursor: "pointer", border: brushColor === c ? `2px solid ${C.text}` : "2px solid transparent", boxSizing: "border-box" }} />
            ))}
          </div>
        </div>
        {/* Audio Generator */}
        <div style={{ padding: "10px 12px", borderTop: `1px solid ${C.border}` }}>
          <div style={{ color: C.muted, fontSize: 10, fontFamily: "monospace", marginBottom: 6, letterSpacing: "0.1em" }}>GÉNÉRATEUR AUDIO</div>
          <button onClick={() => alert("Générateur audio ouvert. Personnalisez la voix avec la représentation visuelle du personnage.")} style={{ width: "100%", padding: "6px 10px", background: C.bg3, border: `1px solid ${C.border}`, borderRadius: 4, color: C.text, fontSize: 11, cursor: "pointer" }}>
            🎙️ Créer Voix
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{
      width: "100%", height: "100%", background: C.bg0, display: "flex", flexDirection: "column",
      fontFamily: "'Segoe UI', system-ui, sans-serif", color: C.text, userSelect: "none",
    }}>
      <style>{`
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.3; } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: ${C.bg1}; }
        ::-webkit-scrollbar-thumb { background: ${C.dim}; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: ${C.muted}; }
      `}</style>

      {/* TOP BAR */}
      <div style={{ height: 48, background: C.bg1, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 12, flexShrink: 0 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 20, padding: "0 8px 0 0" }}>←</button>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 16 }}>
          <div style={{ width: 28, height: 28, background: C.accent, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🎞</div>
          <span style={{ fontWeight: 800, fontSize: 14, color: C.text, letterSpacing: "0.05em" }}>GRYBOUIL</span>
          <span style={{ fontSize: 10, color: C.muted, fontFamily: "monospace" }}>STUDIO</span>
        </div>
        {/* View switcher */}
        {["studio", "cartography"].map(v => (
          <button key={v} onClick={() => setView(v)}
            style={{
              padding: "5px 14px", borderRadius: 5, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, letterSpacing: "0.05em",
              background: view === v ? C.accent : "transparent",
              color: view === v ? C.bg0 : C.muted,
              transition: "all 0.2s",
            }}>
            {v === "studio" ? "🎨 Studio" : "🗺 Cartographie"}
          </button>
        ))}
        <div style={{ width: 1, height: 24, background: C.border }} />
        {/* Episode selector */}
        <select value={activeEpId} onChange={e => setActiveEpId(+e.target.value)}
          style={{ background: C.bg3, border: `1px solid ${C.border}`, borderRadius: 5, color: C.text, padding: "4px 8px", fontSize: 12, cursor: "pointer" }}>
          {episodes.map(ep => <option key={ep.id} value={ep.id}>{ep.title}</option>)}
        </select>
        {view === "studio" && (
          <select value={activeSceneId} onChange={e => { setActiveSceneId(+e.target.value); setActiveFrameIdx(0); }}
            style={{ background: C.bg3, border: `1px solid ${C.border}`, borderRadius: 5, color: C.text, padding: "4px 8px", fontSize: 12, cursor: "pointer" }}>
            {activeEp?.scenes.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        )}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14 }}>
          <SyncPulse active={syncActive} />
          <button onClick={() => setSyncActive(s => !s)}
            style={{ padding: "4px 10px", background: syncActive ? C.green + "22" : C.dim, border: `1px solid ${syncActive ? C.green : C.border}`, borderRadius: 5, color: syncActive ? C.green : C.muted, fontSize: 11, cursor: "pointer" }}>
            {syncActive ? "⚡ Sync ON" : "💤 Sync OFF"}
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, overflow: "hidden", display: "flex" }}>
        {/* LEFT SIDEBAR: Episode/Scene tree */}
        <div style={{ width: 180, background: C.bg1, borderRight: `1px solid ${C.border}`, overflow: "auto", flexShrink: 0 }}>
          <div style={{ padding: "8px 12px", borderBottom: `1px solid ${C.border}`, background: C.bg2 }}>
            <span style={{ fontSize: 10, color: C.muted, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "0.12em" }}>Projet</span>
          </div>
          {episodes.map(ep => (
            <div key={ep.id}>
              <div
                onClick={() => { setActiveEpId(ep.id); }}
                style={{ padding: "8px 12px", cursor: "pointer", background: activeEpId === ep.id ? C.bg3 : "transparent", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: activeEpId === ep.id ? C.accent : C.text, fontSize: 12, fontWeight: 600, lineHeight: 1.3 }}>{ep.title}</span>
              </div>
              {activeEpId === ep.id && ep.scenes.map(scene => (
                <div key={scene.id}
                  onClick={() => { setActiveSceneId(scene.id); setActiveFrameIdx(0); if (view !== "studio") setView("studio"); }}
                  style={{
                    padding: "6px 12px 6px 24px", cursor: "pointer",
                    background: activeSceneId === scene.id ? C.bg3 : "transparent",
                    borderBottom: `1px solid ${C.border}`,
                    borderLeft: activeSceneId === scene.id ? `2px solid ${C.accent}` : "2px solid transparent",
                    display: "flex", alignItems: "center", gap: 6,
                  }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: activeSceneId === scene.id ? C.accent : C.dim }} />
                  <span style={{ color: activeSceneId === scene.id ? C.text : C.muted, fontSize: 11 }}>{scene.name}</span>
                  <span style={{ marginLeft: "auto", color: C.dim, fontSize: 10, fontFamily: "monospace" }}>{scene.frames.length}f</span>
                </div>
              ))}
            </div>
          ))}
          <div
            onClick={() => {
              const newEp = makeEpisode(episodes.length + 1, `Épisode ${episodes.length + 1}`);
              setEpisodes(e => [...e, newEp]);
              setActiveEpId(newEp.id);
            }}
            style={{ padding: "8px 12px", cursor: "pointer", color: C.muted, fontSize: 12, borderTop: `1px solid ${C.border}`, textAlign: "center" }}>
            + Épisode
          </div>
        </div>

        {/* MAIN VIEW */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {view === "studio" ? renderStudio() : renderCartography()}
        </div>
      </div>

      {/* STATUS BAR */}
      <div style={{ height: 24, background: C.bg2, borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 16, flexShrink: 0 }}>
        <span style={{ fontSize: 10, color: C.muted, fontFamily: "monospace" }}>
          {activeEp?.title} › {activeScene?.name} › F{activeFrameIdx + 1}
        </span>
        <span style={{ fontSize: 10, color: C.muted, fontFamily: "monospace" }}>
          Calque: <span style={{ color: C.accent }}>{layers.find(l => l.id === activeLayerId)?.name}</span>
        </span>
        <span style={{ fontSize: 10, color: C.muted, fontFamily: "monospace" }}>
          Outil: <span style={{ color: C.blue }}>{cameraMode ? "caméra" : tool}</span>
        </span>
        <span style={{ fontSize: 10, color: C.muted, fontFamily: "monospace" }}>
          Éléments: <span style={{ color: C.green }}>{elementRegistry.length}</span>
        </span>
        <span style={{ marginLeft: "auto", fontSize: 10, color: C.dim, fontFamily: "monospace" }}>1024×576 • {frames.length} frames • {layers.length} calques</span>
      </div>
    </div>
  );
}
