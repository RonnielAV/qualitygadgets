import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BROCHURE_PALETTES,
  BROCHURE_TITLE_FONTS,
  DEFAULT_PHOTO_ADJUSTMENTS,
} from '../data/bridalBrochure';
import {
  BookOpen,
  FileDown,
  Move,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Check,
  Contrast,
  Sparkles,
} from 'lucide-react';

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

const SLOT_BOX_DIMS = {
  page1Bg: { w: 750, h: 545, defaultAspect: 864 / 1152 },
  page1Inset: { w: 258, h: 390, defaultAspect: 832 / 1248 },
  page2Bg: { w: 750, h: 545, defaultAspect: 2200 / 1467 },
  page2Inset: { w: 258, h: 420, defaultAspect: 832 / 1248 },
  page3Bg: { w: 750, h: 585, defaultAspect: 864 / 1152 },
  page3Inset: { w: 238, h: 360, defaultAspect: 832 / 1248 },
  page4Bg: { w: 750, h: 565, defaultAspect: 864 / 1152 },
};

const MIN_ZOOM = 0.4;
const MAX_ZOOM = 2.5;

export default function PreviewBridalBrochure({
  doc,
  brochureRef,
  activePage = 'all',
  setActivePage,
  onDownloadContinuousPdf,
  isExporting = false,
  editPhotosMode = false,
  setEditPhotosMode,
  onUpdatePhotoAdjustment,
  onResetPhotoAdjustment,
}) {
  const dragRef = useRef(null);
  const [draggingSlot, setDraggingSlot] = useState(null);
  const [imgAspects, setImgAspects] = useState({});

  const {
    brandName = 'ELIOTTE MUA',
    collectionYear = 'BRIDAL COLLECTION · 2027/2028',
    heroTagline = 'THE ART OF BRIDAL MAKEUP',
    paletteId = 'eliotte_stone',
    titleFontId = 'cormorant',
    showSignatureLogo = true,
    page2EditorialBw = false,
    contactPhone = '(849) 220-9464',
    contactEmail = 'eliottecasimiro129@gmail.com',
    contactInstagram = '@ELIOTTEMUA',
    images = {},
    photoAdjustments = {},
    collections = [],
    individualRatesTitle = 'TARIFAS INDIVIDUALES & SERVICIOS ADICIONALES',
    individualRates = [],
    travelRatesTitle = 'VIÁTICOS ORIENTATIVOS POR DESTINO',
    travelRates = [],
    travelRatesNote = 'Otros destinos: Sujeto a cotización personalizada.',
    conditionsTitle = 'CONDICIONES DE CONTRATACIÓN',
    conditions = [],
  } = doc || {};

  const palette = BROCHURE_PALETTES.find((p) => p.id === paletteId) || BROCHURE_PALETTES[0];
  const titleFontObj = BROCHURE_TITLE_FONTS.find((f) => f.id === titleFontId) || BROCHURE_TITLE_FONTS[0];
  const serifFont = titleFontObj.family;
  const sansFont = "'Montserrat', 'Helvetica Neue', Arial, sans-serif";

  const col1 = collections[0] || { items: [], prices: [] };
  const col2 = collections[1] || { items: [], prices: [] };
  const col3 = collections[2] || { items: [], prices: [] };

  const withRemasterVersion = (url, fallback) => {
    const src = url || fallback;
    if (src.startsWith('./assets/brochure/') && !src.includes('?v=2')) {
      return `${src}?v=2`;
    }
    return src;
  };

  const img1Bg = withRemasterVersion(images.page1Bg, './assets/brochure/page1-bg.jpg?v=2');
  const img1Inset = withRemasterVersion(images.page1Inset, './assets/brochure/page1-inset.jpg?v=2');
  const img2Bg = withRemasterVersion(images.page2Bg, './assets/brochure/page2-bg.jpg?v=2');
  const img2Inset = withRemasterVersion(images.page2Inset, './assets/brochure/page2-inset.jpg?v=2');
  const img3Bg = withRemasterVersion(images.page3Bg, './assets/brochure/page3-bg.jpg?v=2');
  const img3Inset = withRemasterVersion(images.page3Inset, './assets/brochure/page3-inset.jpg?v=2');
  const img4Bg = withRemasterVersion(images.page4Bg, './assets/brochure/page4-bg.jpg?v=2');

  const getAdj = (slotKey) => {
    const def = DEFAULT_PHOTO_ADJUSTMENTS[slotKey] || { posX: 50, posY: 50, zoom: 1, bw: false, edgeFade: 0 };
    const saved = photoAdjustments?.[slotKey] || {};
    const legacyBw = slotKey === 'page2Bg' ? !!page2EditorialBw : false;
    const zoom = typeof saved.zoom === 'number' ? saved.zoom : def.zoom;
    const isHeroBg = slotKey.endsWith('Bg');
    // If user hasn't manually set edgeFade yet and zoomed out a hero photo, softly feather edges automatically
    const resolvedEdgeFade =
      typeof saved.edgeFade === 'number'
        ? saved.edgeFade
        : isHeroBg && zoom < 0.99
          ? 24
          : def.edgeFade || 0;
    return {
      posX: typeof saved.posX === 'number' ? saved.posX : def.posX,
      posY: typeof saved.posY === 'number' ? saved.posY : def.posY,
      zoom,
      bw: typeof saved.bw === 'boolean' ? saved.bw : legacyBw,
      edgeFade: resolvedEdgeFade,
    };
  };

  const computePhotoRect = (slotKey) => {
    const box = SLOT_BOX_DIMS[slotKey] || { w: 750, h: 545, defaultAspect: 0.75 };
    const imgAspect = imgAspects[slotKey] || box.defaultAspect;
    const boxAspect = box.w / box.h;
    const { posX, posY, zoom, bw, edgeFade } = getAdj(slotKey);

    let baseW;
    let baseH;
    if (imgAspect < boxAspect) {
      // Portrait / taller than container: cover width at zoom=1
      baseW = box.w;
      baseH = box.w / imgAspect;
    } else {
      // Landscape / wider than container: cover height at zoom=1
      baseH = box.h;
      baseW = box.h * imgAspect;
    }

    const rW = baseW * zoom;
    const rH = baseH * zoom;
    const left = (box.w - rW) * (posX / 100);
    const top = (box.h - rH) * (posY / 100);

    return { cW: box.w, cH: box.h, rW, rH, left, top, bw, edgeFade };
  };

  // Renders the positioned image + optional feathered edge gradients anchored to the photo's exact edges
  const renderPositionedPhoto = (slotKey, src, alt) => {
    const { cW, cH, rW, rH, left, top, bw, edgeFade } = computePhotoRect(slotKey);
    const fadePct = clamp(edgeFade || 0, 0, 45);
    const fadePxX = Math.round(rW * (fadePct / 100));
    const fadePxY = Math.round(rH * (fadePct / 100));

    // Only apply top/bottom inner edge fade when the image edge itself is visible inside the container
    const showTopFade = fadePct > 0 && top > 1;
    const showBottomFade = fadePct > 0 && top + rH < cH - 1;
    const showSideFades = fadePct > 0;

    const transitionStyle =
      draggingSlot === slotKey
        ? 'none'
        : 'width 100ms ease-out, height 100ms ease-out, left 100ms ease-out, top 100ms ease-out';

    return (
      <div
        className="pointer-events-none"
        style={{
          position: 'absolute',
          width: `${rW}px`,
          height: `${rH}px`,
          left: `${left}px`,
          top: `${top}px`,
          transition: transitionStyle,
        }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          onLoad={(e) => handleImgLoad(slotKey, e)}
          className="w-full h-full block pointer-events-none"
          style={{
            maxWidth: 'none',
            maxHeight: 'none',
            filter: bw ? 'grayscale(100%) contrast(1.06) brightness(0.98)' : 'none',
            transition: 'filter 150ms ease',
          }}
        />

        {/* Soft Left & Right Side Feathering into Canvas Color */}
        {showSideFades && fadePxX > 2 && (
          <>
            <div
              className="pointer-events-none"
              style={{
                position: 'absolute',
                top: '-1px',
                bottom: '-1px',
                left: '-1px',
                width: `${fadePxX}px`,
                background: `linear-gradient(to right, rgba(${palette.canvasBgRgb}, 1) 0%, rgba(${palette.canvasBgRgb}, 0.82) 26%, rgba(${palette.canvasBgRgb}, 0.36) 62%, rgba(${palette.canvasBgRgb}, 0) 100%)`,
              }}
            />
            <div
              className="pointer-events-none"
              style={{
                position: 'absolute',
                top: '-1px',
                bottom: '-1px',
                right: '-1px',
                width: `${fadePxX}px`,
                background: `linear-gradient(to left, rgba(${palette.canvasBgRgb}, 1) 0%, rgba(${palette.canvasBgRgb}, 0.82) 26%, rgba(${palette.canvasBgRgb}, 0.36) 62%, rgba(${palette.canvasBgRgb}, 0) 100%)`,
              }}
            />
          </>
        )}

        {/* Soft Top/Bottom Feathering if image height shrinks inside container */}
        {showTopFade && fadePxY > 2 && (
          <div
            className="pointer-events-none"
            style={{
              position: 'absolute',
              left: '-1px',
              right: '-1px',
              top: '-1px',
              height: `${fadePxY}px`,
              background: `linear-gradient(to bottom, rgba(${palette.canvasBgRgb}, 1) 0%, rgba(${palette.canvasBgRgb}, 0.78) 32%, rgba(${palette.canvasBgRgb}, 0) 100%)`,
            }}
          />
        )}
        {showBottomFade && fadePxY > 2 && (
          <div
            className="pointer-events-none"
            style={{
              position: 'absolute',
              left: '-1px',
              right: '-1px',
              bottom: '-1px',
              height: `${fadePxY}px`,
              background: `linear-gradient(to top, rgba(${palette.canvasBgRgb}, 1) 0%, rgba(${palette.canvasBgRgb}, 0.78) 32%, rgba(${palette.canvasBgRgb}, 0) 100%)`,
            }}
          />
        )}
      </div>
    );
  };

  const handleImgLoad = (slotKey, e) => {
    const nw = e.currentTarget.naturalWidth;
    const nh = e.currentTarget.naturalHeight;
    if (nw > 0 && nh > 0) {
      const aspect = nw / nh;
      setImgAspects((prev) =>
        Math.abs((prev[slotKey] || 0) - aspect) > 0.005 ? { ...prev, [slotKey]: aspect } : prev
      );
    }
  };

  const handlePhotoPointerDown = (slotKey, e) => {
    if (!editPhotosMode || isExporting || !onUpdatePhotoAdjustment) return;
    if (e.target.closest('button')) return;
    e.preventDefault();
    e.stopPropagation();

    const rect = e.currentTarget.getBoundingClientRect();
    const adj = getAdj(slotKey);
    const { cW, cH, rW, rH } = computePhotoRect(slotKey);

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture isn't supported
    }

    dragRef.current = {
      slotKey,
      startX: e.clientX,
      startY: e.clientY,
      startPosX: adj.posX,
      startPosY: adj.posY,
      width: Math.max(rect.width, 120),
      height: Math.max(rect.height, 120),
      dirX: rW >= cW ? -1 : 1,
      dirY: rH >= cH ? -1 : 1,
    };
    setDraggingSlot(slotKey);
  };

  const handlePhotoPointerMove = (slotKey, e) => {
    const drag = dragRef.current;
    if (!drag || drag.slotKey !== slotKey || !onUpdatePhotoAdjustment) return;
    e.preventDefault();

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    const speedX = 120 / drag.width;
    const speedY = 120 / drag.height;

    const nextPosX = clamp(Math.round((drag.startPosX + drag.dirX * dx * speedX) * 10) / 10, 0, 100);
    const nextPosY = clamp(Math.round((drag.startPosY + drag.dirY * dy * speedY) * 10) / 10, 0, 100);

    onUpdatePhotoAdjustment(slotKey, { posX: nextPosX, posY: nextPosY });
  };

  const handlePhotoPointerUp = (slotKey, e) => {
    if (dragRef.current?.slotKey === slotKey) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      dragRef.current = null;
      setDraggingSlot(null);
    }
  };

  const adjustZoom = (slotKey, delta) => {
    if (!onUpdatePhotoAdjustment) return;
    const adj = getAdj(slotKey);
    const nextZoom = clamp(Math.round((adj.zoom + delta) * 100) / 100, MIN_ZOOM, MAX_ZOOM);
    const isHeroBg = slotKey.endsWith('Bg');
    const savedFade = photoAdjustments?.[slotKey]?.edgeFade;
    const patch = { zoom: nextZoom };
    // Auto-enable soft side feathering when shrinking a hero photo below 100% (if user hasn't manually set edgeFade)
    if (isHeroBg && nextZoom < 0.99 && typeof savedFade !== 'number') {
      patch.edgeFade = 24;
    }
    onUpdatePhotoAdjustment(slotKey, patch);
  };

  const toggleBw = (slotKey) => {
    if (!onUpdatePhotoAdjustment) return;
    const adj = getAdj(slotKey);
    onUpdatePhotoAdjustment(slotKey, { bw: !adj.bw });
  };

  const cycleEdgeFade = (slotKey) => {
    if (!onUpdatePhotoAdjustment) return;
    const adj = getAdj(slotKey);
    const cur = adj.edgeFade || 0;
    const next = cur === 0 ? 22 : cur < 34 ? 36 : 0;
    onUpdatePhotoAdjustment(slotKey, { edgeFade: next });
  };

  // Floating mini Zoom/B&W/Reset HUD rendered over photos ONLY while editPhotosMode is ON (never in export)
  const renderPhotoControlsHud = (slotKey, label, positionClass = 'bottom-3 left-3') => {
    const adj = getAdj(slotKey);
    const pct = Math.round(adj.zoom * 100);

    return (
      <div
        className={`no-print absolute ${positionClass} z-40 flex items-center gap-1 px-2 py-1 rounded-full bg-stone-950/88 backdrop-blur-md text-white shadow-lg border border-white/20 text-[10px] select-none pointer-events-auto`}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <Move className="w-3 h-3 text-stone-300 shrink-0" />
        <span className="font-semibold tracking-wide pr-0.5 hidden sm:inline whitespace-nowrap">
          {label}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            adjustZoom(slotKey, -0.1);
          }}
          disabled={adj.zoom <= MIN_ZOOM}
          className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/30 disabled:opacity-35 flex items-center justify-center transition-colors"
          title="Reducir tamaño (Zoom Out hasta 40%)"
        >
          <ZoomOut className="w-3 h-3" />
        </button>

        <span className="font-mono font-bold min-w-[32px] text-center text-[10px]">
          {pct}%
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            adjustZoom(slotKey, 0.1);
          }}
          disabled={adj.zoom >= MAX_ZOOM}
          className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/30 disabled:opacity-35 flex items-center justify-center transition-colors"
          title="Aumentar tamaño (Zoom In hasta 250%)"
        >
          <ZoomIn className="w-3 h-3" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleBw(slotKey);
          }}
          className={`px-1.5 h-5 rounded-full flex items-center gap-0.5 font-bold text-[9px] transition-colors ${
            adj.bw
              ? 'bg-white text-stone-950'
              : 'bg-white/15 hover:bg-white/30 text-white'
          }`}
          title={adj.bw ? 'Cambiar a Color' : 'Poner en Blanco y Negro'}
        >
          <Contrast className="w-2.5 h-2.5" />
          <span>B/N</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            cycleEdgeFade(slotKey);
          }}
          className={`px-1.5 h-5 rounded-full flex items-center gap-0.5 font-bold text-[9px] transition-colors whitespace-nowrap ${
            adj.edgeFade > 0
              ? 'bg-white text-stone-950'
              : 'bg-white/15 hover:bg-white/30 text-white'
          }`}
          title="Difuminar bordes laterales (0% → 22% → 36%)"
        >
          <Sparkles className="w-2.5 h-2.5" />
          <span>{adj.edgeFade > 0 ? `Dif ${adj.edgeFade}%` : 'Dif'}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onResetPhotoAdjustment?.(slotKey);
          }}
          className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center transition-colors"
          title="Restablecer encuadre predeterminado"
        >
          <RotateCcw className="w-2.5 h-2.5" />
        </button>
      </div>
    );
  };

  const getInteractiveProps = (slotKey, isInteractive) => {
    if (!isInteractive) return {};
    return {
      onPointerDown: (e) => handlePhotoPointerDown(slotKey, e),
      onPointerMove: (e) => handlePhotoPointerMove(slotKey, e),
      onPointerUp: (e) => handlePhotoPointerUp(slotKey, e),
      onPointerCancel: (e) => handlePhotoPointerUp(slotKey, e),
    };
  };

  const getInteractiveClass = (slotKey, isInteractive) => {
    if (!isInteractive) return '';
    const isDragging = draggingSlot === slotKey;
    return `touch-none ${
      isDragging ? 'cursor-grabbing ring-2 ring-inset ring-white/90' : 'cursor-grab hover:ring-2 hover:ring-inset hover:ring-white/80 ring-1 ring-inset ring-stone-900/35'
    }`;
  };

  const pagesMeta = [
    { id: 'all', label: 'Folleto Completo (4 Págs)' },
    { id: 'p1', label: '1. Signature Bride' },
    { id: 'p2', label: '2. Grand Bridal' },
    { id: 'p3', label: '3. Destination' },
    { id: 'p4', label: '4. Tarifas & Cond.' },
  ];

  const isContinuous = activePage === 'all';

  const basePageStyle = {
    width: '750px',
    minWidth: '750px',
    maxWidth: '750px',
    height: '1060px',
    minHeight: '1060px',
    boxSizing: 'border-box',
    backgroundColor: palette.canvasBg,
    color: palette.inkPrimary,
    fontFamily: sansFont,
  };

  // ================= PAGE 1: COVER + COLLECTION I =================
  const renderPage1 = (id, extraClass = '', isOffscreen = false) => {
    const isInteractive = !isOffscreen && editPhotosMode && !isExporting;
    return (
      <div
        id={id}
        className={`relative overflow-hidden flex flex-col justify-between select-none ${extraClass}`}
        style={basePageStyle}
      >
        {/* Top Hero Image */}
        <div
          className={`relative w-full h-[545px] shrink-0 overflow-hidden ${getInteractiveClass('page1Bg', isInteractive)}`}
          {...getInteractiveProps('page1Bg', isInteractive)}
        >
          {renderPositionedPhoto('page1Bg', img1Bg, 'Bridal Editorial')}

          {/* Subtle dark vignette strictly at the very top headroom for crisp white brand header */}
          <div
            className="absolute inset-x-0 top-0 h-28 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, rgba(15,15,14,0.62) 0%, rgba(15,15,14,0.22) 58%, rgba(15,15,14,0) 100%)',
            }}
          />

          {/* Smooth bottom fade strictly below chin/collar into canvas stone color */}
          <div
            className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
            style={{
              background: `linear-gradient(to bottom, rgba(${palette.canvasBgRgb}, 0) 0%, rgba(${palette.canvasBgRgb}, 0.55) 55%, rgba(${palette.canvasBgRgb}, 0.94) 84%, rgba(${palette.canvasBgRgb}, 1) 100%)`,
            }}
          />

          {/* Top Header Branding */}
          <div className="absolute top-6 inset-x-8 flex items-start justify-between z-10 pointer-events-none">
            <div>
              {showSignatureLogo && (
                <img
                  src="./assets/logos/logo-white-trans.png"
                  alt="Eliotte MUA"
                  className="h-14 w-auto object-contain opacity-95 drop-shadow"
                />
              )}
            </div>
            <div className="text-right text-white drop-shadow-sm">
              <h1
                className="text-[31px] font-light tracking-[0.14em] leading-none uppercase"
                style={{ fontFamily: serifFont }}
              >
                {brandName}
              </h1>
              <p className="text-[9.5px] tracking-[0.26em] uppercase mt-1.5 text-white/90 font-light">
                {collectionYear}
              </p>
              <div className="w-16 h-[1px] bg-white/75 ml-auto mt-2" />
            </div>
          </div>

          {/* Hero Editorial Divider Line */}
          <div className="absolute bottom-8 inset-x-10 flex items-center justify-center gap-3 z-10 pointer-events-none">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: palette.inkPrimary, opacity: 0.55 }}
            />
            <div
              className="flex-1 h-[0.75px]"
              style={{ backgroundColor: palette.inkPrimary, opacity: 0.35 }}
            />
            <span
              className="text-[11px] tracking-[0.26em] uppercase font-light px-2 whitespace-nowrap"
              style={{ color: palette.inkPrimary, opacity: 0.78 }}
            >
              {heroTagline}
            </span>
            <div
              className="flex-1 h-[0.75px]"
              style={{ backgroundColor: palette.inkPrimary, opacity: 0.35 }}
            />
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: palette.inkPrimary, opacity: 0.55 }}
            />
          </div>

          {isInteractive && renderPhotoControlsHud('page1Bg', 'Portada', 'bottom-14 left-4')}
        </div>

        {/* Collection I Content + Arch Inset Photo */}
        <div className="relative flex-1 px-9 pt-1 pb-5 flex flex-col justify-between z-10">
          <div className="flex items-start justify-between gap-5">
            {/* Left Text Column */}
            <div className="flex-1 text-center pt-1">
              <p
                className="text-[10.5px] tracking-[0.2em] uppercase font-light"
                style={{ color: palette.inkSecondary }}
              >
                {col1.kicker}
              </p>
              <h2
                className="text-[36px] leading-[1.06] tracking-[0.06em] uppercase font-normal mt-1"
                style={{ fontFamily: serifFont, color: palette.inkPrimary }}
              >
                {col1.title}
              </h2>
              <p
                className="text-[12px] tracking-[0.05em] font-light mt-1"
                style={{ color: palette.inkSecondary }}
              >
                {col1.subtitle}
              </p>

              {/* Hairline Divider */}
              <div
                className="w-[84%] h-[0.75px] mx-auto my-3.5"
                style={{ backgroundColor: palette.ruleColor, opacity: 0.75 }}
              />

              {/* Inclusions */}
              <ul className="space-y-1.5 px-1">
                {(col1.items || []).map((item, idx) => (
                  <li
                    key={idx}
                    className="text-[11px] leading-[1.48] font-light"
                    style={{ color: palette.inkPrimary }}
                  >
                    {item}
                  </li>
                ))}
              </ul>

              {/* Prices */}
              <div className="mt-4 space-y-1">
                {(col1.prices || []).map((pr, idx) => (
                  <p
                    key={pr.id || idx}
                    className="text-[11.5px] tracking-[0.06em] font-bold uppercase"
                    style={{ color: palette.inkPrice }}
                  >
                    <span>{pr.label} </span>
                    <span>{pr.value}</span>
                  </p>
                ))}
              </div>
            </div>

            {/* Right Arch / Dome Photo */}
            <div className="w-[260px] shrink-0 flex flex-col items-end -mt-4">
              <div
                className={`relative w-[258px] h-[390px] overflow-hidden shadow-md border border-white/30 ${getInteractiveClass('page1Inset', isInteractive)}`}
                style={{ borderRadius: '9999px 9999px 0 0' }}
                {...getInteractiveProps('page1Inset', isInteractive)}
              >
                {renderPositionedPhoto('page1Inset', img1Inset, 'The Signature Bride')}
                {isInteractive && renderPhotoControlsHud('page1Inset', 'Arco 1', 'bottom-2 left-1/2 -translate-x-1/2')}
              </div>
              {/* Decorative dot below right corner of arch */}
              <div className="mt-2 pr-1 flex items-center gap-2">
                <div
                  className="w-16 h-[0.75px]"
                  style={{ backgroundColor: palette.ruleColor, opacity: 0.7 }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: palette.dotColor }}
                />
              </div>
            </div>
          </div>

          {/* Bottom Footnote */}
          {col1.footnote && (
            <p
              className="text-[10px] leading-snug font-light text-center pt-2 px-4"
              style={{ color: palette.inkSecondary }}
            >
              {col1.footnote}
            </p>
          )}
        </div>
      </div>
    );
  };

  // ================= PAGE 2: HERO 2 + COLLECTION II =================
  const renderPage2 = (id, extraClass = '', isOffscreen = false) => {
    const isInteractive = !isOffscreen && editPhotosMode && !isExporting;
    return (
      <div
        id={id}
        className={`relative overflow-hidden flex flex-col justify-between select-none ${extraClass}`}
        style={basePageStyle}
      >
        {/* Top Hero Image 2 */}
        <div
          className={`relative w-full h-[545px] shrink-0 overflow-hidden ${getInteractiveClass('page2Bg', isInteractive)}`}
          {...getInteractiveProps('page2Bg', isInteractive)}
        >
          {renderPositionedPhoto('page2Bg', img2Bg, 'The Grand Bridal Makeup')}

          {/* Soft top fade into canvas stone color for seamless transition */}
          <div
            className="absolute inset-x-0 top-0 h-20 pointer-events-none"
            style={{
              background: `linear-gradient(to bottom, rgba(${palette.canvasBgRgb}, 1) 0%, rgba(${palette.canvasBgRgb}, 0.45) 48%, rgba(${palette.canvasBgRgb}, 0) 100%)`,
            }}
          />

          {/* Smooth bottom fade kept well below lips & brush into canvas stone color */}
          <div
            className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
            style={{
              background: `linear-gradient(to bottom, rgba(${palette.canvasBgRgb}, 0) 0%, rgba(${palette.canvasBgRgb}, 0.55) 55%, rgba(${palette.canvasBgRgb}, 0.94) 84%, rgba(${palette.canvasBgRgb}, 1) 100%)`,
            }}
          />

          {/* Delicate decorative line + dot right side above arch */}
          <div className="absolute bottom-6 right-9 w-[258px] flex items-center gap-2.5 z-10 pointer-events-none">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: palette.inkPrimary, opacity: 0.7 }}
            />
            <div
              className="flex-1 h-[0.75px]"
              style={{ backgroundColor: palette.inkPrimary, opacity: 0.45 }}
            />
          </div>

          {isInteractive && renderPhotoControlsHud('page2Bg', 'Fondo Pág 2', 'bottom-12 left-4')}
        </div>

        {/* Collection II Content + Arch Inset Photo */}
        <div className="relative flex-1 px-9 pt-1 pb-6 flex flex-col justify-between z-10">
          <div className="flex items-start justify-between gap-5">
            {/* Left Text Column */}
            <div className="flex-1 text-center pt-1">
              <p
                className="text-[10.5px] tracking-[0.2em] uppercase font-light"
                style={{ color: palette.inkSecondary }}
              >
                {col2.kicker}
              </p>
              <h2
                className="text-[38px] leading-[1.06] tracking-[0.06em] uppercase font-normal mt-1"
                style={{ fontFamily: serifFont, color: palette.inkPrimary }}
              >
                {col2.title}
              </h2>
              <p
                className="text-[12.5px] tracking-[0.04em] font-light mt-1"
                style={{ color: palette.inkSecondary }}
              >
                {col2.subtitle}
              </p>

              {/* Hairline Divider */}
              <div
                className="w-[82%] h-[0.75px] mx-auto my-4"
                style={{ backgroundColor: palette.ruleColor, opacity: 0.75 }}
              />

              {/* Inclusions */}
              <ul className="space-y-2 px-1">
                {(col2.items || []).map((item, idx) => (
                  <li
                    key={idx}
                    className="text-[11.5px] leading-[1.52] font-light"
                    style={{ color: palette.inkPrimary }}
                  >
                    {item}
                  </li>
                ))}
              </ul>

              {/* Bottom Hairline before prices */}
              <div
                className="w-[64%] h-[0.75px] mx-auto my-4"
                style={{ backgroundColor: palette.ruleColor, opacity: 0.5 }}
              />

              {/* Prices */}
              <div className="space-y-1">
                {(col2.prices || []).map((pr, idx) => (
                  <p
                    key={pr.id || idx}
                    className="text-[12px] tracking-[0.04em] font-bold"
                    style={{ color: palette.inkPrice }}
                  >
                    <span>{pr.label} </span>
                    <span>{pr.value}</span>
                  </p>
                ))}
              </div>
            </div>

            {/* Right Arch / Dome Photo */}
            <div className="w-[260px] shrink-0 flex flex-col items-end -mt-2">
              <div
                className={`relative w-[258px] h-[420px] overflow-hidden shadow-md border border-white/30 ${getInteractiveClass('page2Inset', isInteractive)}`}
                style={{ borderRadius: '9999px 9999px 0 0' }}
                {...getInteractiveProps('page2Inset', isInteractive)}
              >
                {renderPositionedPhoto('page2Inset', img2Inset, 'The Grand Bridal')}
                {isInteractive && renderPhotoControlsHud('page2Inset', 'Arco 2', 'bottom-2 left-1/2 -translate-x-1/2')}
              </div>
            </div>
          </div>

          {col2.footnote && (
            <p
              className="text-[10px] leading-snug font-light text-center pt-2 px-4"
              style={{ color: palette.inkSecondary }}
            >
              {col2.footnote}
            </p>
          )}
        </div>
      </div>
    );
  };

  // ================= PAGE 3: COLLECTION III (OVAL + FULL BLEED BACKGROUND) =================
  const renderPage3 = (id, extraClass = '', isOffscreen = false) => {
    const isInteractive = !isOffscreen && editPhotosMode && !isExporting;
    return (
      <div
        id={id}
        className={`relative overflow-hidden flex flex-col justify-between select-none ${extraClass}`}
        style={basePageStyle}
      >
        {/* Background Photo Covering Lower ~585px with extended teal wall headroom so tiara & face stay 100% crisp */}
        <div
          className={`absolute inset-x-0 bottom-0 h-[585px] overflow-hidden ${
            isInteractive ? `pointer-events-auto z-0 ${getInteractiveClass('page3Bg', true)}` : 'pointer-events-none'
          }`}
          {...getInteractiveProps('page3Bg', isInteractive)}
        >
          {renderPositionedPhoto('page3Bg', img3Bg, 'The Destination Bride')}
          {/* Seamless soft top fade confined strictly to the extended teal wall ABOVE the bride's tiara */}
          <div
            className="absolute inset-x-0 top-0 h-[115px] pointer-events-none"
            style={{
              background: `linear-gradient(to bottom, rgba(${palette.canvasBgRgb}, 1) 0%, rgba(${palette.canvasBgRgb}, 0.78) 38%, rgba(${palette.canvasBgRgb}, 0.25) 74%, rgba(${palette.canvasBgRgb}, 0) 100%)`,
            }}
          />
          {/* Gentle bottom scrim so transitions look cohesive */}
          <div
            className="absolute inset-x-0 bottom-0 h-20 pointer-events-none"
            style={{
              background: 'linear-gradient(to top, rgba(20,20,18,0.35) 0%, rgba(20,20,18,0) 100%)',
            }}
          />
          {isInteractive && renderPhotoControlsHud('page3Bg', 'Fondo Pág 3', 'bottom-4 left-4')}
        </div>

        {/* Top Editorial Layout: Oval Photo Left + Collection III Text Right */}
        <div className={`relative z-10 px-8 pt-6 flex items-start justify-between gap-5 ${isInteractive ? 'pointer-events-none' : ''}`}>
          {/* Left: Decorative Rule + Oval Portrait */}
          <div className="w-[242px] shrink-0 flex flex-col items-center">
            <div className="w-full flex items-center gap-2 mb-3.5 px-2">
              <div
                className="flex-1 h-[0.75px]"
                style={{ backgroundColor: palette.inkPrimary, opacity: 0.45 }}
              />
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: palette.inkPrimary }}
              />
            </div>

            <div
              className={`relative w-[238px] h-[360px] overflow-hidden shadow-xl border-2 border-white/50 ${
                isInteractive ? `pointer-events-auto z-20 ${getInteractiveClass('page3Inset', true)}` : ''
              }`}
              style={{ borderRadius: '50%' }}
              {...getInteractiveProps('page3Inset', isInteractive)}
            >
              {renderPositionedPhoto('page3Inset', img3Inset, 'Destination Bride Portrait')}
              {isInteractive && renderPhotoControlsHud('page3Inset', 'Óvalo', 'bottom-4 left-1/2 -translate-x-1/2')}
            </div>
          </div>

          {/* Right: Collection III Copy */}
          <div className="flex-1 text-center pt-3">
            <p
              className="text-[10.5px] tracking-[0.2em] uppercase font-light"
              style={{ color: palette.inkSecondary }}
            >
              {col3.kicker}
            </p>
            <h2
              className="text-[34px] leading-[1.06] tracking-[0.06em] uppercase font-normal mt-1"
              style={{ fontFamily: serifFont, color: palette.inkPrimary }}
            >
              {col3.title}
            </h2>
            <p
              className="text-[12px] tracking-[0.03em] font-light mt-1"
              style={{ color: palette.inkSecondary }}
            >
              {col3.subtitle}
            </p>

            {/* Hairline Divider */}
            <div
              className="w-[82%] h-[0.75px] mx-auto my-3"
              style={{ backgroundColor: palette.ruleColor, opacity: 0.75 }}
            />

            {/* Inclusions */}
            <ul className="space-y-1.5 px-1">
              {(col3.items || []).map((item, idx) => (
                <li
                  key={idx}
                  className="text-[11px] leading-[1.46] font-light"
                  style={{ color: palette.inkPrimary }}
                >
                  {item}
                </li>
              ))}
            </ul>

            {/* Hairline + Footnote */}
            {col3.footnote && (
              <div className="mt-3 pt-2.5 border-t border-black/15">
                <p
                  className="text-[9.5px] leading-snug font-normal px-2"
                  style={{ color: palette.inkSecondary }}
                >
                  {col3.footnote}
                </p>
              </div>
            )}

            {/* Price Right-Aligned Pill */}
            <div className="mt-3 flex justify-end">
              <div
                className="px-4 py-1.5 rounded-sm shadow-xs border border-black/10"
                style={{ backgroundColor: `rgba(${palette.canvasBgRgb}, 0.92)` }}
              >
                {(col3.prices || []).map((pr, idx) => (
                  <p
                    key={pr.id || idx}
                    className="text-[13px] tracking-[0.05em] font-bold"
                    style={{ color: palette.inkPrimary }}
                  >
                    <span>{pr.label} </span>
                    <span>{pr.value}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom subtle branding watermark over photo */}
        <div className="relative z-10 px-8 pb-5 flex items-end justify-end pointer-events-none">
          {showSignatureLogo && (
            <img
              src="./assets/logos/logo-white-trans.png"
              alt="Eliotte MUA"
              className="h-10 w-auto object-contain opacity-65 drop-shadow"
            />
          )}
        </div>
      </div>
    );
  };

  // ================= PAGE 4: RATES, TRAVEL FEES & CONDITIONS =================
  const renderPage4 = (id, extraClass = '', isOffscreen = false) => {
    const isInteractive = !isOffscreen && editPhotosMode && !isExporting;
    return (
      <div
        id={id}
        className={`relative overflow-hidden flex flex-col justify-between select-none ${extraClass}`}
        style={basePageStyle}
      >
        {/* Background Photo in Lower Showcase with extended curtain headroom so the bride's veiled profile sits 100% below the Conditions band */}
        <div
          className={`absolute inset-x-0 bottom-0 h-[565px] overflow-hidden ${
            isInteractive ? `pointer-events-auto z-0 ${getInteractiveClass('page4Bg', true)}` : 'pointer-events-none'
          }`}
          {...getInteractiveProps('page4Bg', isInteractive)}
        >
          {renderPositionedPhoto('page4Bg', img4Bg, 'Bridal Veil Portrait')}
          {/* Smooth top fade confined strictly to the extended champagne curtain behind the dark Conditions band */}
          <div
            className="absolute inset-x-0 top-0 h-[105px] pointer-events-none"
            style={{
              background: `linear-gradient(to bottom, rgba(${palette.canvasBgRgb}, 1) 0%, rgba(${palette.canvasBgRgb}, 0.65) 50%, rgba(${palette.canvasBgRgb}, 0) 100%)`,
            }}
          />
          {/* Soft dark gradient at very bottom for contact line */}
          <div
            className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
            style={{
              background: 'linear-gradient(to top, rgba(18,18,17,0.82) 0%, rgba(18,18,17,0.35) 55%, rgba(18,18,17,0) 100%)',
            }}
          />
          {isInteractive && renderPhotoControlsHud('page4Bg', 'Fondo Pág 4', 'bottom-16 left-4')}
        </div>

        {/* Top Accent Header Bar */}
        <div
          className={`relative z-10 w-full py-3.5 px-8 text-center shadow-xs shrink-0 ${isInteractive ? 'pointer-events-none' : ''}`}
          style={{ backgroundColor: palette.accentBar }}
        >
          <h2
            className="text-[20px] text-white font-light tracking-[0.13em] uppercase leading-tight"
            style={{ fontFamily: serifFont }}
          >
            {individualRatesTitle}
          </h2>
        </div>

        {/* Upper Rates & Travel Fees Tables */}
        <div className={`relative z-10 px-14 pt-5 pb-4 shrink-0 ${isInteractive ? 'pointer-events-none' : ''}`}>
          {/* Individual Rates */}
          <div className="max-w-[560px] w-full mx-auto">
            <div
              className="w-full h-[0.75px] mb-3.5"
              style={{ backgroundColor: palette.inkPrimary, opacity: 0.4 }}
            />
            <div className="space-y-2">
              {individualRates.map((rate, idx) => (
                <div
                  key={rate.id || idx}
                  className="flex items-baseline justify-between gap-4 text-[12.5px]"
                  style={{ color: palette.inkPrimary }}
                >
                  <span className="font-light tracking-[0.01em]">{rate.label}</span>
                  <span className="font-bold tracking-[0.04em] shrink-0 tabular-nums">
                    {rate.price}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Travel Fees by Destination */}
          <div className="max-w-[560px] w-full mx-auto mt-5">
            <h3
              className="text-[22px] font-normal tracking-[0.1em] uppercase text-center leading-tight"
              style={{ fontFamily: serifFont, color: palette.inkPrimary }}
            >
              {travelRatesTitle}
            </h3>
            <div
              className="w-full h-[0.75px] mt-2 mb-3.5"
              style={{ backgroundColor: palette.inkPrimary, opacity: 0.4 }}
            />

            <div className="space-y-2">
              {travelRates.map((tr, idx) => (
                <div
                  key={tr.id || idx}
                  className="flex items-baseline justify-between gap-4 text-[12.5px]"
                  style={{ color: palette.inkPrimary }}
                >
                  <span className="font-light tracking-[0.01em]">{tr.destination}</span>
                  <span className="font-bold tracking-[0.04em] shrink-0 tabular-nums">
                    {tr.price}
                  </span>
                </div>
              ))}
            </div>

            {travelRatesNote && (
              <p
                className="text-[11px] font-light mt-2.5"
                style={{ color: palette.inkPrimary }}
              >
                {travelRatesNote}
              </p>
            )}
          </div>
        </div>

        {/* Translucent Dark Band: Condiciones de Contratación */}
        <div
          className={`relative z-10 w-full px-10 py-5 text-white text-center shrink-0 ${isInteractive ? 'pointer-events-none' : ''}`}
          style={{ backgroundColor: palette.darkBand }}
        >
          <h3
            className="text-[20px] font-light tracking-[0.14em] uppercase"
            style={{ fontFamily: serifFont }}
          >
            {conditionsTitle}
          </h3>

          {/* Centered Hairline + White Dot */}
          <div className="flex items-center justify-center gap-3 max-w-[440px] mx-auto mt-1.5 mb-3">
            <div className="flex-1 h-[0.75px] bg-white/55" />
            <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
            <div className="flex-1 h-[0.75px] bg-white/55" />
          </div>

          <ul className="space-y-1.5 max-w-[650px] mx-auto">
            {conditions.map((cond, idx) => (
              <li
                key={idx}
                className="text-[10.5px] leading-[1.5] font-light italic text-white/95"
              >
                - {cond}
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Open Portrait Window + Minimal Contact Bar */}
        <div className="relative z-10 flex-1 flex items-end justify-between px-8 pb-5 text-white pointer-events-none">
          <div className="flex items-center space-x-3">
            {showSignatureLogo && (
              <img
                src="./assets/logos/logo-white-trans.png"
                alt="Eliotte MUA"
                className="h-11 w-auto object-contain opacity-95 drop-shadow"
              />
            )}
          </div>
          <div className="text-right text-[10.5px] tracking-[0.14em] uppercase font-light text-white/95 drop-shadow-sm space-y-0.5">
            <p className="font-semibold tracking-[0.18em]">{contactInstagram}</p>
            <p>
              {contactPhone} &nbsp;·&nbsp; <span className="lowercase tracking-[0.06em]">{contactEmail}</span>
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center w-full space-y-3">
      {/* Top Interactive Page Selector, Photo Framing Mode & Continuous PDF Export Bar */}
      <div className="no-print w-full max-w-[750px] bg-white rounded-xl border border-stone-200 p-2 shadow-xs space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-stone-800 px-1">
            <BookOpen className="w-3.5 h-3.5 text-stone-700" />
            <span>Bridal Brochure 2027/2028</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {setEditPhotosMode && (
              <button
                type="button"
                onClick={() => setEditPhotosMode((prev) => !prev)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center space-x-1.5 border ${
                  editPhotosMode
                    ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-300'
                }`}
                title="Arrastra cualquier foto directamente y usa Zoom In / Zoom Out para elegir qué parte se visualiza"
              >
                {editPhotosMode ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Listo (Encuadre Activo)</span>
                  </>
                ) : (
                  <>
                    <Move className="w-3.5 h-3.5" />
                    <span>Encuadrar Fotos (Arrastrar & Zoom)</span>
                  </>
                )}
              </button>
            )}

            {onDownloadContinuousPdf && (
              <button
                type="button"
                disabled={isExporting}
                onClick={onDownloadContinuousPdf}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-stone-900 hover:bg-stone-800 text-white transition-all flex items-center space-x-1.5 disabled:opacity-50 shadow-xs"
                title="Descarga el brochure como un único PDF vertical continuo igual que el diseño de referencia"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>PDF Continuo</span>
              </button>
            )}
          </div>
        </div>

        {/* Helpful instruction banner when framing mode is active */}
        {editPhotosMode && (
          <div className="px-2.5 py-1.5 rounded-lg bg-stone-900 text-stone-100 text-[11px] flex items-center justify-between gap-2">
            <span className="flex items-center space-x-1.5">
              <Move className="w-3.5 h-3.5 text-stone-300 shrink-0" />
              <span>
                <strong>Modo Encuadre activo:</strong> Arrastra cualquier foto, reduce o aumenta su tamaño (<strong>40% – 250%</strong>) o cámbiala a <strong>B/N</strong> con un clic.
              </span>
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1 bg-stone-100 p-1 rounded-lg border border-stone-200/80">
          {pagesMeta.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActivePage?.(p.id)}
              className={`flex-1 min-w-[100px] py-1.5 px-2 rounded-md text-[11px] font-semibold transition-all text-center whitespace-nowrap ${
                activePage === p.id
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Visible Preview Area */}
      <div
        ref={brochureRef}
        id="brochure-continuous-canvas"
        className={`flex flex-col items-center ${isContinuous ? 'shadow-2xl border border-stone-300' : ''}`}
        style={{ width: '750px', minWidth: '750px', maxWidth: '750px' }}
      >
        {(activePage === 'all' || activePage === 'p1') &&
          renderPage1('brochure-live-p1', !isContinuous ? 'shadow-2xl border border-stone-300' : '', false)}
        {(activePage === 'all' || activePage === 'p2') &&
          renderPage2('brochure-live-p2', !isContinuous ? 'shadow-2xl border border-stone-300' : '', false)}
        {(activePage === 'all' || activePage === 'p3') &&
          renderPage3('brochure-live-p3', !isContinuous ? 'shadow-2xl border border-stone-300' : '', false)}
        {(activePage === 'all' || activePage === 'p4') &&
          renderPage4('brochure-live-p4', !isContinuous ? 'shadow-2xl border border-stone-300' : '', false)}
      </div>

      {/* Dedicated Offscreen Export Portal rendered directly in document.body
          Outside DocumentCanvasViewer's mobile transform:scale() AND outside display:none,
          so iPhone/Android PDF & JPG exports always render at exact 1:1 750x1060px! */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            aria-hidden="true"
            className="no-print"
            style={{
              position: 'fixed',
              left: 0,
              top: 0,
              width: '750px',
              height: '1060px',
              pointerEvents: 'none',
              opacity: 0.001,
              zIndex: -9999,
            }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, width: '750px', height: '1060px', opacity: 1 }}>
              {renderPage1('brochure-export-page-1', 'brochure-export-page', true)}
            </div>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '750px', height: '1060px', opacity: 1 }}>
              {renderPage2('brochure-export-page-2', 'brochure-export-page', true)}
            </div>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '750px', height: '1060px', opacity: 1 }}>
              {renderPage3('brochure-export-page-3', 'brochure-export-page', true)}
            </div>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '750px', height: '1060px', opacity: 1 }}>
              {renderPage4('brochure-export-page-4', 'brochure-export-page', true)}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
