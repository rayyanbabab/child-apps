import React, { useRef, useState, useEffect } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonContent,
  IonIcon,
  IonAlert,
  useIonRouter
} from '@ionic/react';
import {
  arrowBackOutline,
  brushOutline,
  trashOutline,
  downloadOutline,
  refreshOutline,
  sparklesOutline,
  happyOutline
} from 'ionicons/icons';
import { motion } from 'framer-motion';
import KidNavbar from '../components/KidNavbar';
import { playPop, playSuccess } from '../utils/soundEffects';
import { recordMissionProgress } from '../utils/dailyMissions';
import './Coloring.css';

interface ColorOption {
  name: string;
  hex: string;
}

const colors: ColorOption[] = [
  { name: 'Merah', hex: '#FF5252' },
  { name: 'Oranye', hex: '#FFA726' },
  { name: 'Kuning', hex: '#FFEB3B' },
  { name: 'Hijau', hex: '#69F0AE' },
  { name: 'Biru', hex: '#64B5F6' },
  { name: 'Ungu', hex: '#BA68C8' },
  { name: 'Cokelat', hex: '#8D6E63' },
  { name: 'Hitam', hex: '#1c1c1c' }
];

const stamps = ['⭐', '🍎', '🌸', '🐾', '👑'];

interface TemplateOption {
  id: string;
  name: string;
  emoji: string;
}

const templates: TemplateOption[] = [
  { id: 'apple', name: 'Apel', emoji: '🍎' },
  { id: 'banana', name: 'Pisang', emoji: '🍌' },
  { id: 'cat', name: 'Kucing', emoji: '🐱' },
  { id: 'lion', name: 'Singa', emoji: '🦁' },
  { id: 'star', name: 'Bintang', emoji: '⭐' },
  { id: 'car', name: 'Mobil', emoji: '🚗' },
  { id: 'blank', name: 'Kosong', emoji: '📄' }
];

const brushSizes = [
  { id: 'small', label: 'Tipis', size: 8 },
  { id: 'medium', label: 'Sedang', size: 16 },
  { id: 'large', label: 'Jumbo', size: 28 }
];

