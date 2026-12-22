import React, { useState } from 'react';
import {
  BROCHURE_PALETTES,
  BROCHURE_TITLE_FONTS,
  DEFAULT_BRIDAL_BROCHURE,
  DEFAULT_PHOTO_ADJUSTMENTS,
} from '../data/bridalBrochure';
import { compressImageFile } from '../utils/storageUtils';
import {
  BookOpen,
  Sparkles,
  DollarSign,
  FileText,
  Plus,
  Trash2,
  Palette,
  RotateCcw,
  Upload,
  Image as ImageIcon,
  MapPin,
  Move,
  ZoomIn,
  ZoomOut,
  Check,
  Contrast,
} from 'lucide-react';

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

export default function BrochureForm({
  brochureDoc,
  setBrochureDoc,
  activeBrochurePage,
  setActiveBrochurePage,
  editPhotosMode = false,
  setEditPhotosMode,
  onUpdatePhotoAdjustment,
  onResetPhotoAdjustment,
}) {
  const [subTab, setSubTab] = useState('collections'); // 'cover' | 'collections' | 'rates' | 'conditions'

  const doc = brochureDoc || DEFAULT_BRIDAL_BROCHURE;

  const updateField = (field, value) => {
    setBrochureDoc((prev) => ({ ...prev, [field]: value }));
  };

  // Collection Handlers
  const updateCollection = (colIdx, field, value) => {
    setBrochureDoc((prev) => {
      const cols = [...(prev.collections || [])];
      cols[colIdx] = { ...cols[colIdx], [field]: value };
      return { ...prev, collections: cols };
    });
  };

  const updateCollectionItem = (colIdx, itemIdx, value) => {
    setBrochureDoc((prev) => {
      const cols = [...(prev.collections || [])];
      const items = [...(cols[colIdx].items || [])];
      items[itemIdx] = value;
      cols[colIdx] = { ...cols[colIdx], items };
      return { ...prev, collections: cols };
    });
  };

  const addCollectionItem = (colIdx) => {
    setBrochureDoc((prev) => {
      const cols = [...(prev.collections || [])];
      const items = [...(cols[colIdx].items || []), 'Nuevo servicio incluido...'];
      cols[colIdx] = { ...cols[colIdx], items };
      return { ...prev, collections: cols };
    });
  };

  const removeCollectionItem = (colIdx, itemIdx) => {
    setBrochureDoc((prev) => {
      const cols = [...(prev.collections || [])];
      const items = (cols[colIdx].items || []).filter((_, i) => i !== itemIdx);
      cols[colIdx] = { ...cols[colIdx], items };
      return { ...prev, collections: cols };
    });
  };

  const updateCollectionPrice = (colIdx, priceIdx, field, value) => {
    setBrochureDoc((prev) => {
      const cols = [...(prev.collections || [])];
      const prices = [...(cols[colIdx].prices || [])];
      prices[priceIdx] = { ...prices[priceIdx], [field]: value };
      cols[colIdx] = { ...cols[colIdx], prices };
      return { ...prev, collections: cols };
    });
  };

  const addCollectionPrice = (colIdx) => {
    setBrochureDoc((prev) => {
      const cols = [...(prev.collections || [])];
      const prices = [
        ...(cols[colIdx].prices || []),
        { id: 'pr_' + Date.now(), label: 'NUEVA TARIFA:', value: 'USD $0' },
      ];
      cols[colIdx] = { ...cols[colIdx], prices };
      return { ...prev, collections: cols };
    });
  };

  const removeCollectionPrice = (colIdx, priceIdx) => {
    setBrochureDoc((prev) => {
      const cols = [...(prev.collections || [])];
      const prices = (cols[colIdx].prices || []).filter((_, i) => i !== priceIdx);
      cols[colIdx] = { ...cols[colIdx], prices };
      return { ...prev, collections: cols };
    });
  };

  // Individual Rates Handlers
  const updateIndividualRate = (idx, field, value) => {
    setBrochureDoc((prev) => {
      const rates = [...(prev.individualRates || [])];
      rates[idx] = { ...rates[idx], [field]: value };
      return { ...prev, individualRates: rates };
    });
  };

  const addIndividualRate = () => {
    setBrochureDoc((prev) => ({
      ...prev,
      individualRates: [
        ...(prev.individualRates || []),
        { id: 'ir_' + Date.now(), label: 'Servicio Adicional', price: 'USD $150' },
      ],
    }));
  };

  const removeIndividualRate = (idx) => {
    setBrochureDoc((prev) => ({
      ...prev,
      individualRates: (prev.individualRates || []).filter((_, i) => i !== idx),
    }));
  };

  // Travel Rates Handlers
  const updateTravelRate = (idx, field, value) => {
    setBrochureDoc((prev) => {
      const rates = [...(prev.travelRates || [])];
      rates[idx] = { ...rates[idx], [field]: value };
      return { ...prev, travelRates: rates };
    });
  };

  const addTravelRate = () => {
    setBrochureDoc((prev) => ({
      ...prev,
      travelRates: [
        ...(prev.travelRates || []),
        { id: 'tr_' + Date.now(), destination: 'Nuevo Destino', price: 'USD $250' },
      ],
    }));
  };

  const removeTravelRate = (idx) => {
    setBrochureDoc((prev) => ({
      ...prev,
      travelRates: (prev.travelRates || []).filter((_, i) => i !== idx),
    }));
  };

  // Conditions Handlers
  const updateCondition = (idx, value) => {
    setBrochureDoc((prev) => {
      const conds = [...(prev.conditions || [])];
      conds[idx] = value;
      return { ...prev, conditions: conds };
    });
  };

  const addCondition = () => {
    setBrochureDoc((prev) => ({
      ...prev,
      conditions: [...(prev.conditions || []), 'Nueva condición de contratación...'],
    }));
  };

  const removeCondition = (idx) => {
    setBrochureDoc((prev) => ({
      ...prev,
      conditions: (prev.conditions || []).filter((_, i) => i !== idx),
    }));
  };

  // Custom Image Upload Handler (auto-compressed so saves & backups stay fast on iPhone)
  const handleImageUpload = async (slotKey, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1600, 0.88);
      setBrochureDoc((prev) => ({
        ...prev,
        images: {
          ...(prev.images || DEFAULT_BRIDAL_BROCHURE.images),
          [slotKey]: compressed,
        },
      }));
    } catch (err) {
      console.error('Brochure image upload fallback:', err);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setBrochureDoc((prev) => ({
          ...prev,
          images: {
            ...(prev.images || DEFAULT_BRIDAL_BROCHURE.images),
            [slotKey]: ev.target.result,
          },
        }));
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const resetOfficialPhotos = () => {
    setBrochureDoc((prev) => ({
      ...prev,
      images: { ...DEFAULT_BRIDAL_BROCHURE.images },
      photoAdjustments: { ...DEFAULT_PHOTO_ADJUSTMENTS },
    }));
  };

  const getAdj = (slotKey) => {
    const def = DEFAULT_PHOTO_ADJUSTMENTS[slotKey] || { posX: 50, posY: 50, zoom: 1, bw: false, edgeFade: 0 };
    const saved = doc.photoAdjustments?.[slotKey] || {};
    const legacyBw = slotKey === 'page2Bg' ? !!doc.page2EditorialBw : false;
    const zoom = typeof saved.zoom === 'number' ? saved.zoom : def.zoom;
    const isHeroBg = slotKey.endsWith('Bg');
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

  const photoSlots = [
    { key: 'page1Bg', label: 'Pág 1 · Fondo Portada', pageId: 'p1' },
    { key: 'page1Inset', label: 'Pág 1 · Arco Pequeña', pageId: 'p1' },
    { key: 'page2Bg', label: 'Pág 2 · Fondo Hero', pageId: 'p2' },
    { key: 'page2Inset', label: 'Pág 2 · Arco Pequeña', pageId: 'p2' },
    { key: 'page3Inset', label: 'Pág 3 · Óvalo Pequeña', pageId: 'p3' },
    { key: 'page3Bg', label: 'Pág 3 · Fondo Destino', pageId: 'p3' },
    { key: 'page4Bg', label: 'Pág 4 · Fondo Tarifas', pageId: 'p4' },
  ];

  const pageJumpByCollection = ['p1', 'p2', 'p3'];

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Page Quick Switcher + Sub-tabs */}
      <div className="border-b border-stone-200 bg-stone-50 p-2.5 space-y-2 shrink-0">
        <div className="flex items-center justify-between text-xs">
          <span className="text-stone-500 text-[10px] font-bold uppercase tracking-wider">
            Vista Previa:
          </span>
          <div className="inline-flex rounded-lg border border-stone-300 p-0.5 bg-stone-200/60 text-[11px]">
            {[
              { id: 'all', label: 'Completo' },
              { id: 'p1', label: 'P1' },
              { id: 'p2', label: 'P2' },
              { id: 'p3', label: 'P3' },
              { id: 'p4', label: 'P4' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveBrochurePage?.(p.id)}
                className={`px-2 py-0.5 rounded font-semibold transition-all ${
                  activeBrochurePage === p.id
                    ? 'bg-white shadow text-stone-900'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="grid grid-cols-4 gap-1 bg-stone-200/60 p-1 rounded-xl text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setSubTab('collections')}
            className={`py-1.5 px-1.5 rounded-lg flex items-center justify-center space-x-1 transition-all ${
              subTab === 'collections'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Sparkles className="w-3 h-3 shrink-0" />
            <span className="truncate">Paquetes</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSubTab('rates');
              if (activeBrochurePage !== 'all') setActiveBrochurePage?.('p4');
            }}
            className={`py-1.5 px-1.5 rounded-lg flex items-center justify-center space-x-1 transition-all ${
              subTab === 'rates'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <DollarSign className="w-3 h-3 shrink-0" />
            <span className="truncate">Tarifas</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSubTab('conditions');
              if (activeBrochurePage !== 'all') setActiveBrochurePage?.('p4');
            }}
            className={`py-1.5 px-1.5 rounded-lg flex items-center justify-center space-x-1 transition-all ${
              subTab === 'conditions'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <FileText className="w-3 h-3 shrink-0" />
            <span className="truncate">Políticas</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('cover')}
            className={`py-1.5 px-1.5 rounded-lg flex items-center justify-center space-x-1 transition-all ${
              subTab === 'cover'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <ImageIcon className="w-3 h-3 shrink-0" />
            <span className="truncate">Fotos/Estilo</span>
          </button>
        </div>
      </div>

      {/* Scrollable Editor Content */}
      <div className="p-3 sm:p-4 overflow-y-auto flex-1 space-y-5">
        {/* ================= TAB 1: COLLECTIONS I, II & III ================= */}
        {subTab === 'collections' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-stone-500">
                Edita en tiempo real títulos, textos incluidos y precios de las 3 colecciones nupciales:
              </p>
            </div>

            {(doc.collections || []).map((col, colIdx) => (
              <div
                key={col.id || colIdx}
                className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                      {colIdx + 1}
                    </span>
                    <span className="text-xs font-bold text-stone-900 uppercase tracking-wide">
                      {col.title || `Colección ${colIdx + 1}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveBrochurePage?.(pageJumpByCollection[colIdx] || 'all')}
                    className="text-[10px] font-semibold text-stone-600 hover:text-stone-900 underline"
                  >
                    Ver Pág. {colIdx + 1}
                  </button>
                </div>

                {/* Collection Headers */}
                <div className="grid grid-cols-1 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                      Encabezado Superior (Kicker)
                    </label>
                    <input
                      type="text"
                      value={col.kicker || ''}
                      onChange={(e) => updateCollection(colIdx, 'kicker', e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                        Nombre de la Colección
                      </label>
                      <input
                        type="text"
                        value={col.title || ''}
                        onChange={(e) => updateCollection(colIdx, 'title', e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs font-bold bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                        Subtítulo / Alcance
                      </label>
                      <input
                        type="text"
                        value={col.subtitle || ''}
                        onChange={(e) => updateCollection(colIdx, 'subtitle', e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Prices Block */}
                <div className="bg-white p-2.5 rounded-lg border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-stone-800 uppercase tracking-wider flex items-center space-x-1">
                      <DollarSign className="w-3 h-3 text-stone-600" />
                      <span>Precios de la Colección</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => addCollectionPrice(colIdx)}
                      className="text-[10px] font-semibold text-stone-700 hover:text-stone-950 flex items-center space-x-0.5"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Agregar Precio</span>
                    </button>
                  </div>

                  {(col.prices || []).map((pr, pIdx) => (
                    <div key={pr.id || pIdx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={pr.label || ''}
                        onChange={(e) => updateCollectionPrice(colIdx, pIdx, 'label', e.target.value)}
                        placeholder="Etiqueta (Ej: Santo Domingo:)"
                        className="flex-1 px-2 py-1.5 border border-stone-300 rounded-lg text-xs focus:ring-2 focus:ring-stone-400 outline-none"
                      />
                      <input
                        type="text"
                        value={pr.value || ''}
                        onChange={(e) => updateCollectionPrice(colIdx, pIdx, 'value', e.target.value)}
                        placeholder="USD $1,950"
                        className="w-28 px-2 py-1.5 border border-stone-300 rounded-lg text-xs font-bold text-stone-900 focus:ring-2 focus:ring-stone-400 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeCollectionPrice(colIdx, pIdx)}
                        className="p-1.5 text-stone-400 hover:text-red-600 transition-colors"
                        title="Eliminar precio"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Included Items */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-stone-700 uppercase tracking-wider">
                      Servicios Incluidos ({(col.items || []).length})
                    </label>
                    <button
                      type="button"
                      onClick={() => addCollectionItem(colIdx)}
                      className="text-[10px] font-semibold text-stone-700 hover:text-stone-950 flex items-center space-x-0.5"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Agregar Línea</span>
                    </button>
                  </div>

                  {(col.items || []).map((item, iIdx) => (
                    <div key={iIdx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => updateCollectionItem(colIdx, iIdx, e.target.value)}
                        className="flex-1 px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeCollectionItem(colIdx, iIdx)}
                        className="p-1.5 text-stone-400 hover:text-red-600 transition-colors"
                        title="Eliminar línea"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Optional Footnote */}
                <div>
                  <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                    Nota al pie de colección (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={col.footnote || ''}
                    onChange={(e) => updateCollection(colIdx, 'footnote', e.target.value)}
                    placeholder="Ej: Viáticos se cotizan aparte..."
                    className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none resize-none"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= TAB 2: INDIVIDUAL RATES & TRAVEL FEES ================= */}
        {subTab === 'rates' && (
          <div className="space-y-5">
            {/* Individual Rates */}
            <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center space-x-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-stone-700" />
                  <span>Tarifas Individuales & Adicionales</span>
                </h3>
                <button
                  type="button"
                  onClick={addIndividualRate}
                  className="px-2 py-1 rounded-lg bg-stone-900 text-white text-[10px] font-semibold hover:bg-stone-800 flex items-center space-x-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Añadir</span>
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                  Título de la Barra Superior
                </label>
                <input
                  type="text"
                  value={doc.individualRatesTitle || ''}
                  onChange={(e) => updateField('individualRatesTitle', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs font-semibold bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                />
              </div>

              <div className="space-y-2">
                {(doc.individualRates || []).map((rate, idx) => (
                  <div key={rate.id || idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={rate.label || ''}
                      onChange={(e) => updateIndividualRate(idx, 'label', e.target.value)}
                      placeholder="Servicio"
                      className="flex-1 px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                    />
                    <input
                      type="text"
                      value={rate.price || ''}
                      onChange={(e) => updateIndividualRate(idx, 'price', e.target.value)}
                      placeholder="USD $150"
                      className="w-24 px-2 py-1.5 border border-stone-300 rounded-lg text-xs font-bold bg-white text-stone-900 focus:ring-2 focus:ring-stone-400 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeIndividualRate(idx)}
                      className="p-1.5 text-stone-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Travel Fees */}
            <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-stone-700" />
                  <span>Viáticos por Destino</span>
                </h3>
                <button
                  type="button"
                  onClick={addTravelRate}
                  className="px-2 py-1 rounded-lg bg-stone-900 text-white text-[10px] font-semibold hover:bg-stone-800 flex items-center space-x-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Añadir</span>
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                  Título de Sección Viáticos
                </label>
                <input
                  type="text"
                  value={doc.travelRatesTitle || ''}
                  onChange={(e) => updateField('travelRatesTitle', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs font-semibold bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                />
              </div>

              <div className="space-y-2">
                {(doc.travelRates || []).map((tr, idx) => (
                  <div key={tr.id || idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={tr.destination || ''}
                      onChange={(e) => updateTravelRate(idx, 'destination', e.target.value)}
                      placeholder="Destino"
                      className="flex-1 px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                    />
                    <input
                      type="text"
                      value={tr.price || ''}
                      onChange={(e) => updateTravelRate(idx, 'price', e.target.value)}
                      placeholder="USD $200"
                      className="w-24 px-2 py-1.5 border border-stone-300 rounded-lg text-xs font-bold bg-white text-stone-900 focus:ring-2 focus:ring-stone-400 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeTravelRate(idx)}
                      className="p-1.5 text-stone-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                  Nota de Otros Destinos
                </label>
                <input
                  type="text"
                  value={doc.travelRatesNote || ''}
                  onChange={(e) => updateField('travelRatesNote', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: CONTRACT CONDITIONS & CONTACT ================= */}
        {subTab === 'conditions' && (
          <div className="space-y-5">
            <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center space-x-1.5">
                  <FileText className="w-3.5 h-3.5 text-stone-700" />
                  <span>Condiciones de Contratación</span>
                </h3>
                <button
                  type="button"
                  onClick={addCondition}
                  className="px-2 py-1 rounded-lg bg-stone-900 text-white text-[10px] font-semibold hover:bg-stone-800 flex items-center space-x-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Agregar</span>
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                  Título de Condiciones
                </label>
                <input
                  type="text"
                  value={doc.conditionsTitle || ''}
                  onChange={(e) => updateField('conditionsTitle', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs font-semibold bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                />
              </div>

              <div className="space-y-2">
                {(doc.conditions || []).map((cond, idx) => (
                  <div key={idx} className="flex items-start gap-1.5">
                    <textarea
                      rows={2}
                      value={cond}
                      onChange={(e) => updateCondition(idx, e.target.value)}
                      className="flex-1 px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none resize-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeCondition(idx)}
                      className="p-1.5 text-stone-400 hover:text-red-600 transition-colors mt-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Info at Bottom of Brochure */}
            <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 space-y-2.5">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                Datos de Contacto (Pie de Página)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                    Instagram
                  </label>
                  <input
                    type="text"
                    value={doc.contactInstagram || ''}
                    onChange={(e) => updateField('contactInstagram', e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={doc.contactPhone || ''}
                    onChange={(e) => updateField('contactPhone', e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                  Correo Electrónico
                </label>
                <input
                  type="text"
                  value={doc.contactEmail || ''}
                  onChange={(e) => updateField('contactEmail', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: COVER, PALETTE, FONT & PHOTOS ================= */}
        {subTab === 'cover' && (
          <div className="space-y-5">
            {/* Cover Text */}
            <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 space-y-2.5">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center space-x-1.5">
                <BookOpen className="w-3.5 h-3.5 text-stone-700" />
                <span>Textos de Portada</span>
              </h3>
              <div>
                <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                  Nombre de Marca (Superior Derecha)
                </label>
                <input
                  type="text"
                  value={doc.brandName || ''}
                  onChange={(e) => updateField('brandName', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs font-semibold bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                  Temporada / Colección
                </label>
                <input
                  type="text"
                  value={doc.collectionYear || ''}
                  onChange={(e) => updateField('collectionYear', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-stone-500 uppercase mb-0.5">
                  Frase Editorial Central (Línea Divisoria)
                </label>
                <input
                  type="text"
                  value={doc.heroTagline || ''}
                  onChange={(e) => updateField('heroTagline', e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-stone-400 outline-none"
                />
              </div>

              {/* Quick Style Toggles */}
              <div className="pt-2 flex flex-col gap-2">
                <label className="flex items-center space-x-2 text-xs text-stone-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={doc.showSignatureLogo !== false}
                    onChange={(e) => updateField('showSignatureLogo', e.target.checked)}
                    className="rounded accent-stone-900"
                  />
                  <span>Mostrar firma / logo oficial de Eliotte MUA</span>
                </label>
              </div>
            </div>

            {/* Color Palette Selector */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                Paleta Editorial del Brochure
              </h3>
              <div className="space-y-2">
                {BROCHURE_PALETTES.map((pal) => {
                  const isSelected = (doc.paletteId || 'eliotte_stone') === pal.id;
                  return (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => updateField('paletteId', pal.id)}
                      className={`w-full p-2.5 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'border-stone-900 bg-stone-100 ring-1 ring-stone-400'
                          : 'border-stone-200 hover:border-stone-400 bg-white'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-stone-900">{pal.name}</p>
                        <p className="text-[10px] text-stone-500">{pal.subtitle}</p>
                      </div>
                      <div className="flex items-center space-x-1 shrink-0">
                        <span
                          className="w-5 h-5 rounded-full border border-stone-300 shadow-2xs"
                          style={{ backgroundColor: pal.canvasBg }}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-stone-300 shadow-2xs"
                          style={{ backgroundColor: pal.accentBar }}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-stone-300 shadow-2xs"
                          style={{ backgroundColor: pal.inkPrimary }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Title Font Selector */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                Tipografía de Títulos Editorial
              </h3>
              <select
                value={doc.titleFontId || 'cormorant'}
                onChange={(e) => updateField('titleFontId', e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs bg-white font-medium focus:ring-2 focus:ring-stone-400 outline-none"
              >
                {BROCHURE_TITLE_FONTS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Photos Customization + Zoom & Pan Framing Controls */}
            <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center space-x-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-stone-700" />
                  <span>Fotos, Zoom y Encuadre (7)</span>
                </h3>
                <button
                  type="button"
                  onClick={resetOfficialPhotos}
                  className="text-[10px] font-semibold text-stone-600 hover:text-stone-900 flex items-center space-x-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restaurar Todo</span>
                </button>
              </div>

              {setEditPhotosMode && (
                <button
                  type="button"
                  onClick={() => setEditPhotosMode((prev) => !prev)}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all border ${
                    editPhotosMode
                      ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                      : 'bg-white hover:bg-stone-100 text-stone-900 border-stone-300'
                  }`}
                >
                  {editPhotosMode ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Arrastre Directo Activado en Vista Previa</span>
                    </>
                  ) : (
                    <>
                      <Move className="w-3.5 h-3.5" />
                      <span>Activar Arrastre Directo en la Vista Previa</span>
                    </>
                  )}
                </button>
              )}

              <p className="text-[11px] text-stone-500">
                Reduce o amplía cada foto (40% – 250%), pon cualquiera en Blanco y Negro, muévela con los sliders o arrástrala directamente sobre la hoja:
              </p>

              <div className="space-y-2.5">
                {photoSlots.map((slot) => {
                  const rawUrl =
                    (doc.images && doc.images[slot.key]) || DEFAULT_BRIDAL_BROCHURE.images[slot.key];
                  const currentUrl =
                    rawUrl.startsWith('./assets/brochure/') && !rawUrl.includes('?v=2')
                      ? `${rawUrl}?v=2`
                      : rawUrl;
                  const adj = getAdj(slot.key);
                  const zoomPct = Math.round(adj.zoom * 100);

                  return (
                    <div
                      key={slot.key}
                      className="p-2.5 rounded-xl bg-white border border-stone-200 space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-2 min-w-0">
                          <img
                            src={currentUrl}
                            alt={slot.label}
                            className="w-10 h-10 rounded-lg object-cover shrink-0 border border-stone-200"
                            style={{
                              objectPosition: `${adj.posX}% ${adj.posY}%`,
                              filter: adj.bw ? 'grayscale(100%) contrast(1.06)' : 'none',
                            }}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-stone-900 truncate">{slot.label}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <button
                                type="button"
                                onClick={() => setActiveBrochurePage?.(slot.pageId)}
                                className="text-[10px] font-semibold text-stone-500 hover:text-stone-900 underline"
                              >
                                Ver página
                              </button>
                              <label className="text-[10px] font-semibold text-stone-600 hover:text-stone-950 cursor-pointer flex items-center space-x-0.5">
                                <Upload className="w-2.5 h-2.5" />
                                <span>Cambiar foto</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleImageUpload(slot.key, e)}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdatePhotoAdjustment?.(slot.key, { bw: !adj.bw })}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center space-x-1 transition-all border ${
                              adj.bw
                                ? 'bg-stone-900 text-white border-stone-900'
                                : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200'
                            }`}
                            title={adj.bw ? 'Volver a Color' : 'Convertir foto a Blanco y Negro'}
                          >
                            <Contrast className="w-3 h-3" />
                            <span>{adj.bw ? 'B/N' : 'Color'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onResetPhotoAdjustment?.(slot.key)}
                            className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200"
                            title="Restablecer tamaño, posición y color"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Zoom In / Zoom Out Control (40% - 250%) */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-semibold text-stone-600">Tamaño / Zoom</span>
                          <span className="font-mono font-bold text-stone-800 bg-stone-100 px-1.5 py-0.5 rounded">
                            {zoomPct}%
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdatePhotoAdjustment?.(slot.key, {
                                zoom: clamp(Math.round((adj.zoom - 0.1) * 100) / 100, 0.4, 2.5),
                              })
                            }
                            disabled={adj.zoom <= 0.4}
                            className="w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 disabled:opacity-40 flex items-center justify-center text-stone-700 border border-stone-200"
                            title="Reducir tamaño (Zoom Out hasta 40%)"
                          >
                            <ZoomOut className="w-3 h-3" />
                          </button>
                          <input
                            type="range"
                            min="0.4"
                            max="2.5"
                            step="0.05"
                            value={adj.zoom}
                            onChange={(e) =>
                              onUpdatePhotoAdjustment?.(slot.key, { zoom: Number(e.target.value) })
                            }
                            className="flex-1 accent-stone-900 cursor-pointer h-1.5 bg-stone-200 rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onUpdatePhotoAdjustment?.(slot.key, {
                                zoom: clamp(Math.round((adj.zoom + 0.1) * 100) / 100, 0.4, 2.5),
                              })
                            }
                            disabled={adj.zoom >= 2.5}
                            className="w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 disabled:opacity-40 flex items-center justify-center text-stone-700 border border-stone-200"
                            title="Aumentar tamaño (Zoom In hasta 250%)"
                          >
                            <ZoomIn className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Edge Feathering Slider (Difuminado de bordes laterales) */}
                      <div className="pt-1 border-t border-stone-100">
                        <div className="flex items-center justify-between text-[10px] text-stone-600 mb-0.5">
                          <span className="font-semibold flex items-center space-x-1">
                            <Sparkles className="w-2.5 h-2.5 text-stone-500" />
                            <span>Difuminado de Bordes</span>
                          </span>
                          <span className="font-mono font-bold text-stone-800 bg-stone-100 px-1.5 py-0.5 rounded">
                            {adj.edgeFade > 0 ? `${adj.edgeFade}%` : 'Sin difuminado'}
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="45"
                          step="1"
                          value={adj.edgeFade || 0}
                          onChange={(e) =>
                            onUpdatePhotoAdjustment?.(slot.key, { edgeFade: Number(e.target.value) })
                          }
                          className="w-full accent-stone-900 cursor-pointer h-1.5 bg-stone-200 rounded-lg"
                        />
                      </div>

                      {/* Horizontal & Vertical Position Sliders */}
                      <div className="grid grid-cols-2 gap-2 pt-0.5">
                        <div>
                          <div className="flex items-center justify-between text-[10px] text-stone-500 mb-0.5">
                            <span>Izq ↔ Der</span>
                            <span className="font-mono">{Math.round(adj.posX)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={adj.posX}
                            onChange={(e) =>
                              onUpdatePhotoAdjustment?.(slot.key, { posX: Number(e.target.value) })
                            }
                            className="w-full accent-stone-800 cursor-pointer h-1 bg-stone-200 rounded-lg"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between text-[10px] text-stone-500 mb-0.5">
                            <span>Arriba ↕ Abajo</span>
                            <span className="font-mono">{Math.round(adj.posY)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={adj.posY}
                            onChange={(e) =>
                              onUpdatePhotoAdjustment?.(slot.key, { posY: Number(e.target.value) })
                            }
                            className="w-full accent-stone-800 cursor-pointer h-1 bg-stone-200 rounded-lg"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
