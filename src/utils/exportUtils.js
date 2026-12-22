import { toPng, toJpeg, toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';

function isIOSOrSafari() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIOS = /iP(ad|hone|od)/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /^((?!chrome|android).)*safari/i.test(ua);
  return isIOS || isSafari;
}

function isMobileDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) ||
    (typeof window !== 'undefined' && window.innerWidth < 768);
}

/**
 * Ensures web fonts and every <img> inside an element are fully loaded & decoded before capture.
 * Crucial on iPhone Safari so SVG foreignObject never paints blank photos.
 */
async function waitForAssetsReady(element) {
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Ignore font readiness errors
  }

  const imgs = Array.from(element.querySelectorAll('img'));
  await Promise.all(
    imgs.map(async (img) => {
      try {
        if (!img.complete) {
          await new Promise((resolve) => {
            const done = () => resolve();
            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });
            setTimeout(done, 4000);
          });
        }
        if (typeof img.decode === 'function') {
          await img.decode().catch(() => {});
        }
      } catch {
        // Ignore individual decode failure
      }
    })
  );
}

/**
 * Captures a DOM element to a crisp JPEG/PNG data URL with iPhone Safari WebKit warm-up
 * and safe mobile canvas resolution so multi-page PDFs never exceed iOS GPU memory.
 */
async function captureElement(element, { format = 'jpeg', quality = 0.95, desktopRatio = 2.2, mobileRatio = 1.6 } = {}) {
  await waitForAssetsReady(element);

  const targetWidth = element.offsetWidth || 750;
  const targetHeight = element.offsetHeight || 1060;
  const mobile = isMobileDevice();
  const webkit = isIOSOrSafari();

  // Keep total canvas pixels safely under iOS Safari's ~16MP limit even on tall elements
  let pixelRatio = mobile ? mobileRatio : desktopRatio;
  const maxPixels = webkit ? 10_000_000 : 25_000_000;
  while (targetWidth * pixelRatio * targetHeight * pixelRatio > maxPixels && pixelRatio > 1.0) {
    pixelRatio = Math.max(1.0, +(pixelRatio - 0.15).toFixed(2));
  }

  const options = {
    quality,
    pixelRatio,
    backgroundColor: '#ffffff',
    cacheBust: false,
    skipFonts: false,
    width: targetWidth,
    height: targetHeight,
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      margin: '0',
      opacity: '1',
    },
  };

  const renderFn = format === 'png' ? toPng : toJpeg;

  // WebKit/iOS Safari warm-up pass: forces embedded SVG <image> data URIs & fonts to decode cleanly
  if (webkit) {
    try {
      await renderFn(element, { ...options, pixelRatio: 1, quality: 0.7 });
      await new Promise((r) => setTimeout(r, 80));
    } catch {
      // Proceed to main pass
    }
  }

  return await renderFn(element, options);
}

/**
 * Downloads a DOM element as a high-resolution image (PNG or JPG)
 * Uses native browser SVG foreignObject rendering with iOS WebKit reliability fixes.
 */