const Coloring: React.FC = () => {
  const router = useIonRouter();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);

  const [activeTool, setActiveTool] = useState<'brush' | 'eraser' | 'stamp'>('brush');
  const [currentColor, setCurrentColor] = useState('#FF5252');
  const [brushSize, setBrushSize] = useState(16);
  const [activeStamp, setActiveStamp] = useState('⭐');
  const [activeTemplate, setActiveTemplate] = useState('apple');

  const [isDrawing, setIsDrawing] = useState(false);
  const [undoStack, setUndoStack] = useState<ImageData[]>([]);
  const [showClearAlert, setShowClearAlert] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    if (!canvas || !overlay) return;

    const ctx = canvas.getContext('2d');
    const overlayCtx = overlay.getContext('2d');
    if (!ctx || !overlayCtx) return;

    // Set high-DPI canvas size
    const width = 340;
    const height = 360;
    canvas.width = width;
    canvas.height = height;
    overlay.width = width;
    overlay.height = height;

    // Fill background with pure white
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Save initial state for undo
    setUndoStack([ctx.getImageData(0, 0, width, height)]);

    drawTemplate(activeTemplate, overlayCtx, width, height);
  }, [activeTemplate]);

  // Draw Line-Art Templates
  const drawTemplate = (templateId: string, ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);
    if (templateId === 'blank') return;

    ctx.save();
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const cx = width / 2;
    const cy = height / 2;

    if (templateId === 'apple') {
      // Apple body
      ctx.beginPath();
      ctx.arc(cx - 30, cy + 10, 60, 0, Math.PI * 2);
      ctx.arc(cx + 30, cy + 10, 60, 0, Math.PI * 2);
      ctx.stroke();

      // Stem & leaf
      ctx.beginPath();
      ctx.moveTo(cx, cy - 45);
      ctx.quadraticCurveTo(cx + 10, cy - 80, cx + 20, cy - 85);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx + 35, cy - 75, 20, 10, Math.PI / 4, 0, Math.PI * 2);
      ctx.stroke();
    } else if (templateId === 'banana') {
      // Banana curve
      ctx.beginPath();
      ctx.moveTo(cx - 70, cy - 60);
      ctx.quadraticCurveTo(cx - 90, cy + 50, cx + 50, cy + 70);
      ctx.quadraticCurveTo(cx - 20, cy + 30, cx - 70, cy - 60);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 50, cy - 50);
      ctx.quadraticCurveTo(cx - 70, cy + 40, cx + 55, cy + 60);
      ctx.quadraticCurveTo(cx - 10, cy + 20, cx - 50, cy - 50);
      ctx.stroke();
    } else if (templateId === 'star') {
      // Star shape
      const spikes = 5;
      const outerRadius = 80;
      const innerRadius = 38;
      let rot = (Math.PI / 2) * 3;
      const step = Math.PI / spikes;

      ctx.beginPath();
      ctx.moveTo(cx, cy - outerRadius);
      for (let i = 0; i < spikes; i++) {
        let x = cx + Math.cos(rot) * outerRadius;
        let y = cy + Math.sin(rot) * outerRadius;
        ctx.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        ctx.lineTo(x, y);
        rot += step;
      }
      ctx.lineTo(cx, cy - outerRadius);
      ctx.closePath();
      ctx.stroke();

      // Friendly smile inside star
      ctx.beginPath();
      ctx.arc(cx - 20, cy - 5, 5, 0, Math.PI * 2);
      ctx.arc(cx + 20, cy - 5, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#1c1c1c';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy + 10, 16, 0, Math.PI);
      ctx.stroke();
    } else if (templateId === 'cat') {
      // Cat face
      ctx.beginPath();
      ctx.arc(cx, cy + 10, 65, 0, Math.PI * 2);
      ctx.stroke();

      // Ears
      ctx.beginPath();
      ctx.moveTo(cx - 50, cy - 35);
      ctx.lineTo(cx - 65, cy - 85);
      ctx.lineTo(cx - 20, cy - 50);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx + 50, cy - 35);
      ctx.lineTo(cx + 65, cy - 85);
      ctx.lineTo(cx + 20, cy - 50);
      ctx.stroke();

      // Eyes & nose
      ctx.beginPath();
      ctx.arc(cx - 24, cy, 6, 0, Math.PI * 2);
      ctx.arc(cx + 24, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#1c1c1c';
      ctx.fill();

      // Whiskers
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy + 15);
      ctx.lineTo(cx - 70, cy + 10);
      ctx.moveTo(cx - 30, cy + 25);
      ctx.lineTo(cx - 70, cy + 30);

      ctx.moveTo(cx + 30, cy + 15);
      ctx.lineTo(cx + 70, cy + 10);
      ctx.moveTo(cx + 30, cy + 25);
      ctx.lineTo(cx + 70, cy + 30);
      ctx.stroke();
    } else if (templateId === 'lion') {
      // Lion mane
      ctx.beginPath();
      ctx.arc(cx, cy, 80, 0, Math.PI * 2);
      ctx.stroke();

      // Lion face
      ctx.beginPath();
      ctx.arc(cx, cy, 50, 0, Math.PI * 2);
      ctx.stroke();

      // Eyes & snout
      ctx.beginPath();
      ctx.arc(cx - 18, cy - 10, 5, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 10, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#1c1c1c';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy + 12, 12, 0, Math.PI);
      ctx.stroke();
    } else if (templateId === 'car') {
      // Car roof
      ctx.beginPath();
      ctx.moveTo(cx - 60, cy);
      ctx.lineTo(cx - 30, cy - 40);
      ctx.lineTo(cx + 30, cy - 40);
      ctx.lineTo(cx + 60, cy);
      ctx.lineTo(cx + 80, cy);
      ctx.lineTo(cx + 80, cy + 35);
      ctx.lineTo(cx - 80, cy + 35);
      ctx.lineTo(cx - 80, cy);
      ctx.closePath();
      ctx.stroke();

      // Wheels
      ctx.beginPath();
      ctx.arc(cx - 45, cy + 35, 18, 0, Math.PI * 2);
      ctx.arc(cx + 45, cy + 35, 18, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  };

  // Drawing event handlers
  const saveStateForUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setUndoStack((prev) => [...prev.slice(-15), snapshot]);
  };

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    saveStateForUndo();
    const coords = getCanvasCoords(e);

    if (activeTool === 'stamp') {
      ctx.font = '36px "Segoe UI Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activeStamp, coords.x, coords.y);
      return;
    }

    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushSize;
    ctx.strokeStyle = activeTool === 'eraser' ? '#ffffff' : currentColor;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || activeTool === 'stamp') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCanvasCoords(e);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const handleUndo = () => {
    if (undoStack.length <= 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newStack = [...undoStack];
    newStack.pop(); // Remove current
    const previous = newStack[newStack.length - 1];
    ctx.putImageData(previous, 0, 0);
    setUndoStack(newStack);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    playPop();
    saveStateForUndo();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    if (!canvas || !overlay) return;

    // Create an export canvas combining both
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const exportCtx = exportCanvas.getContext('2d');
    if (!exportCtx) return;

    exportCtx.drawImage(canvas, 0, 0);
    exportCtx.drawImage(overlay, 0, 0);

    const dataUrl = exportCanvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `Tadika-Karya-Mewarnai-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();

    playSuccess();
    recordMissionProgress(localStorage.getItem('Tadika_currentUser'), 'creative', 1);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 2500);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border app-header-v2">
        <IonToolbar className="app-toolbar-v2">
          <div className="header-container-v2">
            <div className="header-left">
              <motion.button
                type="button"
                className="back-btn-bubbly"
                whileTap={{ scale: 0.9 }}
                onClick={() => router.push('/home', 'root', 'replace')}
                aria-label="Kembali ke Beranda"
              >
                <IonIcon icon={arrowBackOutline} />
              </motion.button>
              <div className="brand-info-v2">
                <h1 className="coloring-header-title">Lembah Mewarnai</h1>
                <span className="coloring-header-sub">Kuas & Krayon Ajaib</span>
              </div>
            </div>

            <div className="header-right">
              <motion.button
                type="button"
                className="action-pill-btn undo-btn"
                whileTap={{ scale: 0.9 }}
                onClick={handleUndo}
                aria-label="Batalkan"
                disabled={undoStack.length <= 1}
              >
                <IonIcon icon={refreshOutline} />
                <span>Undo</span>
              </motion.button>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="coloring-content">
        <div className="coloring-page-wrapper">
          {/* Template Selector Bar */}
          <div className="template-scroll-bar">
            {templates.map((tpl) => (
              <motion.button
                key={tpl.id}
                type="button"
                className={`template-chip ${activeTemplate === tpl.id ? 'active' : ''}`}
                whileTap={{ scale: 0.92 }}
                onClick={() => setActiveTemplate(tpl.id)}
              >
                <span className="template-emoji">{tpl.emoji}</span>
                <span className="template-name">{tpl.name}</span>
              </motion.button>
            ))}
          </div>

          {/* Dual-Layer Canvas Container */}
          <div className="canvas-frame-outer">
            <div className="canvas-frame-inner">
              <canvas
                ref={canvasRef}
                className="drawing-canvas-layer"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
              />
              <canvas
                ref={overlayRef}
                className="overlay-template-layer"
              />
            </div>
          </div>

          {/* Color Palette Bar */}
          <div className="palette-section">
            <span className="section-label">PILIH WARNA:</span>
            <div className="palette-grid">
              {colors.map((c) => (
                <motion.button
                  key={c.name}
                  type="button"
                  className={`color-bubble ${currentColor === c.hex && activeTool === 'brush' ? 'selected' : ''}`}
                  style={{ backgroundColor: c.hex }}
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setCurrentColor(c.hex);
                    setActiveTool('brush');
                  }}
                  aria-label={`Warna ${c.name}`}
                >
                  {currentColor === c.hex && activeTool === 'brush' && (
                    <span className="color-check-dot">✓</span>
                  )}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Tool Options (Brush Sizes, Eraser, Stamps) */}
          <div className="tools-bar-row">
            {/* Brush Sizes */}
            <div className="tool-group">
              {brushSizes.map((b) => (
                <motion.button
                  key={b.id}
                  type="button"
                  className={`brush-size-btn ${brushSize === b.size && activeTool === 'brush' ? 'active' : ''}`}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setBrushSize(b.size);
                    setActiveTool('brush');
                  }}
                >
                  <div
                    className="size-dot"
                    style={{ width: b.size / 1.6, height: b.size / 1.6 }}
                  />
                  <span>{b.label}</span>
                </motion.button>
              ))}
            </div>

            {/* Eraser */}
            <motion.button
              type="button"
              className={`tool-eraser-btn ${activeTool === 'eraser' ? 'active' : ''}`}
              whileTap={{ scale: 0.9 }}
              onClick={() => setActiveTool('eraser')}
              aria-label="Penghapus"
            >
              🧹 <span>Hapus</span>
            </motion.button>
          </div>

          {/* Fun Stamps Bar */}
          <div className="stamps-section">
            <span className="section-label">CAP STIKER:</span>
            <div className="stamps-row">
              {stamps.map((st) => (
                <motion.button
                  key={st}
                  type="button"
                  className={`stamp-item-btn ${activeStamp === st && activeTool === 'stamp' ? 'active' : ''}`}
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setActiveStamp(st);
                    setActiveTool('stamp');
                  }}
                >
                  <span>{st}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Bottom Action Buttons */}
          <div className="canvas-action-row">
            <motion.button
              type="button"
              className="canvas-bottom-btn clear-btn"
              whileTap={{ scale: 0.94 }}
              onClick={() => setShowClearAlert(true)}
            >
              <IonIcon icon={trashOutline} />
              <span>Bersihkan</span>
            </motion.button>

            <motion.button
              type="button"
              className="canvas-bottom-btn save-btn"
              whileTap={{ scale: 0.94 }}
              onClick={handleSave}
            >
              <IonIcon icon={downloadOutline} />
              <span>Simpan Karya</span>
            </motion.button>
          </div>

          {/* Success Toast Banner */}
          {showSuccessToast && (
            <motion.div
              className="save-success-pill"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              🎉 Gambarmu berhasil disimpan ke galeri!
            </motion.div>
          )}
        </div>

        {/* Clear Canvas Confirmation */}
        <IonAlert
          isOpen={showClearAlert}
          onDidDismiss={() => setShowClearAlert(false)}
          header="Bersihkan Lembar?"
          message="Gambar yang sekarang akan dihapus untuk mulai lembar baru ya!"
          buttons={[
            { text: 'Jangan Dulu', role: 'cancel' },
            {
              text: 'Ya, Bersihkan!',
              handler: () => handleClear()
            }
          ]}
        />
      </IonContent>

      <KidNavbar activeTab="coloring" />
    </IonPage>
  );
};

export default Coloring;
