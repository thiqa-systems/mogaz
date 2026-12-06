// تطبيق اللغة والوضع وحجم الخط قبل الرسم لتجنب الوميض
(function(){ var t = "auto", f = 16, l = "ar"; try { t = JSON.parse(localStorage.getItem("mogaz.theme")) || "auto"; f = +JSON.parse(localStorage.getItem("mogaz.fs")) || 16; l = JSON.parse(localStorage.getItem("mogaz.lang")) || "ar"; } catch(e){}
  var dark = t === "dark" || (t === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches), r = document.documentElement;
  r.setAttribute("data-theme", dark ? "dark" : "light"); r.style.setProperty("--fs", f + "px");
  if (l === "en") { r.lang = "en"; r.dir = "ltr"; } })();