export async function downloadElementAsImage(element, filename = 'Eliotte-MUA-Documento', format = 'png') {
  if (!element) return;

  try {
    const isJpg = format === 'jpg' || format === 'jpeg';
    const dataUrl = await captureElement(element, {
      format: isJpg ? 'jpeg' : 'png',
      quality: 0.96,
      desktopRatio: 2.4,
      mobileRatio: 1.7,
    });

    const link = document.createElement('a');
    link.download = `${filename}.${isJpg ? 'jpg' : 'png'}`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch (err) {
    console.error('Error generating image with html-to-image:', err);

    // Fallback using toCanvas
    try {
      const targetWidth = element.offsetWidth || 750;
      const targetHeight = element.offsetHeight || 1060;
      const canvas = await toCanvas(element, {
        pixelRatio: isMobileDevice() ? 1.5 : 2.0,
        backgroundColor: '#ffffff',
        cacheBust: false,
        width: targetWidth,
        height: targetHeight,
        style: {
          transform: 'none',
          transformOrigin: 'top left',
          opacity: '1',
        },
      });
      const isJpg = format === 'jpg' || format === 'jpeg';
      const mime = isJpg ? 'image/jpeg' : 'image/png';
      const fallbackUrl = canvas.toDataURL(mime, 0.95);
      const link = document.createElement('a');
      link.download = `${filename}.${isJpg ? 'jpg' : 'png'}`;
      link.href = fallbackUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } catch (fallbackErr) {
      console.error('Fallback also failed:', fallbackErr);
      throw err;
    }
  }
}

/**
 * Downloads a DOM element as a high-quality PDF
 */
export async function downloadElementAsPdf(element, filename = 'Eliotte-MUA-Documento') {
  if (!element) return;

  try {
    const imgData = await captureElement(element, {
      format: 'jpeg',
      quality: 0.96,
      desktopRatio: 2.4,
      mobileRatio: 1.7,
    });

    // Standard A4 dimensions in mm: 210 x 297
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
    pdf.save(`${filename}.pdf`);
    return true;
  } catch (err) {
    console.error('Error generating PDF:', err);
    throw err;
  }
}

/**
 * Downloads multiple DOM elements into a single multi-page PDF (A4 format)
 */
export async function downloadMultiPagePdf(elements, filename = 'Eliotte-MUA-Documento', onProgress) {
  const validElements = (elements || []).filter(Boolean);
  if (validElements.length === 0) return false;

  try {
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    for (let i = 0; i < validElements.length; i++) {
      const el = validElements[i];
      if (onProgress) {
        onProgress(i + 1, validElements.length);
      }
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }

      const imgData = await captureElement(el, {
        format: 'jpeg',
        quality: 0.95,
        desktopRatio: 2.2,
        mobileRatio: 1.65,
      });

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
    }

    pdf.save(`${filename}.pdf`);
    return true;
  } catch (err) {
    console.error('Error generating multi-page PDF:', err);
    throw err;
  }
}

/**
 * Downloads multiple DOM elements stacked seamlessly into ONE continuous vertical scroll PDF
 * (matching high-fashion digital bridal brochure PDFs)
 */
export async function downloadContinuousScrollPdf(elements, filename = 'Eliotte-MUA-Brochure-Continuo', onProgress) {
  const validElements = (elements || []).filter(Boolean);
  if (validElements.length === 0) return false;

  try {
    const pageWidthMm = 210;
    const pageHeightMm = 297;
    const totalHeightMm = pageHeightMm * validElements.length;

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [pageWidthMm, totalHeightMm],
      compress: true,
    });

    for (let i = 0; i < validElements.length; i++) {
      const el = validElements[i];
      if (onProgress) {
        onProgress(i + 1, validElements.length);
      }

      const imgData = await captureElement(el, {
        format: 'jpeg',
        quality: 0.94,
        desktopRatio: 2.1,
        mobileRatio: 1.55,
      });

      pdf.addImage(imgData, 'JPEG', 0, i * pageHeightMm, pageWidthMm, pageHeightMm, undefined, 'FAST');
    }

    pdf.save(`${filename}.pdf`);
    return true;
  } catch (err) {
    console.error('Error generating continuous scroll PDF:', err);
    throw err;
  }
}

/**
 * Copies a nice text summary for WhatsApp / SMS
 */
