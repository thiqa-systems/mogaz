// خطوط كل قالب تصميم: بتتحمّل بس لما القالب يتختار
window.MOGAZ_SKIN_FONTS = {
  modern: "https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;500;600;700&display=swap",
  egypt: "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@400;500;600;700&display=swap",
  fantasy: "https://fonts.googleapis.com/css2?family=Marhey:wght@400;600;700&family=Readex+Pro:wght@400;500;600;700&display=swap"
};
// ألوان شريط الموبايل لكل قالب [نهاري، ليلي]
window.MOGAZ_SKIN_BAR = { classic: ["#0A4F52", "#0C1518"], modern: ["#0E1116", "#0A0B0F"], egypt: ["#0C2244", "#070E1C"], fantasy: ["#3B0B8C", "#1A0B45"] };
// تطبيق اللغة والوضع وحجم الخط قبل الرسم لتجنب الوميض
(function(){ var t = "auto", f = 16, l = "ar"; try { t = JSON.parse(localStorage.getItem("mogaz.theme")) || "auto"; f = +JSON.parse(localStorage.getItem("mogaz.fs")) || 16; l = JSON.parse(localStorage.getItem("mogaz.lang")) || "ar"; } catch(e){}
  var dark = t === "dark" || (t === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches), r = document.documentElement;
  r.setAttribute("data-theme", dark ? "dark" : "light"); r.style.setProperty("--fs", f + "px");
  if (l === "en") { r.lang = "en"; r.dir = "ltr"; }
  // قالب التصميم + خطوطه (قبل الرسم عشان مفيش وميض)
  var sk = "classic"; try { sk = JSON.parse(localStorage.getItem("mogaz.skin")) || "classic"; } catch(e){}
  if (window.MOGAZ_SKIN_FONTS && Object.prototype.hasOwnProperty.call(MOGAZ_SKIN_FONTS, sk) && typeof MOGAZ_SKIN_FONTS[sk] === "string") {
    r.setAttribute("data-skin", sk);
    var ln = document.createElement("link"); ln.rel = "stylesheet"; ln.id = "skinFont"; ln.href = MOGAZ_SKIN_FONTS[sk]; document.head.appendChild(ln);
  } })();
