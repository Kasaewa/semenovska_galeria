// Wspólne funkcje sklepu: wczytanie produktów z Excela + koszyk
(() => {
  const C = window.SEMENOVSKA;
  const XLS = "produkty.xlsx", IMG = "img/", KEY = "semenovska_koszyk";

  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = p => {
    if (p === "" || p == null) return NaN;
    const n = Number(String(p).replace(/\s/g, "").replace(",", ".").replace(/[^\d.]/g, ""));
    return n > 0 ? n : NaN;
  };
  const zl = n => n.toLocaleString("pl-PL", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " zł";
  const slug = s => String(s).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const imgPath = f => /^https?:/.test(f) ? f : IMG + String(f).replace(/\.(jpe?g|png)$/i, ".webp");

  const loadXlsx = () => window.XLSX ? Promise.resolve() : new Promise((ok, no) => {
    const sc = document.createElement("script"); sc.src = "xlsx.full.min.js"; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc);
  });
  const fromApi = () => fetch(C.sklepApi + "?action=produkty&t=" + Date.now()).then(r => r.json()).then(d => {
    if (!d.ok) throw new Error(d.blad || "api");
    return d.produkty.map(p => {
      const status = String(p.status || "").toLowerCase();
      return { id: p.id, nazwa: p.nazwa, kat: String(p.kategoria || "").toLowerCase(), opis: p.opis, cenaTxt: p.cena,
        cena: num(p.cena), sold: status.startsWith("sprzed"), reserved: status.startsWith("zarezerw"), img: (p.zdjecia || []).map(imgPath) };
    });
  });

  let cache = null;
  function products() {
    if (cache) return cache;
    if (C.sklepApi) { cache = fromApi(); return cache; }
    cache = loadXlsx().then(() => fetch(XLS + "?v=" + Date.now()).then(r => { if (!r.ok) throw new Error("xlsx"); return r.arrayBuffer(); })).then(buf => {
      const wb = XLSX.read(buf, { type: "array" });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
      const seen = {};
      return rows.map(r => {
        const k = {};
        for (const key in r) k[key.trim().toLowerCase()] = typeof r[key] === "string" ? r[key].trim() : r[key];
        return k;
      }).filter(r => r.nazwa && String(r.status).toLowerCase() !== "ukryte").map(r => {
        let id = slug(r.nazwa) || "produkt";
        if (seen[id]) id += "-" + (++seen[id]); else seen[id] = 1;
        const status = String(r.status).toLowerCase();
        return {
          id, nazwa: String(r.nazwa), kat: String(r.kategoria || "").toLowerCase(), opis: r.opis,
          cenaTxt: r.cena, cena: num(r.cena), sold: status.startsWith("sprzed"), reserved: status.startsWith("zarezerw"),
          img: [r.zdjecie1, r.zdjecie2, r.zdjecie3, r.zdjecie4].filter(Boolean).map(imgPath)
        };
      });
    });
    return cache;
  }

  // ---- koszyk (każda sztuka jest jedna, więc tylko lista id) ----
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return mem; } };
  let mem = [];
  const write = a => { mem = a; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} badge(); };
  const cart = {
    ids: () => read(),
    has: id => read().includes(id),
    add: id => { const a = read(); if (!a.includes(id)) a.push(id); write(a); },
    remove: id => write(read().filter(x => x !== id)),
    set: a => write(a),
    clear: () => write([])
  };
  function badge() {
    const n = read().length;
    document.querySelectorAll("[data-cart-count]").forEach(e => e.textContent = n ? n : "");
  }
  addEventListener("storage", badge);
  document.addEventListener("DOMContentLoaded", badge);

  products.reset = () => { cache = null; };
  window.Shop = { C, esc, num, zl, products, cart, badge };
})();