export function generateWhatsAppMessage(doc, docType = 'quote') {
  if (docType === 'brochure') {
    let msg = `✨ *${doc.brandName || 'ELIOTTE MUA'} · ${doc.collectionYear || 'BRIDAL COLLECTION 2027/2028'}* ✨\n`;
    msg += `_${doc.heroTagline || 'THE ART OF BRIDAL MAKEUP'}_\n\n`;

    (doc.collections || []).forEach((col) => {
      msg += `🤍 *${col.title}*\n`;
      if (col.subtitle) msg += `_${col.subtitle}_\n`;
      (col.items || []).forEach((item) => {
        msg += `• ${item}\n`;
      });
      (col.prices || []).forEach((pr) => {
        msg += `💵 *${pr.label}* ${pr.value}\n`;
      });
      if (col.footnote) msg += `📌 _${col.footnote}_\n`;
      msg += `\n`;
    });

    if (doc.individualRates?.length) {
      msg += `💄 *${doc.individualRatesTitle || 'TARIFAS INDIVIDUALES'}*\n`;
      doc.individualRates.forEach((r) => {
        msg += `• ${r.label}: *${r.price}*\n`;
      });
      msg += `\n`;
    }

    if (doc.travelRates?.length) {
      msg += `✈️ *${doc.travelRatesTitle || 'VIÁTICOS POR DESTINO'}*\n`;
      doc.travelRates.forEach((tr) => {
        msg += `• ${tr.destination}: *${tr.price}*\n`;
      });
      if (doc.travelRatesNote) msg += `_${doc.travelRatesNote}_\n`;
      msg += `\n`;
    }

    if (doc.conditions?.length) {
      msg += `📋 *${doc.conditionsTitle || 'CONDICIONES'}*\n`;
      doc.conditions.forEach((c) => {
        msg += `- ${c}\n`;
      });
      msg += `\n`;
    }

    msg += `📲 WhatsApp: ${doc.contactPhone || '(849) 220-9464'} | IG: ${doc.contactInstagram || '@ELIOTTEMUA'}`;
    return msg;
  }

  if (docType === 'masterclass') {
    let msg = `🎓 *PROPUESTA COMERCIAL - MASTER CLASS BY ELIOTTE MUA* 🎓\n`;
    if (doc.clientName) msg += `📍 *Institución/Cliente:* ${doc.clientName}\n\n`;

    doc.locations?.forEach((loc) => {
      msg += `✨ *${loc.name}*\n`;
      msg += `• *Costo por participante:* ${loc.currency || doc.currency} $${Number(loc.costPerPerson).toLocaleString()}\n`;
      msg += `• *Mínimo:* ${loc.minParticipants || 5} personas\n`;
      msg += `• *Incluye:*\n`;
      loc.includes?.forEach((inc) => {
        msg += `   - ${inc}\n`;
      });
      if (loc.note) msg += `• *Nota:* ${loc.note}\n`;
      msg += `\n`;
    });

    if (doc.customNote) msg += `📌 *Condiciones:* ${doc.customNote}\n\n`;
    msg += `💳 *Datos de Pago:*\n`;
    msg += `Banco Popular Dominicano (BPD) | Cta. Corriente: 814-307880\n`;
    msg += `Cédula: 031-0422823-8 | Eliotte Casimiro\n\n`;
    msg += `📲 WhatsApp: (849) 220-9464 | IG: @eliottemua`;
    return msg;
  }

  const currencySymbol = doc.currency === 'US$' ? 'US$' : 'RD$';

  if (docType === 'invoice') {
    let msg = `✨ *FACTURA - ELIOTTE MUA* ✨\n`;
    msg += `📄 *Factura N°:* ${doc.invoiceNumber || 'FAC-001'}\n`;
    msg += `📅 *Fecha:* ${doc.date || doc.invoiceDate || ''}\n`;
    msg += `👤 *Cliente:* ${doc.clientName || 'Cliente'}\n`;
    if (doc.company) msg += `🏢 *Empresa:* ${doc.company}\n`;
    if (doc.rnc) msg += `📝 *RNC/Cédula:* ${doc.rnc}\n`;
    msg += `\n*Detalle de Servicios:*\n`;
    doc.items.forEach((item) => {
      msg += `• ${item.description}: ${currencySymbol} ${Number(item.price).toLocaleString()}\n`;
    });
    msg += `\n💰 *Total:* ${currencySymbol} ${Number(doc.total || 0).toLocaleString()}\n\n`;
    msg += `💳 *Datos de Pago:*\n`;
    msg += `Banco Popular Dominicano (BPD)\n`;
    msg += `Cta. Corriente en pesos: 814-307880\n`;
    msg += `Cédula: 031-0422823-8\n`;
    msg += `Eliotte Casimiro\n\n`;
    msg += `¡Muchas gracias por su preferencia! ✨`;
    return msg;
  } else {
    let msg = `💄 *COTIZACIÓN - ELIOTTE MUA* 💄\n`;
    msg += `✨ *${doc.title || 'Cotización'}*\n`;
    msg += `👤 *Cliente:* ${doc.clientName || 'Cliente'}\n`;
    if (doc.eventDate) msg += `📅 *Fecha del evento:* ${doc.eventDate}\n`;
    msg += `\n*Servicios Solicitados:*\n`;
    const total = doc.items?.reduce((s, i) => s + ((Number(i.qty) || 1) * (Number(i.price) || 0)), 0) || 0;
    doc.items?.forEach((item) => {
      const opt = item.optional ? ' (Opcional)' : '';
      msg += `• ${item.description}${opt}: ${currencySymbol} ${Number(item.price).toLocaleString()}\n`;
    });
    msg += `\n💵 *Total:* ${currencySymbol} ${Number(total).toLocaleString()}\n\n`;
    msg += `📌 *Condiciones:* ${doc.notes || '50% para reservar la fecha'}\n\n`;
    msg += `💳 *Cuenta BPD:* 814-307880 (Eliotte Casimiro)\n`;
    msg += `📲 WhatsApp: (849) 220-9464 | IG: @ELIOTTEMUA`;
    return msg;
  }
}
