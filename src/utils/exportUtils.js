import { toPng, toJpeg, toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';

/**
 * Downloads a DOM element as a high-resolution image (PNG or JPG)
 * Uses native browser SVG foreignObject rendering (supports modern CSS, oklch, web fonts, etc.)
 */
export async function downloadElementAsImage(element, filename = 'Eliotte-MUA-Documento', format = 'png') {
  if (!element) return;
  
  try {
    const targetWidth = element.offsetWidth || 750;
    const targetHeight = element.offsetHeight || 1060;

    const options = {
      quality: 0.98,
      pixelRatio: 2.5, // Retina quality
      backgroundColor: '#ffffff',
      cacheBust: true,
      skipFonts: false,
      width: targetWidth,
      height: targetHeight,
      style: {
        transform: 'none',
        transformOrigin: 'top left',
        margin: '0',
      }
    };

    let dataUrl;
    if (format === 'jpg' || format === 'jpeg') {
      dataUrl = await toJpeg(element, options);
    } else {
      dataUrl = await toPng(element, options);
    }

    const link = document.createElement('a');
    link.download = `${filename}.${format === 'jpg' ? 'jpg' : 'png'}`;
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
        pixelRatio: 2.0, 
        backgroundColor: '#ffffff',
        width: targetWidth,
        height: targetHeight,
        style: {
          transform: 'none',
          transformOrigin: 'top left',
        }
      });
      const mime = format === 'jpg' || format === 'jpeg' ? 'image/jpeg' : 'image/png';
      const fallbackUrl = canvas.toDataURL(mime, 0.95);
      const link = document.createElement('a');
      link.download = `${filename}.${format === 'jpg' ? 'jpg' : 'png'}`;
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
    const targetWidth = element.offsetWidth || 750;
    const targetHeight = element.offsetHeight || 1060;

    const options = {
      quality: 0.98,
      pixelRatio: 2.5,
      backgroundColor: '#ffffff',
      cacheBust: true,
      skipFonts: false,
      width: targetWidth,
      height: targetHeight,
      style: {
        transform: 'none',
        transformOrigin: 'top left',
        margin: '0',
      }
    };

    const imgData = await toJpeg(element, options);

    // Standard A4 dimensions in mm: 210 x 297
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    // Fit full A4 page seamlessly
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
      compress: true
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

      const targetWidth = el.offsetWidth || 750;
      const targetHeight = el.offsetHeight || 1060;

      const options = {
        quality: 0.98,
        pixelRatio: 2.2,
        backgroundColor: '#ffffff',
        cacheBust: true,
        skipFonts: false,
        width: targetWidth,
        height: targetHeight,
        style: {
          transform: 'none',
          transformOrigin: 'top left',
          margin: '0',
        }
      };

      const imgData = await toJpeg(el, options);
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
      compress: true
    });

    for (let i = 0; i < validElements.length; i++) {
      const el = validElements[i];
      if (onProgress) {
        onProgress(i + 1, validElements.length);
      }

      const targetWidth = el.offsetWidth || 750;
      const targetHeight = el.offsetHeight || 1060;

      const options = {
        quality: 0.96,
        pixelRatio: 2.2,
        backgroundColor: '#d6d5d0',
        cacheBust: true,
        skipFonts: false,
        width: targetWidth,
        height: targetHeight,
        style: {
          transform: 'none',
          transformOrigin: 'top left',
          margin: '0',
        }
      };

      const imgData = await toJpeg(el, options);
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
      loc.includes?.forEach(inc => {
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
    doc.items.forEach(item => {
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
    doc.items?.forEach(item => {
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
