(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AppLogic = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SERVICES_BLOCK = `*हमारी अन्य सेवाएँ (Other Services):*
• Website & GMB Profile Creation
• Magic QR Code (Reviews & Menu/Catalog)
• AI Video Ads & Meta Ads (FB / Insta)
• Official WhatsApp API Setup & Data Tools
• Social Media Growth Services`;

  const TEMPLATE_VARIANTS = [
    {
      open: 'नमस्ते सर! 🙏\nमैंने Instagram पर *{name}* की प्रोफाइल देखी — बहुत अच्छी है, लेकिन अभी तक आपकी कोई Professional Website नहीं दिखी।',
      mid: 'मैं *Priyanshu Digital Services* से हूँ। हम Affordable Price में Photos, Services, WhatsApp Button और Location के साथ Professional Website बनाते हैं।',
      close: 'क्या मैं आपको एक Website Demo दिखाऊँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते! 🙏\nInstagram पर *{name}* की प्रोफाइल देखी — आपका काम काफी अच्छा है, लेकिन आपकी Business Website अभी ऑनलाइन नहीं दिखी।',
      mid: 'मैं *Priyanshu Digital Services* से बात कर रहा हूँ। हम बजट में Photos, Services, WhatsApp Button और Google Location के साथ Professional Website तैयार करते हैं।',
      close: 'अगर आप चाहें तो मैं आपको एक फ्री Website Demo भेज सकता हूँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते सर! 🙏\nअभी Instagram पर *{name}* देखा — आपकी रील्स और प्रोफाइल बढ़िया है, बस एक Professional Website की कमी दिखी।',
      mid: 'हम *Priyanshu Digital Services* में Affordable Price पर Photos, Services, Direct WhatsApp Button और Map Location के साथ Website बनाते हैं।',
      close: 'क्या मैं आपको एक छोटा Website Demo दिखाऊँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्कार सर! 🙏\n*{name}* का Instagram पेज देखा — काफी अच्छा कंटेंट और काम है, लेकिन Bio में Website लिंक अभी जुड़ा नहीं है।',
      mid: '*Priyanshu Digital Services* की तरफ़ से हम कम बजट में Photos, Services लिस्ट, WhatsApp Chat Button और Map Location के साथ Website बनाते हैं।',
      close: 'क्या आप *{name}* के लिए एक Website Demo देखना चाहेंगे?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते जी! 🙏\nमैंने अभी Instagram पर *{name}* देखा — आपकी प्रोफाइल अच्छी है, पर एक Professional Website होने से नए कस्टमर और आसानी से जुड़ सकते हैं।',
      mid: 'मैं *Priyanshu Digital Services* से हूँ। हम Affordable Price में Photos, Services, WhatsApp Button और Google Location के साथ पूरी Website तैयार करके देते हैं।',
      close: 'अगर ठीक लगे तो मैं आपको एक Sample Website Demo भेज दूँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते सर! 🙏\nInstagram पर *{name}* देखकर DM किया — आपकी प्रोफाइल बढ़िया है, लेकिन अभी कोई Official Website नहीं दिखी।',
      mid: 'हम *Priyanshu Digital Services* में बिज़नेस के लिए Photos, Services, Direct WhatsApp Button और Location मैप के साथ किफ़ायती Website डिज़ाइन करते हैं।',
      close: 'क्या मैं आपको 2 मिनट में एक Demo दिखा सकता हूँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'हेलो सर! 🙏\nInstagram पर *{name}* की प्रोफाइल बहुत अच्छी लगी, बस एक Professional Website न होने से ऑनलाइन पहचान अधूरी लगती है।',
      mid: 'मैं *Priyanshu Digital Services* से हूँ — हम कम खर्च में Photos, Services, WhatsApp Button और Location के साथ तेज़ और मोबाइल-फ्रेंडली Website बनाते हैं।',
      close: 'क्या मैं आपको हमारे काम का एक Demo भेजूँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते सर! 🙏\nआज Instagram पर *{name}* देखा। आपकी प्रोफाइल अच्छी है, लेकिन कस्टमर्स के लिए Website लिंक अभी उपलब्ध नहीं है।',
      mid: '*Priyanshu Digital Services* में हम Affordable Price पर Photos, Services, WhatsApp Button और Map Location वाली Professional Website बनाते हैं।',
      close: 'क्या आप एक Live Website Demo देखना पसंद करेंगे?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्कार! 🙏\nInstagram पर *{name}* की प्रोफाइल चेक की — काम शानदार है, पर बिना Website के कई ऑनलाइन ग्राहक छूट जाते हैं।',
      mid: 'मैं *Priyanshu Digital Services* से हूँ। हम बहुत वाजिब दाम में Photos, Services, WhatsApp Button और Location के साथ Professional Website तैयार करते हैं।',
      close: 'बताइए, क्या मैं आपको एक Website Demo लिंक शेयर करूँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते सर! 🙏\nमैंने Instagram पर *{name}* देखा — आपकी प्रोफाइल अच्छी बनी है, लेकिन अभी तक आपकी कोई Business Website नहीं दिखी।',
      mid: 'हम *Priyanshu Digital Services* से हैं और छोटे-बड़े बिज़नेस के लिए Photos, Services, WhatsApp Button व Location के साथ Affordable Website बनाते हैं।',
      close: 'क्या मैं आपको एक Quick Demo भेज सकता हूँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते जी! 🙏\nInstagram पर *{name}* की प्रोफाइल देखी — सब कुछ अच्छा है, बस Bio में एक Professional Website जोड़ने से भरोसा और बढ़ता है।',
      mid: 'मैं *Priyanshu Digital Services* से हूँ। हम कम बजट में Photos, Services, Direct WhatsApp Button और Google Map Location के साथ Website बनाते हैं।',
      close: 'अगर समय हो तो क्या मैं आपको एक Website Demo दिखाऊँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते सर! 🙏\n*{name}* को Instagram पर देखा — आपकी प्रोफाइल अच्छी है, लेकिन आपकी अपनी Website अभी लाइव नहीं है।',
      mid: '*Priyanshu Digital Services* में हम Photos, Services, WhatsApp Button और Location के साथ Affordable Price पर Professional Website बनाकर देते हैं।',
      close: 'क्या मैं आपको इसी तरह की एक Demo Website भेज दूँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्कार सर! 🙏\nInstagram पर *{name}* देखकर मैसेज किया — आपकी प्रोफाइल बढ़िया है, पर एक Professional Website आपके बिज़नेस को और आगे ले जा सकती है।',
      mid: 'मैं *Priyanshu Digital Services* से हूँ। हम किफ़ायती रेट में Photos, Services, WhatsApp Button और Location के साथ Website डिज़ाइन करते हैं।',
      close: 'क्या आप एक छोटा-सा Demo देखना चाहेंगे?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते! 🙏\nInstagram पर *{name}* की प्रोफाइल देखी — बहुत अच्छा लगा, लेकिन अभी तक आपकी कोई Professional Website नहीं मिली।',
      mid: 'हम *Priyanshu Digital Services* से हैं। हम Affordable Price में Photos, Services, WhatsApp Enquiry Button और Location के साथ Website तैयार करते हैं।',
      close: 'क्या मैं आपको एक Sample Demo भेज सकता हूँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते सर! 🙏\nमैंने अभी Instagram पर *{name}* विज़िट किया — आपकी प्रोफाइल अच्छी है, बस एक Official Website की कमी महसूस हुई।',
      mid: 'मैं *Priyanshu Digital Services* से हूँ — हम बजट के अंदर Photos, Services, WhatsApp Button और Map Location के साथ Professional Website बनाते हैं।',
      close: 'अगर आप कहें तो एक Website Demo दिखाऊँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'हेलो सर! 🙏\nInstagram पर *{name}* का पेज देखा — प्रोफाइल अच्छी है, लेकिन अगर आपकी Website भी हो तो ग्राहक सीधे सेवाएँ और रेट देख सकते हैं।',
      mid: '*Priyanshu Digital Services* में हम Affordable Price पर Photos, Services, WhatsApp Button और Location के साथ Complete Website बनाते हैं।',
      close: 'क्या मैं आपको एक Demo लिंक भेजूँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते सर! 🙏\nInstagram पर *{name}* देखा — आपकी प्रोफाइल बढ़िया है, पर अभी कोई Professional Website लिंक नहीं दिखा।',
      mid: 'मैं *Priyanshu Digital Services* से हूँ। हम बहुत सही कीमत में Photos, Services, Direct WhatsApp Button और Google Location के साथ Website बनाते हैं।',
      close: 'क्या आप *{name}* के लिए एक Demo देखना चाहेंगे?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्कार जी! 🙏\nInstagram पर *{name}* की प्रोफाइल देखने के बाद संपर्क किया — आपका काम अच्छा है, बस एक Professional Website की ज़रूरत दिखी।',
      mid: 'हम *Priyanshu Digital Services* से हैं और Affordable Price में Photos, Services, WhatsApp Button व Location के साथ Website बनाकर देते हैं।',
      close: 'क्या मैं आपको एक Website Demo शेयर कर सकता हूँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते सर! 🙏\nInstagram पर *{name}* की प्रोफाइल काफी अच्छी दिखी, लेकिन आपकी Business Website अभी तक नहीं दिखी।',
      mid: 'मैं *Priyanshu Digital Services* से बात कर रहा हूँ। हम कम बजट में Photos, Services, WhatsApp Button और Location के साथ प्रोफेशनल Website बनाते हैं।',
      close: 'अगर आप चाहें तो अभी एक Demo दिखा दूँ?\nधन्यवाद!\nPriyanshu Digital Services'
    },
    {
      open: 'नमस्ते सर! 🙏\nअभी Instagram पर *{name}* की प्रोफाइल देखी — बहुत बढ़िया है, लेकिन एक Professional Website होने से कस्टमर कन्वर्ज़न तेज़ होता है।',
      mid: 'हम *Priyanshu Digital Services* में Affordable Price पर Photos, Services, WhatsApp Button और Location के साथ Website तैयार करते हैं।',
      close: 'क्या मैं आपको एक Website Demo दिखाऊँ?\nधन्यवाद!\nPriyanshu Digital Services'
    }
  ];

  const DEFAULT_TEMPLATES = TEMPLATE_VARIANTS.map(
    (v) => `${v.open}\n\n${v.mid}\n\n${SERVICES_BLOCK}\n\n${v.close}`
  );

  /**
   * Clean an Instagram handle or URL:
   * - Accepts "@dyuartcafe", "dyuartcafe", "https://www.instagram.com/dyuartcafe/?hl=en", "https://ig.me/m/dyuartcafe"
   * - Returns clean lowercase username (e.g. "dyuartcafe") or "" if invalid
   */
  function cleanInstagramHandle(rawHandle) {
    if (!rawHandle) return '';
    let val = String(rawHandle).trim();
    if (!val) return '';

    // Extract username from Instagram / ig.me URLs
    const urlMatch = val.match(/(?:instagram\.com|ig\.me\/m)\/([^/?#]+)/i);
    if (urlMatch && urlMatch[1]) {
      val = urlMatch[1];
    }

    val = val.replace(/^@+/, '').replace(/\/+$/, '').trim();
    // Ignore non-profile routes
    if (/^(p|reel|reels|stories|explore|accounts|direct)$/i.test(val)) {
      return '';
    }
    // Keep valid Instagram username characters (letters, digits, underscores, periods)
    val = val.replace(/[^a-zA-Z0-9._]/g, '');
    if (val.length < 2) return '';
    return val.toLowerCase();
  }

  function splitCsvLine(line) {
    const fields = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        fields.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
    fields.push(current);
    return fields.map((f) => f.trim());
  }

  function looksLikeHeader(name, handleRaw) {
    const n = (name || '').toLowerCase().trim();
    const h = (handleRaw || '').toLowerCase().trim();
    const nameHeaders = ['name', 'business', 'business name', 'contact', 'account', 'page'];
    const handleHeaders = ['handle', 'instagram', 'username', 'user', 'ig', 'url', 'profile'];
    return nameHeaders.includes(n) && handleHeaders.some((k) => h.includes(k));
  }

  /**
   * Parse pasted text or CSV into { name, handle }.
   * Supports "Name, @handle", "Name, https://instagram.com/handle", "Name \t handle".
   */
  function parseInstagramContactsText(text) {
    if (!text || typeof text !== 'string') {
      return { contacts: [], skipped: [] };
    }

    const lines = text.split(/\r?\n/);
    const contacts = [];
    const skipped = [];

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i].trim();
      if (!rawLine) continue;

      let name = '';
      let handleRaw = '';

      if (rawLine.includes('\t')) {
        const parts = rawLine.split('\t').map((p) => p.trim());
        handleRaw = parts[parts.length - 1];
        name = parts.slice(0, -1).join(' ').trim();
      } else if (rawLine.includes(',')) {
        const fields = splitCsvLine(rawLine);
        if (fields.length === 2) {
          name = fields[0];
          handleRaw = fields[1];
        } else if (fields.length > 2) {
          handleRaw = fields[fields.length - 1];
          name = fields.slice(0, -1).join(', ').trim();
        }
      } else {
        // Single handle or Instagram URL on a line
        const solo = cleanInstagramHandle(rawLine);
        if (solo) {
          contacts.push({ name: solo, handle: solo, rawHandle: rawLine });
        } else {
          skipped.push({ line: i + 1, raw: rawLine, reason: 'Invalid format' });
        }
        continue;
      }

      if (looksLikeHeader(name, handleRaw)) {
        continue;
      }

      const cleanedHandle = cleanInstagramHandle(handleRaw);
      if (!cleanedHandle) {
        skipped.push({ line: i + 1, raw: rawLine, reason: 'Invalid Instagram handle' });
        continue;
      }

      contacts.push({
        name: name || cleanedHandle,
        handle: cleanedHandle,
        rawHandle: handleRaw
      });
    }

    return { contacts, skipped };
  }

  function getTemplateForIndex(templates, index) {
    const valid = (Array.isArray(templates) ? templates : [])
      .map((t, idx) => ({ text: String(t || ''), slot: idx + 1 }))
      .filter((item) => item.text.trim().length > 0);

    if (valid.length === 0) {
      return { text: DEFAULT_TEMPLATES[0], slot: 1 };
    }

    const pos = Math.abs(Number(index) || 0) % valid.length;
    return valid[pos];
  }

  function renderMessage(template, name) {
    const safeName = (name || '').trim() || 'Sir/Madam';
    return String(template || '').replace(/\{name\}/gi, safeName);
  }

  function buildInstagramDmUrl(handle) {
    const clean = cleanInstagramHandle(handle);
    return `https://ig.me/m/${encodeURIComponent(clean)}`;
  }

  function buildInstagramProfileUrl(handle) {
    const clean = cleanInstagramHandle(handle);
    return `https://www.instagram.com/${encodeURIComponent(clean)}/`;
  }

  function getLocalDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function filterDuplicateHandles(existingContacts, newContacts) {
    const seen = new Set(
      (Array.isArray(existingContacts) ? existingContacts : [])
        .map((c) => cleanInstagramHandle(c && c.handle))
        .filter(Boolean)
    );
    const unique = [];
    let duplicateCount = 0;

    for (const contact of Array.isArray(newContacts) ? newContacts : []) {
      const handle = cleanInstagramHandle(contact && contact.handle);
      if (!handle) continue;
      if (seen.has(handle)) {
        duplicateCount += 1;
      } else {
        seen.add(handle);
        unique.push({ ...contact, handle });
      }
    }

    return { unique, duplicateCount };
  }

  return {
    DEFAULT_TEMPLATES,
    cleanInstagramHandle,
    splitCsvLine,
    parseInstagramContactsText,
    getTemplateForIndex,
    renderMessage,
    buildInstagramDmUrl,
    buildInstagramProfileUrl,
    getLocalDateKey,
    filterDuplicateHandles
  };
}));
