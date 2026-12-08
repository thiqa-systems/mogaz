// منطق التطبيق كله. الأخبار تبقى بالعربي، والواجهة عربي/إنجليزي.
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var qsa = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------- تخزين محلي آمن ----------
  // يرجع القيمة الافتراضية لو المخزّن تالف أو من نوع مختلف
  function load(k, d){ try { var v = localStorage.getItem("mogaz." + k); if (v == null) return d; v = JSON.parse(v);
    var want = d === null ? "object" : Array.isArray(d) ? "array" : typeof d, got = v === null ? "null" : Array.isArray(v) ? "array" : typeof v;
    return got === want ? v : d; } catch(e){ return d; } }
  function save(k, v){ try { localStorage.setItem("mogaz." + k, JSON.stringify(v)); } catch(e){} }

  // ---------- النصوص (عربي / إنجليزي). الأخبار نفسها تبقى بالعربي. ----------
  var I18N = {
    ar: { app:"موجز الصباح", install:"ثبّت التطبيق على موبايلك", updated:"آخر تحديث ", loading:"جارٍ التحميل…",
      g1:"مساء الخير، دي أحدث الأخبار", g2:"صباح الخير، ده موجز النهارده", g3:"نهارك سعيد، ده آخر جديد", g4:"مساء الخير، ده موجز اليوم",
      newsAr:"", searchNews:"ابحث في الأخبار…", all:"الكل", sources:" مصادر", more:"الكل ‹", inMinute:"في دقيقة", impact:"ماذا يعني لك", isNew:"جديد",
      noNews:"لا توجد أخبار في هذا القسم الآن.", noResults:"مفيش نتائج لـ «%s»", loadFail:"تعذّر تحميل الأخبار. تأكد من الاتصال بالإنترنت ثم افتح التطبيق مرة أخرى.",
      save:"حفظ", share:"مشاركة", saved:"اتحفظ ✓", unsaved:"اتشال من المحفوظ", copied:"اتنسخ الرابط", copyFail:"تعذّر النسخ", refreshed:"اتحدّث ✓", offline:"مفيش اتصال بالإنترنت",
      pricesToday:"الأسعار اليوم", pMarkets:"الذهب والعملات", pFood:"الطعام", pInd:"مؤشرات مصر", gGold:"الذهب", gFx:"العملات مقابل الجنيه", gGlobal:"الأسواق والسلع", lastVal:"آخر قيمة", noPrices:"الأسعار غير متاحة الآن.",
      marketsNote:"التغير مقارنة بإغلاق اليوم السابق. أسعار الذهب المحلية تقديرية من السعر العالمي وسعر الدولار الرسمي، وسعر محلات الصاغة يختلف (مصنعية ودمغة وفرق سوق). ليست نصيحة استثمارية.",
      foodTitle:"متوسط أسعار الطعام الأساسي", asOfItem:"آخر سعر متاح: %s", foodAsOf:"متوسط سعر التجزئة بتاريخ %s", foodNote:"المتوسط على مستوى الجمهورية ويتحدّث آلياً كل يوم، والسعر بيختلف حسب المنطقة والماركة والمحل.", toBasket:"احسب سلتك الشهرية ‹",
      indTitle:"مؤشرات مصر الأساسية",
      calcTitle:"الحاسبات", calcSub:"بأسعار آخر تحديث، وتقدر تعدّل أي رقم بنفسك.", cGold:"الذهب", cFx:"العملات", cSave:"الادخار", cBasket:"سلة الطعام",
      goldCalc:"حاسبة الذهب", gValue:"قيمة الذهب", gGrams:"كام جرام بمبلغ", k24:"عيار 24", k21:"عيار 21", k18:"عيار 18", kPound:"جنيه ذهب",
      weight:"الوزن", count:"العدد", gramU:"جرام", poundU:"جنيه", budget:"المبلغ المتاح", making:"المصنعية للجرام", makingP:"المصنعية للجنيه", gramPrice:"سعر الجرام", poundPrice:"سعر الجنيه الذهب",
      egp:"ج.م", typePrice:"اكتب سعر الجرام لحساب القيمة.", total:"إجمالي السعر", goldVal:"قيمة الذهب", makingT:"المصنعية", inUsd:"بالدولار", sellToday:"لو بعته النهارده تقريباً", canBuy:"تقدر تشتري حوالي", perUnitAll:"سعر الـ%s شامل المصنعية", orOz:"أو بالأونصة", ozU:"أونصة",
      goldNote:"سعر الجرام يُملأ تلقائياً من السعر التقديري، وتقدر تكتب سعر المحل. الجنيه الذهب = 8 جرامات عيار 21. عند البيع عادة لا تُسترد المصنعية.",
      fxCalc:"محوّل العملات", amount:"المبلغ", from:"من", to:"إلى", swapCur:"تبديل العملتين", fxNA:"أسعار العملات غير متاحة الآن.", fxNote:"الأسعار الرسمية من آخر تحديث، وقد تختلف عن أسعار البنوك وشركات الصرافة.",
      saveCalc:"حاسبة الشهادات والودائع", annualRate:"العائد السنوي", duration:"المدة", yearU:"سنة", payout:"صرف العائد", pMonthly:"شهري", pQuarterly:"ربع سنوي", pYearly:"سنوي", pCompound:"تراكمي (إعادة استثمار سنوياً)",
      needAmt:"اكتب المبلغ والمدة.", totalRet:"إجمالي العائد بعد %s", retEvery:"العائد كل %s", month:"شهر", q3:"3 شهور", year:"سنة", endAmt:"المبلغ في النهاية", retUsd:"العائد بالدولار بسعر اليوم", realRet:"العائد الحقيقي بعد التضخم (%s%)", perYear:"% سنوياً",
      saveNote:"حساب تقريبي قبل أي ضرائب أو رسوم. العائد الحقيقي يطرح أثر آخر رقم تضخم منشور.",
      basketCalc:"سلة الطعام الشهرية", basketSub:"اكتب الكمية اللي بتشتريها في الشهر من كل سلعة.", basketTotal:"تكلفة السلة في الشهر", perDay:"في اليوم تقريباً", basketUsd:"بالدولار", basketItems:"عدد السلع", basketSrc:"بمتوسط أسعار %s من %s.",
      kg:"كجم", l:"لتر", egg:"بيضة",
      reTitle:"العقارات", reSub:"أخبار السوق العقاري وحاسبات للتقسيط والعائد.", tNews:"الأخبار", tInst:"التقسيط", tYield:"العائد الإيجاري", reEmpty:"أخبار العقارات هتظهر هنا مع التحديث الجاي.",
      instCalc:"حاسبة تقسيط الوحدة", unitPrice:"سعر الوحدة", down:"المقدم", instYears:"مدة التقسيط", instFreq:"الأقساط", fMonthly:"شهرية", fQuarterly:"ربع سنوية", fHalf:"نصف سنوية", fYearly:"سنوية",
      maint:"وديعة الصيانة", area:"المساحة (اختياري)", m2:"م²", instRate:"فائدة سنوية (لو فيه)", needPrice:"اكتب سعر الوحدة.", instOf:"قيمة القسط %s", iMonthly:"الشهري", iQuarterly:"الربع سنوي", iHalf:"النصف سنوي", iYearly:"السنوي",
      monthlyEq:"ما يعادل شهرياً", downT:"المقدم", nInst:"عدد الأقساط", instU:"قسط", maintT:"وديعة الصيانة", totalPaid:"إجمالي المدفوع", interestPart:"منها فوائد", ppm:"سعر المتر", unitUsd:"سعر الوحدة بالدولار اليوم",
      instNote:"أغلب المطورين يقسّطون بدون فائدة معلنة (السعر نفسه فيه تكلفة التمويل). لو فيه تمويل عقاري بفائدة اكتبها ليُحسب القسط المتساوي.",
      yieldCalc:"العائد الإيجاري", buyPrice:"سعر الشراء", rent:"الإيجار الشهري", costs:"مصاريف سنوية", pctRent:"% من الإيجار", occ:"شهور الإشغال", of12:"من 12",
      needRent:"اكتب السعر والإيجار.", netYield:"صافي العائد السنوي", grossYield:"العائد الإجمالي", netRent:"صافي الإيجار في السنة", payback:"سنين استرداد الثمن", vsDep:"مقابل فائدة الإيداع (%s%)", higher:"أعلى بـ ", lower:"أقل بـ ", pts:" نقطة",
      yieldNote:"المقارنة مع فائدة الإيداع للإيضاح فقط؛ العقار له أيضاً عائد من ارتفاع السعر ومخاطر سيولة مختلفة. ليست نصيحة استثمارية.",
      jobsTitle:"الوظائف", jobsSub:"أحدث الوظائف والمسابقات، والمطلوب في السوق، ومنين تقدّم.", jLatest:"الأحدث", latestJobsH:"أحدث الوظائف", jDemand:"المطلوب", jApply:"قدّم منين", jAi:"تدريب AI",
      aiOpenH:"وظائف مفتوحة الآن", aiAr:"عربي أو متاحة في مصر", aiAll:"عن بُعد للجميع", aiCount:"%s وظيفة · تتحدّث كل ساعتين من مواقع الشركات الرسمية", aiEmpty:"الوظائف هتظهر هنا مع التحديث الجاي.", aiPlatH:"منصات تدريب الذكاء الاصطناعي", aiFeatH:"وظائف مختارة", refTag:"إحالة", aiTipsH:"قبل ما تبدأ", searchJobs:"ابحث: محاسب، سائق، مهندس…",
      jobsEmpty:"أخبار الوظائف هتظهر هنا مع التحديث الجاي.", jobsDemandH:"سوق العمل في أرقام (المركز المصري للدراسات الاقتصادية، الربع الأول 2026)", trendsH:"الأكثر طلباً في إعلانات الوظائف الآن", trendsSub:"محسوب آلياً من %s إعلان وخبر وظائف في آخر 30 يوم، ويتحدّث باستمرار.", autoTag:"تحديث آلي", whiteH:"الأكثر طلباً في الوظائف المكتبية", blueH:"الأكثر طلباً في الوظائف الفنية والحرفية", officialH:"منصات رسمية (مجانية)", privateH:"مواقع التوظيف الخاصة", tipsH:"قبل ما تقدّم", srcL:"المصدر: ",
      svcTitle:"خدماتك", svcSub:"أرقام وخطوات لمشاكل البناء والكهرباء والمياه والغاز والضرائب والإسكان الاجتماعي.", emergency:"أرقام الطوارئ", latestFor:"آخر الأخبار", svcNewsH:"أخبار تهم المواطن", noteH:"مهم: ", reviewed:"آخر مراجعة للمعلومات: %s. الأرقام والروابط رسمية، لكن المواعيد والشروط بتتغير، فتأكد من الجهة قبل أي إجراء.",
      savedTitle:"الأخبار المحفوظة", clearAll:"مسح الكل", savedEmpty:"لسه ما حفظتش أخبار. اضغط علامة الحفظ جنب أي خبر عشان ترجعله بعدين.", cleared:"اتمسح المحفوظ",
      nNews:"الأخبار", nPrices:"الأسعار", nCalc:"الحاسبات", nRe:"العقارات", nJobs:"الوظائف", nSvc:"خدماتك", nav:"التنقل",
      settings:"الإعدادات", language:"اللغة", theme:"المظهر", thAuto:"تلقائي", thLight:"نهاري", thDark:"ليلي", textSize:"حجم الخط", langNote:"اللغة الإنجليزية للواجهة فقط؛ الأخبار تظهر بلغتها الأصلية (العربية).",
      savedBtn:"المحفوظ", settingsBtn:"الإعدادات", refreshBtn:"تحديث",
      lockH:"فيه %s وظيفة كمان مستنياك في التطبيق", lockSub:"نزّل التطبيق مجاناً عشان تشوف كل الوظايف وتقدّم عليها، وأول ما تنزل وظيفة جديدة هتلاقيها.", instH:"نزّل تطبيق موجز على موبايلك", instSub:"مجاني، من غير تسجيل، ومساحته صغيرة. يفتح من الشاشة الرئيسية زي أي تطبيق.", instGo:"تنزيل التطبيق", instLater:"مش دلوقتي", close:"إغلاق",
      iosS1:"اضغط زرار المشاركة تحت في Safari", iosS2:"اختار «إضافة إلى الشاشة الرئيسية»", iosS3:"اضغط «إضافة»… وخلاص!",
      inappS1:"اضغط على النقط (⋯) فوق", inappS2:"اختار «فتح في المتصفح» (Chrome أو Safari)", inappS3:"هتلاقي زرار «تنزيل التطبيق» هناك",
      andS1:"افتح قايمة المتصفح (⋮) فوق", andS2:"اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»", installed:"اتثبّت ✓",
      foot1:"العناوين من مصادرها المذكورة، والضغط على الخبر يفتحه في موقع المصدر. الجمع والترتيب آليان بدون تحرير بشري.", foot2:"فقرة «ماذا يعني لك» إن ظهرت يكتبها مساعد آلي من العناوين فقط، وليست نصيحة استثمارية." },
    en: { app:"Mogaz", install:"Install the app", updated:"Updated ", loading:"Loading…",
      g1:"Good evening, here's the latest", g2:"Good morning, here's today's brief", g3:"Good afternoon, here's what's new", g4:"Good evening, here's today's brief",
      newsAr:"Headlines are shown in their original language (Arabic).", searchNews:"Search the news…", all:"All", sources:" sources", more:"All ›", inMinute:"In a minute", impact:"What it means for you", isNew:"New",
      noNews:"No news in this section right now.", noResults:"No results for “%s”", loadFail:"Couldn't load the news. Check your connection and open the app again.",
      save:"Save", share:"Share", saved:"Saved ✓", unsaved:"Removed from saved", copied:"Link copied", copyFail:"Couldn't copy", refreshed:"Updated ✓", offline:"No internet connection",
      pricesToday:"Today's prices", pMarkets:"Gold & FX", pFood:"Food", pInd:"Egypt indicators", gGold:"Gold", gFx:"Currencies vs. EGP", gGlobal:"Markets & commodities", lastVal:"Last value", noPrices:"Prices aren't available right now.",
      marketsNote:"Change vs. the previous close. Local gold prices are estimates from the global price and the official dollar rate; jewelers' prices differ (making fees, hallmark, market spread). Not investment advice.",
      foodTitle:"Average basic food prices", asOfItem:"Latest available: %s", foodAsOf:"Average retail price as of %s", foodNote:"National average, updated automatically every day; prices vary by area, brand and shop.", toBasket:"Work out your monthly basket ›",
      indTitle:"Egypt key indicators",
      calcTitle:"Calculators", calcSub:"Using the latest prices; you can edit any number yourself.", cGold:"Gold", cFx:"Currency", cSave:"Savings", cBasket:"Food basket",
      goldCalc:"Gold calculator", gValue:"Gold value", gGrams:"Grams for a budget", k24:"24K", k21:"21K", k18:"18K", kPound:"Gold pound",
      weight:"Weight", count:"Count", gramU:"g", poundU:"pcs", budget:"Budget", making:"Making fee per gram", makingP:"Making fee per piece", gramPrice:"Price per gram", poundPrice:"Gold pound price",
      egp:"EGP", typePrice:"Enter the gram price to calculate.", total:"Total price", goldVal:"Gold value", makingT:"Making fees", inUsd:"In dollars", sellToday:"If you sold it today, roughly", canBuy:"You can buy about", perUnitAll:"Price per %s incl. making fee", orOz:"Or in ounces", ozU:"oz",
      goldNote:"The gram price is filled from the estimated price; you can type your jeweler's price. A gold pound = 8 grams of 21K. Making fees are usually not refunded when selling.",
      fxCalc:"Currency converter", amount:"Amount", from:"From", to:"To", swapCur:"Swap currencies", fxNA:"Exchange rates aren't available right now.", fxNote:"Official rates from the latest update; banks and exchange offices may differ.",
      saveCalc:"Certificates & deposits", annualRate:"Annual return", duration:"Term", yearU:"yrs", payout:"Payout", pMonthly:"Monthly", pQuarterly:"Quarterly", pYearly:"Yearly", pCompound:"Compounded yearly",
      needAmt:"Enter the amount and term.", totalRet:"Total return after %s", retEvery:"Return every %s", month:"month", q3:"3 months", year:"year", endAmt:"Final amount", retUsd:"Return in dollars at today's rate", realRet:"Real return after inflation (%s%)", perYear:"% a year",
      saveNote:"Rough estimate before any taxes or fees. The real return subtracts the latest published inflation rate.",
      basketCalc:"Monthly food basket", basketSub:"Enter how much of each item you buy per month.", basketTotal:"Basket cost per month", perDay:"Per day, roughly", basketUsd:"In dollars", basketItems:"Items", basketSrc:"Using average prices of %s from %s.",
      kg:"kg", l:"L", egg:"egg",
      reTitle:"Real estate", reSub:"Property market news plus installment and yield calculators.", tNews:"News", tInst:"Installments", tYield:"Rental yield", reEmpty:"Real-estate news will appear here with the next update.",
      instCalc:"Unit installment calculator", unitPrice:"Unit price", down:"Down payment", instYears:"Installment term", instFreq:"Installments", fMonthly:"Monthly", fQuarterly:"Quarterly", fHalf:"Semi-annual", fYearly:"Yearly",
      maint:"Maintenance deposit", area:"Area (optional)", m2:"m²", instRate:"Annual interest (if any)", needPrice:"Enter the unit price.", instOf:"%s installment", iMonthly:"Monthly", iQuarterly:"Quarterly", iHalf:"Semi-annual", iYearly:"Yearly",
      monthlyEq:"Monthly equivalent", downT:"Down payment", nInst:"Number of installments", instU:"", maintT:"Maintenance deposit", totalPaid:"Total paid", interestPart:"Of which interest", ppm:"Price per m²", unitUsd:"Unit price in dollars today",
      instNote:"Most developers sell on installments with no stated interest (the financing cost is built into the price). If you have a mortgage with interest, enter it to compute an equal installment.",
      yieldCalc:"Rental yield", buyPrice:"Purchase price", rent:"Monthly rent", costs:"Annual costs", pctRent:"% of rent", occ:"Occupied months", of12:"of 12",
      needRent:"Enter the price and rent.", netYield:"Net annual yield", grossYield:"Gross yield", netRent:"Net rent per year", payback:"Years to recover the price", vsDep:"vs. deposit rate (%s%)", higher:"Higher by ", lower:"Lower by ", pts:" pts",
      yieldNote:"The deposit-rate comparison is illustrative only; property also earns from price growth and carries different liquidity risks. Not investment advice.",
      jobsTitle:"Jobs", jobsSub:"Latest jobs and competitions, what the market wants, and where to apply.", jLatest:"Latest", latestJobsH:"Latest jobs", jDemand:"In demand", jApply:"Apply", jAi:"AI training",
      aiOpenH:"Open roles now", aiAr:"Arabic or open in Egypt", aiAll:"Global remote", aiCount:"%s roles · refreshed every 2 hours from companies' official job boards", aiEmpty:"Roles will appear here with the next update.", aiPlatH:"AI training platforms", aiFeatH:"Featured roles", refTag:"Referral", aiTipsH:"Before you start", searchJobs:"Search (Arabic): محاسب، سائق، مهندس…",
      jobsEmpty:"Job news will appear here with the next update.", jobsDemandH:"The job market in numbers (ECES, Q1 2026)", trendsH:"Most-wanted roles in job ads right now", trendsSub:"Computed automatically from %s job ads and news over the last 30 days, updated continuously.", autoTag:"Auto-updated", whiteH:"Most-wanted white-collar jobs", blueH:"Most-wanted blue-collar jobs", officialH:"Official platforms (free)", privateH:"Private job sites", tipsH:"Before you apply", srcL:"Source: ",
      svcTitle:"Citizen services", svcSub:"Hotlines and steps for building, electricity, water, gas, taxes and social housing.", emergency:"Emergency numbers", latestFor:"Latest news", svcNewsH:"News for citizens", noteH:"Important: ", reviewed:"Information last reviewed: %s. Numbers and links are official, but deadlines and conditions change, so confirm with the authority before acting.",
      savedTitle:"Saved news", clearAll:"Clear all", savedEmpty:"No saved news yet. Tap the bookmark next to any story to come back to it later.", cleared:"Saved list cleared",
      nNews:"News", nPrices:"Prices", nCalc:"Tools", nRe:"Property", nJobs:"Jobs", nSvc:"Services", nav:"Navigation",
      settings:"Settings", language:"Language", theme:"Appearance", thAuto:"Auto", thLight:"Light", thDark:"Dark", textSize:"Text size", langNote:"English applies to the app interface only; news stays in its original language (Arabic).",
      savedBtn:"Saved", settingsBtn:"Settings", refreshBtn:"Refresh",
      lockH:"%s more jobs are waiting in the app", lockSub:"Install the free app to see and apply to every job, and catch new ones as soon as they're posted.", instH:"Get the Mogaz app on your phone", instSub:"Free, no sign-up, tiny download. Opens from your home screen like any app.", instGo:"Install the app", instLater:"Not now", close:"Close",
      iosS1:"Tap the Share button at the bottom of Safari", iosS2:"Choose “Add to Home Screen”", iosS3:"Tap “Add”, and you're done!",
      inappS1:"Tap the dots (⋯) at the top", inappS2:"Choose “Open in browser” (Chrome or Safari)", inappS3:"You'll find the “Install the app” button there",
      andS1:"Open the browser menu (⋮) at the top", andS2:"Choose “Install app” or “Add to Home screen”", installed:"Installed ✓",
      foot1:"Headlines come from the sources named; tapping one opens it on the source's site. Collection and ranking are automatic, with no human editing.", foot2:"The 'What it means for you' note, when shown, is written by an AI assistant from headlines only and is not investment advice." }
  };
  var SEC_EN = { egypt:"Egypt", economy:"Economy & markets", citizen:"Citizen", jobs:"Jobs", realestate:"Real estate", world:"World", tech:"Tech", sports:"Sports" };
  var MK_EN = { usdegp:["USD / EGP","EGP"], gold21:["Gold 21K (est.)","EGP/g"], gold24:["Gold 24K (est.)","EGP/g"], gold18:["Gold 18K (est.)","EGP/g"], goldpound:["Gold pound (est.)","EGP"],
    gold:["Gold (global)","$/oz"], euregp:["EUR / EGP","EGP"], saregp:["SAR / EGP","EGP"], aedegp:["AED / EGP","EGP"], kwdegp:["KWD / EGP","EGP"], gbpegp:["GBP / EGP","EGP"],
    egx30:["EGX30","pts"], eurusd:["EUR / USD","$"], brent:["Brent crude","$/bbl"], sp500:["S&P 500","pts"], btc:["Bitcoin","$"] };
  var lang = load("lang", "ar") === "en" ? "en" : "ar";
  function t(k, a, b){ var s = I18N[lang][k] != null ? I18N[lang][k] : (I18N.ar[k] || ""); if (a != null) s = s.replace("%s", a); if (b != null) s = s.replace("%s", b); return s; }
  function L(o){ return o ? (o[lang] != null ? o[lang] : o.ar) : ""; } // حقل ثنائي اللغة
  function LOC(){ return lang === "en" ? "en-US" : "ar-EG"; }

  // ---------- أيقونات ----------
  var P = {
    news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M8 9h5M8 13h5M8 16h3"/>',
    chart:'<path d="M4 19h16"/><path d="M6 15l4-5 3 3 5-7"/><path d="M15 6h3v3"/>',
    calc:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7h8"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01M8.5 18h.01M12 18h.01"/>',
    building:'<path d="M4 21V8l7-4v17"/><path d="M11 21h9V11l-9-3"/><path d="M7 10h1M7 13h1M7 16h1M14 13h2M14 16h2"/>',
    bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>',
    x:'<path d="M6 6l12 12M18 6L6 18"/>',
    gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    refresh:'<path d="M20 11a8 8 0 0 0-14.8-3.5"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.8 3.5"/><path d="M20 20v-4h-4"/>',
    share:'<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
    coin:'<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
    swap:'<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
    bank:'<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
    key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/>',
    spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    brief:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M3 13h18"/>',
    shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    basket:'<path d="M3 10h18l-2 10H5z"/><path d="M8 10l4-6 4 6"/><path d="M9 14v3M15 14v3M12 14v3"/>',
    bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    flame:'<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 0 2 1 3 2.5 3 0-3-1-5 0-8z"/>',
    receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    install:'<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 19h14"/>',
    shareIos:'<path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>',
    plusSq:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
    dots:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
    chev:'<path d="M6 9l6 6 6-6"/>'
  };
  function icon(n){ return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || "") + "</svg>"; }
  qsa("[data-ico]").forEach(function(e){ e.insertAdjacentHTML("afterbegin", icon(e.getAttribute("data-ico"))); });
  $("btnRefresh").innerHTML = icon("refresh"); $("btnSettings").innerHTML = icon("gear");
  $("btnSaved").innerHTML = icon("bookmark") + '<i class="badge" id="savedBadge" hidden></i>';
  qsa(".sico").forEach(function(e){ e.innerHTML = icon("search"); }); qsa(".qclr").forEach(function(e){ e.innerHTML = icon("x"); });
  $("fxSwap").innerHTML = icon("swap");

  function applyLang(){
    var r = document.documentElement; r.lang = lang; r.dir = lang === "en" ? "ltr" : "rtl";
    document.title = t("app");
    qsa("[data-t]").forEach(function(e){ e.textContent = t(e.getAttribute("data-t")); });
    qsa("[data-tp]").forEach(function(e){ e.placeholder = t(e.getAttribute("data-tp")); });
    qsa("[data-only]").forEach(function(e){ e.hidden = e.getAttribute("data-only") !== lang; });
    $("minuteH").innerHTML = icon("spark"); $("minuteH").appendChild(document.createTextNode(t("inMinute")));
    [["btnSaved", "savedBtn"], ["btnSettings", "settingsBtn"], ["btnRefresh", "refreshBtn"], ["fxSwap", "swapCur"]].forEach(function(p){ $(p[0]).setAttribute("aria-label", t(p[1])); $(p[0]).title = t(p[1]); });
    $("navBar").setAttribute("aria-label", t("nav"));
  }

  var state = { view: "news", sec: "all", q: "", jq: "", data: null, svc: null, jobs: null, food: null,
    saved: load("saved", {}), calc: load("calc", "gold"), re: "news", jt: "latest", pt: "markets", karat: load("karat", "21"), gmode: "value", basket: load("basket", {}) };

  var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  var UA = navigator.userAgent || "";
  var isIOS = /iPad|iPhone|iPod/.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|TikTok|musical_ly|Twitter|WhatsApp/i.test(UA); // متصفحات جوه التطبيقات مبتعرفش تثبّت
  var isMobile = isIOS || /Android|Mobile/i.test(UA);
  // الوظائف كاملة لمن ثبّت التطبيق فقط (على الموبايل). على الكمبيوتر تظهر كلها.
  var JOBS_LOCKED = !standalone && isMobile;
  var PREVIEW = 3;
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function ago(iso){
    var tm = Date.parse(iso); if (!isFinite(tm)) return "";
    var rtf = ("Intl" in window && Intl.RelativeTimeFormat) ? new Intl.RelativeTimeFormat(LOC(), { numeric: "auto" }) : null;
    var mins = Math.round((tm - Date.now()) / 60000);
    if (!rtf) return new Date(tm).toLocaleString(LOC());
    if (Math.abs(mins) < 60) return rtf.format(mins, "minute");
    var hrs = Math.round(mins / 60);
    if (Math.abs(hrs) < 24) return rtf.format(hrs, "hour");
    return rtf.format(Math.round(hrs / 24), "day");
  }
  function fmtDate(iso){ var d = new Date(String(iso).length === 10 ? iso + "T12:00:00" : iso); return isFinite(d) ? d.toLocaleDateString(LOC(), { day: "numeric", month: "long", year: "numeric" }) : iso; }
  function safe(u){ return /^https?:\/\//i.test(u || "") ? u : null; }
  function nf(v, d){ return Number(v).toLocaleString(LOC(), { maximumFractionDigits: d == null ? 2 : d, minimumFractionDigits: 0 }); }
  function money(v, d){ return isFinite(v) ? nf(v, d == null ? 0 : d) : "—"; }
  function num(id){
    var s = String($(id).value || "").replace(/[٠-٩]/g, function(c){ return c.charCodeAt(0) - 0x660; })
      .replace(/[۰-۹]/g, function(c){ return c.charCodeAt(0) - 0x6F0; }).replace(/[٬,\s]/g, "").replace(/٫/g, ".");
    var n = parseFloat(s); return isFinite(n) ? n : 0;
  }
  var toastT; function toast(msg){ var e = $("toast"); e.textContent = msg; e.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function(){ e.classList.remove("show"); }, 2000); }
  function norm(s){ return String(s || "").replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase(); }
  function link(url, cls, text){ var a = el("a", cls, text); if (safe(url)){ a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; } return a; }

  // ---------- الرأس ----------
  function header(){
    var h = new Date().getHours();
    $("greet").textContent = t(h < 5 ? "g1" : h < 12 ? "g2" : h < 17 ? "g3" : "g4");
    var d = new Date(), txt = d.toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    try { txt += " · " + d.toLocaleDateString(LOC() + "-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }); } catch(e){}
    $("today").textContent = txt;
    $("updated").textContent = state.data ? t("updated") + ago(state.data.updated) : t("loading");
  }

  // ---------- الإعدادات ----------
  function themeNow(){ var th = load("theme", "auto"); return th === "dark" || (th === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); }
  function applyTheme(){ document.documentElement.setAttribute("data-theme", themeNow() ? "dark" : "light"); }
  function segPick(boxId, attr, cur){ qsa("#" + boxId + " button").forEach(function(b){ b.setAttribute("aria-pressed", String(b.getAttribute(attr)) === String(cur) ? "true" : "false"); }); }
  function renderSheet(){ segPick("langSeg", "data-l", lang); segPick("themeSeg", "data-th", load("theme", "auto")); segPick("fsSeg", "data-fs", load("fs", 16)); }
  function openSheet(open){ $("sheetWrap").hidden = !open; if (open) renderSheet(); }
  $("btnSettings").addEventListener("click", function(){ openSheet(true); });
  $("sheetBg").addEventListener("click", function(){ openSheet(false); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") openSheet(false); });
  qsa("#langSeg button").forEach(function(b){ b.addEventListener("click", function(){ lang = b.getAttribute("data-l"); save("lang", lang); applyLang(); renderSheet(); render(); if (!$("instWrap").hidden) renderInst(); }); });
  qsa("#themeSeg button").forEach(function(b){ b.addEventListener("click", function(){ save("theme", b.getAttribute("data-th")); applyTheme(); renderSheet(); }); });
  qsa("#fsSeg button").forEach(function(b){ b.addEventListener("click", function(){ var f = +b.getAttribute("data-fs"); save("fs", f); document.documentElement.style.setProperty("--fs", f + "px"); renderSheet(); }); });
  $("btnSaved").addEventListener("click", function(){ go("saved"); });
  applyTheme(); applyLang();

  // ---------- الأسعار ----------
  var GROUP_OF = { usdegp: "fx", euregp: "fx", saregp: "fx", aedegp: "fx", kwdegp: "fx", gbpegp: "fx", gold21: "gold", gold24: "gold", gold18: "gold", goldpound: "gold", gold: "gold" };
  var HOME = { usdegp: 1, gold21: 1, gold24: 1, gold: 1, egx30: 1, brent: 1, btc: 1 };
  function markets(){ return (state.data && state.data.markets) || []; }
  function mk(id){ var m = markets().filter(function(x){ return x.id === id; })[0]; return m && isFinite(m.value) ? m.value : null; }
  function mName(x){ return lang === "en" && MK_EN[x.id] ? MK_EN[x.id][0] : x.name; }
  function mSrc(x){ return lang === "en" && /[\u0600-\u06FF]/.test(x.source || "") ? "Derived from global gold & USD rate" : (x.source || ""); }
  function mUnit(x){ return lang === "en" && MK_EN[x.id] ? MK_EN[x.id][1] : (x.unit || ""); }
  function gram(k){
    var g24 = mk("gold24"), g21 = mk("gold21");
    if (k === "24") return g24 || (g21 && g21 / 0.875 * 0.999);
    if (k === "21") return g21 || (g24 && g24 / 0.999 * 0.875);
    if (k === "18") return mk("gold18") || (g24 && g24 / 0.999 * 0.75) || (g21 && g21 / 0.875 * 0.75);
    if (k === "pound") { var x = gram("21"); return x && x * 8; }
    return null;
  }
  function chg(x){
    var c = el("span", "chg");
    if (typeof x.change === "number"){ var up = x.change > 0, dn = x.change < 0; c.className += up ? " up" : dn ? " down" : "";
      c.textContent = (up ? "▲ +" : dn ? "▼ " : "") + x.change.toFixed(2) + "%"; }
    else c.textContent = x.stale ? t("lastVal") : "—";
    return c;
  }
  function renderTicker(){
    var tk = $("ticker"); tk.textContent = "";
    markets().filter(function(x){ return x.home || (x.home === undefined && HOME[x.id]); }).forEach(function(x){
      var b = el("button", "tile" + (x.stale ? " stale" : "")); b.type = "button";
      b.title = mSrc(x) + (x.asOf ? " · " + new Date(x.asOf).toLocaleString(LOC()) : "");
      b.appendChild(el("span", "n", mName(x).replace(" (تقديري)", "").replace(" (est.)", "")));
      var v = el("span", "v", nf(x.value)); v.appendChild(el("span", "u", mUnit(x))); b.appendChild(v);
      b.appendChild(chg(x));
      b.addEventListener("click", function(){ if (GROUP_OF[x.id] === "gold") { state.calc = "gold"; go("calc"); } else go("prices"); });
      tk.appendChild(b);
    });
    tk.hidden = !tk.children.length;
  }
  function renderPrices(){
    seg("priceSeg", "data-p", state.pt, "[data-pp]", function(v){ state.pt = v; renderPrices(); });
    $("pricesUpd").textContent = state.data ? t("updated") + ago(state.data.updated) : "";
    var box = $("groups"); box.textContent = "";
    [["gold", "gGold", "coin"], ["fx", "gFx", "swap"], ["global", "gGlobal", "chart"]].forEach(function(g){
      var items = markets().filter(function(x){ return (x.group || GROUP_OF[x.id] || "global") === g[0]; });
      if (!items.length) return;
      var c = el("div", "card group"), h = el("h2", "h2"); h.innerHTML = icon(g[2]); h.appendChild(document.createTextNode(t(g[1])));
      c.appendChild(h);
      var ul = el("ul", "rows");
      items.forEach(function(x){
        var li = el("li", x.stale ? "stale" : ""), nm = el("span", "nm", mName(x));
        nm.appendChild(el("small", null, mSrc(x) + (x.asOf ? " · " + ago(x.asOf) : ""))); li.appendChild(nm);
        var vl = el("span", "vl"), b = el("b", null, nf(x.value)); b.appendChild(el("small", null, mUnit(x))); vl.appendChild(b); vl.appendChild(chg(x));
        li.appendChild(vl); ul.appendChild(li);
      });
      c.appendChild(ul); box.appendChild(c);
    });
    if (!box.children.length) box.appendChild(el("p", "state", t(state.data ? "noPrices" : "loading")));

    // الطعام
    var fr = $("foodRows"); fr.textContent = ""; var food = foodData();
    $("foodSub").textContent = food ? t("foodAsOf", fmtDate(food.asOf)) + " · " + L(food.source) + (food.auto ? " · " + t("autoTag") : "") : t("loading");
    ((food && food.items) || []).forEach(function(x){
      var li = el("li"), nmF = el("span", "nm", L(x));
      if (x.asOf && food.asOf && x.asOf !== food.asOf) nmF.appendChild(el("small", null, t("asOfItem", fmtDate(x.asOf))));
      li.appendChild(nmF);
      var vl = el("span", "vl"), b = el("b", null, nf(x.price)); b.appendChild(el("small", null, t("egp") + "/" + t(x.unit))); vl.appendChild(b);
      li.appendChild(vl); fr.appendChild(li);
    });

    var ind = $("indicators"); ind.textContent = "";
    ((state.data && state.data.indicators) || []).forEach(function(x){
      var li = el("li"), row = el("div", "sec-h"); row.style.margin = "0";
      row.appendChild(el("span", "t", lang === "en" && x.name_en ? x.name_en : x.name)); row.appendChild(el("span", "val", x.value));
      li.appendChild(row);
      var meta = el("div", "m"); meta.appendChild(el("span", null, (lang === "en" && x.note_en ? x.note_en : x.note) || ""));
      meta.appendChild(link(x.url, "src", (lang === "en" && x.source_en) || x.source || ""));
      if (x.auto) meta.appendChild(el("i", "new", t("autoTag")));
      li.appendChild(meta); ind.appendChild(li);
    });
  }
  $("toBasket").addEventListener("click", function(e){ e.preventDefault(); state.calc = "basket"; go("calc"); });
  function indicator(re){
    var x = ((state.data && state.data.indicators) || []).filter(function(i){ return re.test(i.name); })[0];
    var n = x && parseFloat(String(x.value).replace(/[^\d.]/g, "")); return isFinite(n) ? n : null;
  }

  function foodData(){ var f = state.data && state.data.food; return f && f.items && f.items.length ? f : state.food; }

  // ---------- الأخبار ----------
  var HIDE_IN_NEWS = { jobs: 1, citizen: 1 }; // لهما صفحات خاصة
  function secTitle(s){ return lang === "en" && SEC_EN[s.id] ? SEC_EN[s.id] : s.title; }
  function section(id){ return ((state.data && state.data.sections) || []).filter(function(s){ return s.id === id; })[0]; }
  function updateBadge(){ var n = Object.keys(state.saved).length, b = $("savedBadge"); b.hidden = !n; b.textContent = n > 99 ? "99+" : nf(n); }
  function toggleSave(it, btn){
    if (state.saved[it.url]) { delete state.saved[it.url]; toast(t("unsaved")); }
    else { state.saved[it.url] = { title: it.title, url: it.url, source: it.source, time: it.time, impact: it.impact, savedAt: new Date().toISOString() }; toast(t("saved")); }
    save("saved", state.saved); updateBadge();
    if (btn) btn.setAttribute("aria-pressed", state.saved[it.url] ? "true" : "false");
    if (state.view === "saved") renderSaved();
  }
  function share(it){
    var text = it.title + " — " + it.source;
    if (navigator.share) { navigator.share({ title: it.title, text: text, url: it.url }).catch(function(){}); return; }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text + "\n" + it.url).then(function(){ toast(t("copied")); }, function(){ toast(t("copyFail")); });
    else toast(t("copyFail"));
  }
  function highlight(node, text, q){
    if (!q) { node.textContent = text; return; }
    var nt = norm(text), i = nt.indexOf(q);
    if (i < 0 || nt.length !== text.length) { node.textContent = text; return; }
    node.appendChild(document.createTextNode(text.slice(0, i)));
    node.appendChild(el("mark", null, text.slice(i, i + q.length)));
    node.appendChild(document.createTextNode(text.slice(i + q.length)));
  }
  function item(it, lead, q){
    var li = el("li", (lead ? "lead " : "") + "ar"), u = safe(it.url); li.lang = "ar";
    var a = el(u ? "a" : "span", "t"); highlight(a, it.title, q);
    if (u){ a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer"; }
    li.appendChild(a);
    var meta = el("div", "m");
    if (it.seen && Date.now() - Date.parse(it.seen) < 60 * 60000) meta.appendChild(el("i", "new", t("isNew")));
    meta.appendChild(el("span", "src", it.source)); var tm = el("span", null, ago(it.time)); tm.dir = lang === "en" ? "ltr" : "rtl"; meta.appendChild(tm);
    var acts = el("span", "acts");
    var sv = el("button", "act"); sv.type = "button"; sv.innerHTML = icon("bookmark"); sv.setAttribute("aria-label", t("save"));
    sv.setAttribute("aria-pressed", state.saved[it.url] ? "true" : "false");
    sv.addEventListener("click", function(){ toggleSave(it, sv); });
    var sh = el("button", "act"); sh.type = "button"; sh.innerHTML = icon("share"); sh.setAttribute("aria-label", t("share"));
    sh.addEventListener("click", function(){ share(it); });
    acts.appendChild(sv); acts.appendChild(sh); meta.appendChild(acts);
    li.appendChild(meta);
    if (it.impact){ var im = el("div", "impact"); im.appendChild(el("b", null, I18N.ar.impact)); im.appendChild(document.createTextNode(it.impact)); li.appendChild(im); }
    return li;
  }
  function sectionBlock(s, items, opts){
    var sec = el("section"), hd = el("div", "sec-h"), h = el("h2", "h2", opts.title || secTitle(s));
    h.appendChild(el("small", null, nf(new Set(items.map(function(i){ return i.source; })).size) + t("sources")));
    hd.appendChild(h);
    if (opts.more){ var mb = el("button", "more", t("more")); mb.type = "button"; mb.addEventListener("click", function(){ setSec(s.id); }); hd.appendChild(mb); }
    sec.appendChild(hd);
    var ul = el("ul", "list card");
    items.forEach(function(it, i){ ul.appendChild(item(it, opts.lead && i === 0, opts.q)); });
    sec.appendChild(ul);
    return sec;
  }
  function emptyState(box, ico, msg){ var p = el("p", "state"); p.innerHTML = icon(ico); p.appendChild(document.createTextNode(msg)); box.appendChild(p); }
  function setSec(id){ state.sec = id; renderNews(); var tb = $("toolbar"); window.scrollTo({ top: tb.getBoundingClientRect().top + window.scrollY - 4, behavior: "smooth" }); }
  function matchQ(i, q){ return !q || norm(i.title).indexOf(q) >= 0 || norm(i.source).indexOf(q) >= 0; }
  function renderNews(){
    var d = state.data, feed = $("feed"); if (!d) return;
    var m = $("minute"); m.textContent = "";
    (d.minute || []).forEach(function(x){ m.appendChild(el("li", null, x)); });
    $("minuteBox").hidden = !(d.minute || []).length || !!state.q;
    var secs = (d.sections || []).filter(function(s){ return !HIDE_IN_NEWS[s.id]; });
    var tabs = $("tabs"); tabs.textContent = "";
    [{ id: "all" }].concat(secs).forEach(function(s){
      if (s.items && !s.items.length) return;
      var b = el("button", "chip", s.id === "all" ? t("all") : secTitle(s)); b.type = "button";
      if (s.items) b.appendChild(el("span", "cnt", nf(s.items.length)));
      b.setAttribute("aria-pressed", state.sec === s.id ? "true" : "false");
      b.addEventListener("click", function(){ setSec(s.id); b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); });
      tabs.appendChild(b);
    });
    feed.textContent = "";
    var q = norm(state.q.trim()), shown = 0;
    secs.forEach(function(s){
      if (state.sec !== "all" && state.sec !== s.id) return;
      var items = (s.items || []).filter(function(i){ return matchQ(i, q); });
      var all = state.sec !== "all" || q, slice = all ? items : items.slice(0, 5);
      if (!slice.length) return;
      shown += slice.length;
      feed.appendChild(sectionBlock(s, slice, { more: !all && items.length > slice.length, lead: !q, q: q }));
    });
    if (!shown) emptyState(feed, q ? "search" : "news", q ? t("noResults", state.q.trim()) : t("noNews"));
  }
  function bindSearch(input, key, rerender){
    var tm, clr = input.parentNode.querySelector(".qclr");
    input.addEventListener("input", function(){ clearTimeout(tm); var v = input.value; clr.hidden = !v; tm = setTimeout(function(){ state[key] = v; rerender(); }, 180); });
    clr.addEventListener("click", function(){ input.value = ""; state[key] = ""; clr.hidden = true; rerender(); input.focus(); });
  }
  bindSearch($("q"), "q", renderNews);
  window.addEventListener("scroll", function(){ $("toolbar").classList.toggle("shadow", $("toolbar").getBoundingClientRect().top <= 0); }, { passive: true });

  function renderSaved(){
    var box = $("savedFeed"); box.textContent = "";
    var list = Object.keys(state.saved).map(function(k){ return state.saved[k]; }).filter(function(x){ return x && typeof x.title === "string" && safe(x.url); }).sort(function(a, b){ return (b.savedAt || "").localeCompare(a.savedAt || ""); });
    $("clearSaved").hidden = !list.length;
    if (!list.length) return emptyState(box, "bookmark", t("savedEmpty"));
    var ul = el("ul", "list card"); list.forEach(function(it){ ul.appendChild(item(it, false, "")); }); box.appendChild(ul);
  }
  $("clearSaved").addEventListener("click", function(){ state.saved = {}; save("saved", {}); updateBadge(); renderSaved(); toast(t("cleared")); });

  function renderReNews(){
    var box = $("reFeed"); box.textContent = ""; var s = section("realestate");
    if (!s || !(s.items || []).length) return emptyState(box, "building", t("reEmpty"));
    box.appendChild(sectionBlock(s, s.items, { lead: true, q: "" }));
  }

  // ---------- الوظائف ----------
  function lockCard(hidden){
    var c = el("div", "card lock"), ic = el("span", "lock-ic"); ic.innerHTML = icon("lock"); c.appendChild(ic);
    c.appendChild(el("b", null, t("lockH", nf(hidden))));
    c.appendChild(el("p", null, t("lockSub")));
    var go = el("button", "inst-go"); go.type = "button"; go.innerHTML = icon("install"); go.appendChild(document.createTextNode(t("instGo")));
    go.addEventListener("click", doInstall); c.appendChild(go);
    return c;
  }
  // معاينة مموّهة لبعض الوظائف المقفولة (من غير روابط)
  function blurRows(items){
    var w = el("div", "blurred"); w.setAttribute("aria-hidden", "true");
    items.slice(0, 2).forEach(function(x){ var r = el("div", "brow"); r.appendChild(el("b", null, x.title)); r.appendChild(el("span", null, x.company || x.source || "")); w.appendChild(r); });
    return w;
  }
  function renderJobs(){
    seg("jobSeg", "data-j", state.jt, "[data-jj]", function(v){ state.jt = v; renderJobs(); });
    var f = $("jobsFeed"); f.textContent = ""; var s = section("jobs"), q = norm(state.jq.trim());
    var items = ((s && s.items) || []).filter(function(i){ return matchQ(i, q); });
    var shown = JOBS_LOCKED ? items.slice(0, PREVIEW) : items;
    if (items.length) f.appendChild(sectionBlock(s, shown, { lead: !q, q: q, title: t("latestJobsH") }));
    if (JOBS_LOCKED && items.length > PREVIEW){ f.appendChild(blurRows(items.slice(PREVIEW))); f.appendChild(lockCard(items.length - PREVIEW)); }
    else emptyState(f, q ? "search" : "brief", q ? t("noResults", state.jq.trim()) : t("jobsEmpty"));

    var J = state.jobs; if (!J) return;
    var dm = $("jobsDemand"); dm.textContent = "";
    var TR = state.data && state.data.jobTrends;
    if (TR && TR.top && TR.top.length && TR.total >= 30){
      var tc0 = el("div", "card calc"), th0 = el("h3"); th0.innerHTML = icon("chart"); th0.appendChild(document.createTextNode(t("trendsH"))); tc0.appendChild(th0);
      tc0.appendChild(el("p", "sub", t("trendsSub", nf(TR.total))));
      var mx = TR.top[0].n, bars = el("div", "bars");
      TR.top.forEach(function(x){ var r = el("div", "bar"); r.appendChild(el("span", "bl", lang === "en" ? x.en : x.ar));
        var tr = el("span", "bt"), fl = el("i"); fl.style.width = Math.max(4, x.n / mx * 100) + "%"; tr.appendChild(fl); r.appendChild(tr); r.appendChild(el("b", null, nf(x.n))); bars.appendChild(r); });
      tc0.appendChild(bars); dm.appendChild(tc0);
    }
    var hd = el("h3", "h2", t("jobsDemandH")); hd.style.fontSize = "17px"; dm.appendChild(hd);
    var st = el("div", "stats");
    J.insights.stats.forEach(function(x){ var c = el("div", "card stat"); c.appendChild(el("b", null, x.value)); c.appendChild(el("span", null, L(x))); st.appendChild(c); });
    dm.appendChild(st);
    [["whiteH", J.insights.white, "brief"], ["blueH", J.insights.blue, "building"]].forEach(function(g){
      var c = el("div", "card calc"), h = el("h3"); h.innerHTML = icon(g[2]); h.appendChild(document.createTextNode(t(g[0]))); c.appendChild(h);
      var tg = el("div", "tags"); L(g[1]).forEach(function(x, i){ tg.appendChild(el("span", "tag", nf(i + 1) + ". " + x)); }); c.appendChild(tg); dm.appendChild(c);
    });
    var src = el("p", "fine"); src.appendChild(document.createTextNode(t("srcL"))); src.appendChild(link(J.insights.source.url, null, L(J.insights.source))); dm.appendChild(src);

    renderAiJobs(J);
    var ap = $("jobsApply"); ap.textContent = "";
    function platCard(title, list, official){
      var c = el("div", "card group"); c.appendChild(el("h2", "h2", title));
      list.forEach(function(p){
        var a = link(p.url, "plat"), ic = el("span", "ico");
        if (official) ic.innerHTML = icon("shield"); else ic.textContent = p.name.charAt(0);
        var tt = el("span", "tt"); tt.appendChild(el("b", null, official ? L(p).name : p.name)); tt.appendChild(el("span", null, official ? L(p).desc : L(p)));
        var g = el("span", "go"); g.innerHTML = icon("link");
        a.appendChild(ic); a.appendChild(tt); a.appendChild(g); c.appendChild(a);
      });
      ap.appendChild(c);
    }
    platCard(t("officialH"), J.official, true);
    platCard(t("privateH"), J.private, false);
    var tc = el("div", "card calc"), th = el("h3"); th.innerHTML = icon("shield"); th.appendChild(document.createTextNode(t("tipsH"))); tc.appendChild(th);
    var ol = el("ul", "tips"); L(J.tips).forEach(function(x){ ol.appendChild(el("li", null, x)); }); tc.appendChild(ol); ap.appendChild(tc);
  }
  bindSearch($("jq"), "jq", renderJobs);

  // ---------- وظائف تدريب الذكاء الاصطناعي ----------
  state.aiF = "ar";
  var LOGO = { "Meridial (Invisible)": "meridial", "Welo Data": "welo", "Mercor": "mercor", "Scale AI": "scale", "Prolific": "prolific", "Toloka": "toloka",
    "Invisible": "invisible", "Turing": "turing", "Handshake AI": "handshake", "micro1": "micro1", "Begun": "begun", "Outlier": "outlier", "DataAnnotation": "dataannotation", "OpenTrain AI": "opentrain" };
  function logoEl(key, name, cls){
    var w = el("span", cls || "logo"); key = key || LOGO[name];
    if (key && /^[a-z0-9]+$/.test(key)){ var im = el("img"); im.src = "icons/logos/" + key + ".png"; im.alt = ""; im.loading = "lazy"; im.width = 40; im.height = 40;
      im.onerror = function(){ w.textContent = name.charAt(0); }; w.appendChild(im); }
    else w.textContent = (name || "?").charAt(0);
    return w;
  }
  function refBadge(){ var b = el("i", "refb", t("refTag")); b.dir = lang === "en" ? "ltr" : "rtl"; return b; }
  function renderAiJobs(J){
    var box = $("jobsAi"); box.textContent = "";
    var A = J.aiTraining || {};
    var intro = el("div", "card intro"), ip = el("p", null, L(A.intro)); ip.style.margin = "0"; intro.appendChild(ip); box.appendChild(intro);

    // وظائف مختارة (روابط إحالة)
    var F = (A.featured || []).filter(function(x){ return safe(x.url); }), Fh = [];
    if (F.length){
      var fc = el("div", "card group"), fh = el("h2", "h2"); fh.innerHTML = icon("spark"); fh.appendChild(document.createTextNode(t("aiFeatH"))); fc.appendChild(fh);
      Fh = JOBS_LOCKED ? F.slice(PREVIEW) : []; if (JOBS_LOCKED) F = F.slice(0, PREVIEW);
      F.forEach(function(x){
        var a = link(x.url, "ajob row"); a.appendChild(logoEl(x.logo, x.company));
        var tt = el("span", "tt"); tt.appendChild(el("b", null, x.title));
        var m = el("span", "m"); m.appendChild(el("span", "src", x.company)); if (x.pay) m.appendChild(el("span", "pay", x.pay)); m.appendChild(refBadge());
        tt.appendChild(m); a.appendChild(tt); fc.appendChild(a);
      });
      box.appendChild(fc);
    }

    var AJ = state.data && state.data.aiJobs, items = (AJ && AJ.items) || [];
    var c = el("div", "card group"), h = el("h2", "h2"); h.innerHTML = icon("brief"); h.appendChild(document.createTextNode(t("aiOpenH"))); c.appendChild(h);
    var sg = el("div", "seg"); sg.style.margin = "4px 16px 8px";
    [["ar", "aiAr"], ["all", "aiAll"]].forEach(function(p){ var b = el("button", null, t(p[1])); b.type = "button"; b.setAttribute("aria-pressed", state.aiF === p[0] ? "true" : "false");
      b.addEventListener("click", function(){ state.aiF = p[0]; renderAiJobs(J); }); sg.appendChild(b); });
    c.appendChild(sg);
    var list = items.filter(function(x){ return state.aiF === "ar" ? x.arabic : !x.arabic; }).filter(function(x){ return safe(x.url); });
    c.appendChild(el("p", "sub gsub", list.length ? t("aiCount", nf(list.length)) : t("aiEmpty")));
    var hiddenAi = JOBS_LOCKED ? list.slice(PREVIEW) : [];
    if (JOBS_LOCKED) list = list.slice(0, PREVIEW);
    list.forEach(function(x){
      var a = link(x.url, "ajob row"); a.appendChild(logoEl(null, x.company));
      var tt = el("span", "tt"); tt.appendChild(el("b", null, x.title));
      var m = el("span", "m"); m.appendChild(el("span", "src", x.company)); if (x.loc) m.appendChild(el("span", null, x.loc)); if (x.date) m.appendChild(el("span", null, ago(x.date)));
      tt.appendChild(m); a.appendChild(tt); c.appendChild(a);
    });
    box.appendChild(c);
    var lockedN = hiddenAi.length + Fh.length;
    if (lockedN){ box.appendChild(blurRows(hiddenAi)); box.appendChild(lockCard(lockedN)); }

    if (A.platforms){
      var pc = el("div", "card group"); pc.appendChild(el("h2", "h2", t("aiPlatH")));
      A.platforms.forEach(function(p){
        var wrap = el("div", "platw"), a = link(p.url, "plat"), tt = el("span", "tt"), nm = el("b", null, p.name);
        if (p.ref) nm.appendChild(refBadge());
        tt.appendChild(nm); tt.appendChild(el("span", null, L(p))); var g = el("span", "go"); g.innerHTML = icon("link");
        a.appendChild(logoEl(p.logo, p.name, "ico logo")); a.appendChild(tt); a.appendChild(g); wrap.appendChild(a);
        if (p.domains && p.domains.length){ var ds = el("div", "pills doms");
          p.domains.forEach(function(d){ if (safe(d.url)) ds.appendChild(link(d.url, "pill", L(d))); }); wrap.appendChild(ds); }
        pc.appendChild(wrap);
      });
      box.appendChild(pc);
    }
    if (A.disclosure) box.appendChild(el("p", "fine", L(A.disclosure)));
    if (A.tips){ var tc = el("div", "card calc"), th = el("h3"); th.innerHTML = icon("shield"); th.appendChild(document.createTextNode(t("aiTipsH"))); tc.appendChild(th);
      var ul = el("ul", "tips"); L(A.tips).forEach(function(x){ ul.appendChild(el("li", null, x)); }); tc.appendChild(ul); box.appendChild(tc); }
  }


  // ---------- خدماتك ----------
  function telBtn(c){ var a = el("a", "cbtn call"); a.href = "tel:" + c.tel; a.innerHTML = icon("phone"); a.appendChild(el("b", null, c.tel)); a.appendChild(el("span", null, L(c))); return a; }
  var openSvc = {};
  function renderSvc(){
    var S = state.svc, em = $("emg"), box = $("svcList"); em.textContent = ""; box.textContent = "";
    if (!S) return emptyState(box, "shield", t("loading"));
    S.emergency.forEach(function(c){ var a = el("a"); a.href = "tel:" + c.tel; a.appendChild(el("b", null, c.tel)); a.appendChild(el("span", null, L(c))); em.appendChild(a); });
    var cit = section("citizen"), news = (cit && cit.items) || [];
    S.items.forEach(function(x){
      var d = el("details", "card svc"), sm = el("summary"), ic = el("span", "ico"); ic.innerHTML = icon(x.icon);
      if (openSvc[x.id]) d.open = true;
      d.addEventListener("toggle", function(){ openSvc[x.id] = d.open; });
      var tt = el("span", "tt"); tt.appendChild(el("b", null, L(x).title)); tt.appendChild(el("span", null, L(x).summary));
      var ch = el("span", "chev"); ch.innerHTML = icon("chev");
      sm.appendChild(ic); sm.appendChild(tt); sm.appendChild(ch); d.appendChild(sm);
      var body = el("div", "body"), btns = el("div", "btns");
      (x.contacts || []).forEach(function(c){ btns.appendChild(telBtn(c)); });
      (x.links || []).forEach(function(l){ var a = link(l.url, "cbtn"); a.innerHTML = icon("link"); a.appendChild(el("span", null, L(l))); btns.appendChild(a); });
      if (btns.children.length) body.appendChild(btns);
      var ol = el("ol"); (L(x).steps || []).forEach(function(s){ ol.appendChild(el("li", null, s)); }); body.appendChild(ol);
      if (L(x).note){ var n = el("div", "note"); n.appendChild(el("b", null, t("noteH"))); n.appendChild(document.createTextNode(L(x).note)); body.appendChild(n); }
      var kws = (x.keywords || []).map(norm), rel = news.filter(function(i){ var nt = norm(i.title); return kws.some(function(k){ return nt.indexOf(k) >= 0; }); }).slice(0, 3);
      if (rel.length){ var hh = el("b", null, t("latestFor")); hh.style.fontSize = "14px"; body.appendChild(hh);
        var ul = el("ul", "mini ar"); ul.lang = "ar";
        rel.forEach(function(i){ var li = el("li"); li.appendChild(link(i.url, null, i.title)); li.appendChild(el("small", null, i.source + " · " + ago(i.time))); ul.appendChild(li); });
        body.appendChild(ul); }
      d.appendChild(body); box.appendChild(d);
    });
    var nb = $("svcNews"); nb.textContent = "";
    if (news.length) nb.appendChild(sectionBlock(cit, news, { lead: true, q: "", title: t("svcNewsH") }));
    $("svcReviewed").textContent = t("reviewed", fmtDate(S.reviewed));
  }

  // ---------- حاسبة الذهب ----------
  var KARATS = [["24", "k24"], ["21", "k21"], ["18", "k18"], ["pound", "kPound"]];
  var gPriceTouched = false;
  function setLbl(id, key){ $(id).querySelector("span").textContent = t(key); }
  function renderKarats(){
    var box = $("karats"); box.textContent = ""; var pound = state.karat === "pound";
    KARATS.forEach(function(k){ var b = el("button", "pill", t(k[1])); b.type = "button"; b.setAttribute("aria-pressed", state.karat === k[0] ? "true" : "false");
      b.addEventListener("click", function(){ state.karat = k[0]; save("karat", k[0]); gPriceTouched = false; renderKarats(); fillGold(); }); box.appendChild(b); });
    setLbl("gWeightF", pound ? "count" : "weight"); $("gWeightF").querySelector("em").textContent = t(pound ? "poundU" : "gramU");
    setLbl("gPriceF", pound ? "poundPrice" : "gramPrice"); setLbl("gMakingF", pound ? "makingP" : "making");
  }
  function fillGold(){ if (!gPriceTouched){ var p = gram(state.karat); $("gPrice").value = p ? Math.round(p) : ""; } calcGold(); }
  function kv(box, k, v, strong){ var r = el("div", "kv"); r.appendChild(el("span", null, k)); r.appendChild(el(strong ? "b" : "span", null, v)); box.appendChild(r); }
  function big(box, v, unit){ var d = el("div", "big", v); d.appendChild(el("small", null, unit)); box.appendChild(d); }
  function E(v, d){ return money(v, d) + " " + t("egp"); }
  function calcGold(){
    var out = $("gOut"); out.textContent = "";
    var price = num("gPrice"), making = num("gMaking"), pound = state.karat === "pound", usd = mk("usdegp");
    if (!price){ out.appendChild(el("span", null, t("typePrice"))); return; }
    if (state.gmode === "value"){
      var w = num("gWeight"), metal = w * price, mk_ = w * making, tot = metal + mk_;
      out.appendChild(el("span", "sub", t("total"))); big(out, money(tot), t("egp"));
      kv(out, t("goldVal"), E(metal)); if (making) kv(out, t("makingT"), E(mk_));
      if (usd) kv(out, t("inUsd"), "$" + money(tot / usd));
      if (making && w) { out.appendChild(el("hr")); kv(out, t("sellToday"), E(metal), true); }
    } else {
      var bud = num("gBudget"), per = price + making, g = per ? bud / per : 0, unit = t(pound ? "poundU" : "gramU");
      out.appendChild(el("span", "sub", t("canBuy"))); big(out, nf(g, pound ? 1 : 2), unit);
      kv(out, t("perUnitAll", unit), E(per));
      if (!pound && g >= 1) kv(out, t("orOz"), nf(g / 31.1035, 3) + " " + t("ozU"));
    }
  }
  qsa("#goldMode button").forEach(function(b){ b.addEventListener("click", function(){ state.gmode = b.getAttribute("data-m");
    segPick("goldMode", "data-m", state.gmode); $("gWeightF").hidden = state.gmode !== "value"; $("gBudgetF").hidden = state.gmode === "value"; calcGold(); }); });
  ["gWeight", "gMaking", "gBudget"].forEach(function(id){ $(id).addEventListener("input", calcGold); });
  $("gPrice").addEventListener("input", function(){ gPriceTouched = true; calcGold(); });
  $("gMaking").value = load("making", 0) || 0;
  $("gMaking").addEventListener("change", function(){ save("making", num("gMaking")); });

  // ---------- محوّل العملات ----------
  var CUR = [["EGP", "جنيه مصري", "Egyptian pound", null], ["USD", "دولار أمريكي", "US dollar", "usdegp"], ["EUR", "يورو", "Euro", "euregp"], ["SAR", "ريال سعودي", "Saudi riyal", "saregp"],
    ["AED", "درهم إماراتي", "UAE dirham", "aedegp"], ["KWD", "دينار كويتي", "Kuwaiti dinar", "kwdegp"], ["GBP", "جنيه إسترليني", "British pound", "gbpegp"]];
  function cName(c){ return lang === "en" ? c[2] : c[1]; }
  function inEGP(code){ var c = CUR.filter(function(x){ return x[0] === code; })[0]; if (!c) return null; if (!c[3]) return 1; return mk(c[3]); }
  function fillFx(){
    var avail = CUR.filter(function(c){ return inEGP(c[0]); }), prev = [load("fxFrom", "USD"), load("fxTo", "EGP")];
    ["fxFrom", "fxTo"].forEach(function(id, i){
      var s = $(id); s.textContent = "";
      avail.forEach(function(c){ var o = el("option", null, cName(c) + " (" + c[0] + ")"); o.value = c[0]; s.appendChild(o); });
      s.value = avail.some(function(c){ return c[0] === prev[i]; }) ? prev[i] : (i ? "EGP" : "USD");
    });
    var all = $("fxAll"); all.textContent = "";
    avail.filter(function(c){ return c[3]; }).forEach(function(c){
      var li = el("li"); li.appendChild(el("span", "nm", nf(1) + " " + cName(c)));
      var vl = el("span", "vl"), b = el("b", null, nf(inEGP(c[0]))); b.appendChild(el("small", null, t("egp"))); vl.appendChild(b); li.appendChild(vl); all.appendChild(li);
    });
    calcFx();
  }
  function calcFx(){
    var out = $("fxOut"); out.textContent = "";
    var a = num("fxAmt"), f = $("fxFrom").value, to = $("fxTo").value, rf = inEGP(f), rt = inEGP(to);
    if (f) save("fxFrom", f); if (to) save("fxTo", to);
    if (!rf || !rt){ out.appendChild(el("span", null, t("fxNA"))); return; }
    var v = a * rf / rt;
    out.appendChild(el("span", "sub", nf(a) + " " + f + " =")); big(out, nf(v, v < 10 ? 4 : 2), to);
    kv(out, nf(1) + " " + f, nf(rf / rt, 4) + " " + to); kv(out, nf(1) + " " + to, nf(rt / rf, 4) + " " + f);
  }
  $("fxAmt").addEventListener("input", calcFx);
  ["fxFrom", "fxTo"].forEach(function(id){ $(id).addEventListener("change", calcFx); });
  $("fxSwap").addEventListener("click", function(){ var a = $("fxFrom").value; $("fxFrom").value = $("fxTo").value; $("fxTo").value = a; calcFx(); });

  // ---------- حاسبة الادخار ----------
  var sRateTouched = false;
  function yearsTxt(n){ if (lang === "en") return nf(n) + (n === 1 ? " year" : " years"); return n === 1 ? "سنة" : n === 2 ? "سنتين" : nf(n) + (n >= 3 && n <= 10 ? " سنوات" : " سنة"); }
  function calcSave(){
    var out = $("sOut"); out.textContent = "";
    var P0 = num("sAmt"), r = num("sRate") / 100, n = num("sYears"), pay = +$("sPay").value, infl = indicator(/التضخم السنوي/);
    if (!P0 || !n){ out.appendChild(el("span", null, t("needAmt"))); return; }
    var interest, fin;
    if (pay === 0){ fin = P0 * Math.pow(1 + r, n); interest = fin - P0; } else { interest = P0 * r * n; fin = P0 + interest; }
    out.appendChild(el("span", "sub", t("totalRet", yearsTxt(n)))); big(out, money(interest), t("egp"));
    if (pay > 0) kv(out, t("retEvery", t({ 12: "month", 4: "q3", 1: "year" }[pay])), E(P0 * r / pay), true);
    kv(out, t("endAmt"), E(fin));
    var usd = mk("usdegp"); if (usd) kv(out, t("retUsd"), "$" + money(interest / usd));
    if (infl != null){ out.appendChild(el("hr")); var real = ((1 + r) / (1 + infl / 100) - 1) * 100;
      kv(out, t("realRet", nf(infl, 1)), (real >= 0 ? "+" : "") + nf(real, 1) + t("perYear"), true); }
  }
  ["sAmt", "sYears"].forEach(function(id){ $(id).addEventListener("input", calcSave); });
  $("sRate").addEventListener("input", function(){ sRateTouched = true; calcSave(); });
  $("sPay").addEventListener("change", calcSave);

  // ---------- سلة الطعام ----------
  function qtyOf(x){ return state.basket[x.id] != null ? state.basket[x.id] : x.basket; }
  function renderBasket(){
    var F = foodData(), box = $("basketRows"); box.textContent = "";
    if (!F){ box.appendChild(el("li", "sub", t("loading"))); return; }
    F.items.forEach(function(x){
      var li = el("li"), nm = el("span", "nm", L(x)); nm.appendChild(el("small", null, nf(x.price) + " " + t("egp") + "/" + t(x.unit)));
      var lab = el("label", "f qty"), inp = el("input"); inp.inputMode = "decimal"; inp.id = "bq_" + x.id; inp.value = qtyOf(x); inp.setAttribute("aria-label", L(x));
      inp.addEventListener("input", function(){ state.basket[x.id] = num(inp.id); save("basket", state.basket); calcBasket(); });
      lab.appendChild(inp); li.appendChild(nm); li.appendChild(lab); box.appendChild(li);
    });
    $("basketSrc").textContent = t("basketSrc", fmtDate(F.asOf), L(F.source));
    calcBasket();
  }
  function calcBasket(){
    var F = foodData(), out = $("bOut"); out.textContent = ""; if (!F) return;
    var tot = 0, n = 0;
    F.items.forEach(function(x){ var q = qtyOf(x); if (q > 0){ tot += q * x.price; n++; } });
    out.appendChild(el("span", "sub", t("basketTotal"))); big(out, money(tot), t("egp"));
    kv(out, t("perDay"), E(tot / 30)); kv(out, t("basketItems"), nf(n));
    var usd = mk("usdegp"); if (usd) kv(out, t("basketUsd"), "$" + money(tot / usd));
  }

  // ---------- حاسبة التقسيط ----------
  function calcInst(){
    var out = $("iOut"); out.textContent = "";
    var price = num("iPrice"), down = num("iDown") / 100 * price, years = num("iYears"), f = +$("iFreq").value, maint = num("iMaint") / 100 * price, area = num("iArea"), rate = num("iRate") / 100;
    if (!price){ out.appendChild(el("span", null, t("needPrice"))); return; }
    var n = Math.max(1, Math.round(years * f)), rest = price - down, inst;
    if (rate > 0){ var i = rate / f; inst = rest * i / (1 - Math.pow(1 + i, -n)); } else inst = rest / n;
    var total = down + inst * n + maint;
    out.appendChild(el("span", "sub", t("instOf", t({ 12: "iMonthly", 4: "iQuarterly", 2: "iHalf", 1: "iYearly" }[f])))); big(out, money(inst), t("egp"));
    if (f !== 12) kv(out, t("monthlyEq"), E(inst * f / 12));
    kv(out, t("downT"), E(down)); kv(out, t("nInst"), nf(n) + (t("instU") ? " " + t("instU") : ""));
    if (maint) kv(out, t("maintT"), E(maint));
    out.appendChild(el("hr")); kv(out, t("totalPaid"), E(total), true);
    if (rate > 0) kv(out, t("interestPart"), E(inst * n - rest));
    if (area) kv(out, t("ppm"), money(price / area) + " " + t("egp") + "/" + t("m2"));
    var usd = mk("usdegp"); if (usd) kv(out, t("unitUsd"), "$" + money(price / usd));
  }
  ["iPrice", "iDown", "iYears", "iMaint", "iArea", "iRate"].forEach(function(id){ $(id).addEventListener("input", calcInst); });
  $("iFreq").addEventListener("change", calcInst);

  // ---------- العائد الإيجاري ----------
  function calcYield(){
    var out = $("yOut"); out.textContent = "";
    var price = num("yPrice"), rent = num("yRent"), cost = num("yCost") / 100, occ = Math.min(12, num("yOcc") || 12), dep = indicator(/فائدة الإيداع/);
    if (!price || !rent){ out.appendChild(el("span", null, t("needRent"))); return; }
    var gross = rent * 12, net = rent * occ * (1 - cost), gy = gross / price * 100, ny = net / price * 100;
    out.appendChild(el("span", "sub", t("netYield"))); big(out, nf(ny, 2) + "%", "");
    kv(out, t("grossYield"), nf(gy, 2) + "%"); kv(out, t("netRent"), E(net));
    kv(out, t("payback"), net ? yearsTxt(+(price / net).toFixed(1)) : "—");
    if (dep != null){ out.appendChild(el("hr")); var diff = ny - dep;
      kv(out, t("vsDep", nf(dep, 2)), t(diff >= 0 ? "higher" : "lower") + nf(Math.abs(diff), 2) + t("pts"), true); }
  }
  ["yPrice", "yRent", "yCost", "yOcc"].forEach(function(id){ $(id).addEventListener("input", calcYield); });

  // ---------- التبويبات الداخلية ----------
  function seg(boxId, attr, cur, panels, onPick){
    qsa("#" + boxId + " button").forEach(function(b){ var v = b.getAttribute(attr); b.setAttribute("aria-pressed", v === cur ? "true" : "false"); b.onclick = function(){ onPick(v); }; });
    var pa = panels.slice(1, -1); qsa(panels).forEach(function(p){ p.hidden = p.getAttribute(pa) !== cur; });
  }
  function renderCalc(){
    seg("calcSeg", "data-c", state.calc, "[data-calc]", function(v){ state.calc = v; save("calc", v); renderCalc(); });
    segPick("goldMode", "data-m", state.gmode);
    renderKarats(); fillGold(); fillFx();
    if (!sRateTouched){ var dep = indicator(/فائدة الإيداع/); if (dep) $("sRate").value = dep; }
    calcSave(); renderBasket();
  }
  function renderRe(){ seg("reSeg", "data-r", state.re, "[data-re]", function(v){ state.re = v; renderRe(); }); renderReNews(); calcInst(); calcYield(); }

  // ---------- التنقل ----------
  var VIEWS = ["news", "prices", "calc", "re", "jobs", "svc", "saved"];
  function go(v, noHash){
    if (VIEWS.indexOf(v) < 0) v = "news";
    state.view = v; openSheet(false);
    VIEWS.forEach(function(x){ $("v-" + x).hidden = x !== v; });
    qsa("#nav button").forEach(function(b){ if (b.getAttribute("data-v") === v) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    if (!noHash && location.hash !== "#" + v) history.replaceState(null, "", v === "news" ? location.pathname + location.search : "#" + v);
    render(); window.scrollTo(0, 0);
  }
  qsa("#nav button").forEach(function(b){ b.addEventListener("click", function(){ go(b.getAttribute("data-v")); }); });
  window.addEventListener("hashchange", function(){ go(location.hash.slice(1), true); });

  function render(){
    header(); updateBadge();
    if (state.data) renderTicker();
    var v = state.view;
    if (v === "news") { if (state.data) renderNews(); else if (!$("feed").children.length) $("feed").appendChild(el("p", "state", t("loading"))); }
    else if (v === "prices") renderPrices();
    else if (v === "calc") renderCalc();
    else if (v === "re") renderRe();
    else if (v === "jobs") renderJobs();
    else if (v === "svc") renderSvc();
    else if (v === "saved") renderSaved();
  }

  function getJSON(f){ return fetch(f + "?t=" + Math.floor(Date.now() / 3600000), { cache: "no-cache" }).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function fetchData(manual){
    var btn = $("btnRefresh"); btn.classList.add("spin");
    return fetch("data.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
      .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(d){ var first = !state.data; state.data = d;
        // في الحاسبات لا نعيد رسم الصفحة أثناء الكتابة، فقط الشريط والوقت
        if (first || manual || ["news", "prices", "jobs", "svc"].indexOf(state.view) >= 0) render(); else { renderTicker(); header(); }
        if (manual) toast(t("refreshed")); })
      .catch(function(){
        if (manual) toast(t("offline"));
        if (state.data) return;
        $("updated").textContent = ""; $("feed").textContent = "";
        $("feed").appendChild(el("p", "state", t("loadFail")));
      })
      .then(function(){ btn.classList.remove("spin"); });
  }
  $("btnRefresh").addEventListener("click", function(){ fetchData(true); });
  go(location.hash.slice(1) || "news", true);
  fetchData();
  [["services.json", "svc"], ["jobs.json", "jobs"], ["food.json", "food"]].forEach(function(p){
    getJSON(p[0]).then(function(j){ state[p[1]] = j; if (["svc", "jobs", "prices", "calc"].indexOf(state.view) >= 0) render(); }).catch(function(){});
  });
  document.addEventListener("visibilitychange", function(){ if (!document.hidden) fetchData(); });
  setInterval(function(){ if (!document.hidden) fetchData(); }, 5 * 60 * 1000);
  if (window.matchMedia) { var mq = matchMedia("(prefers-color-scheme: dark)"); (mq.addEventListener ? mq.addEventListener.bind(mq, "change") : mq.addListener.bind(mq))(applyTheme); }

  // ---------- خانة تنزيل التطبيق: تظهر لمن يفتح الرابط من المتصفح ----------
  var deferred = null, ibtn = $("install");
  function stepList(items){ var ul = el("ol", "inst-steps"); items.forEach(function(p){ var li = el("li"); if (p[0]) li.innerHTML = icon(p[0]); li.appendChild(document.createTextNode(t(p[1]))); ul.appendChild(li); }); return ul; }
  function renderInst(){
    var b = $("instBody"); b.textContent = "";
    if (deferred){ var go = el("button", "inst-go"); go.type = "button"; go.innerHTML = icon("install"); go.appendChild(document.createTextNode(t("instGo")));
      go.addEventListener("click", doInstall); b.appendChild(go); }
    else if (inApp) b.appendChild(stepList([["dots", "inappS1"], ["globe", "inappS2"], ["install", "inappS3"]]));
    else if (isIOS) b.appendChild(stepList([["shareIos", "iosS1"], ["plusSq", "iosS2"], ["install", "iosS3"]]));
    else b.appendChild(stepList([["dots", "andS1"], ["plusSq", "andS2"]]));
  }
  function showInst(force){
    if (standalone) return;
    var until = load("instSnooze", 0);
    if (!force && (until > Date.now() || !isMobile && !deferred)) return;
    renderInst(); $("instWrap").hidden = false;
  }
  function hideInst(snooze){ $("instWrap").hidden = true; if (snooze) save("instSnooze", Date.now() + 3 * 86400e3); }
  function doInstall(){
    if (deferred){ deferred.prompt(); deferred.userChoice && deferred.userChoice.then(function(c){ if (c && c.outcome === "accepted") { hideInst(false); toast(t("installed")); } }); deferred = null; ibtn.hidden = true; }
    else showInst(true);
  }
  $("instX").innerHTML = icon("x"); $("instX").setAttribute("aria-label", t("close"));
  $("instX").addEventListener("click", function(){ hideInst(true); });
  $("instLater").addEventListener("click", function(){ hideInst(true); });
  window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); deferred = e; ibtn.hidden = false; if (!$("instWrap").hidden) renderInst(); });
  ibtn.addEventListener("click", doInstall);
  // زرار الرأس يظهر للآيفون وللمتصفحات اللي جوه التطبيقات كمان، ويفتح الخطوات
  if (!standalone && (isIOS || inApp)) ibtn.hidden = false;
  setTimeout(function(){ showInst(false); }, 2500);
  window.addEventListener("appinstalled", function(){ ibtn.hidden = true; hideInst(false); track("install", "ثبّت التطبيق"); });

  // إحصائيات مجهولة (GoatCounter): عدد الزيارات، التثبيت، والفتح كتطبيق. لا cookies ولا بيانات شخصية.
  function track(path, title, tries){
    tries = tries || 0;
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: path, title: title, event: true });
    else if (tries < 20) setTimeout(function(){ track(path, title, tries + 1); }, 500);
  }
  if (standalone) track("open-as-app", "فتح من التطبيق المثبّت");
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function(){});
})();
