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
      aiOpenH:"وظائف مفتوحة الآن", aiAr:"عربي أو متاحة في مصر", aiAll:"عن بُعد للجميع", aiCount:"%s وظيفة · بتتحدّث كل نص ساعة من مواقع الشركات الرسمية", aiEmpty:"الوظائف هتظهر هنا مع التحديث الجاي.", aiPlatH:"منصات تدريب الذكاء الاصطناعي", aiFeatH:"وظائف مختارة", refTag:"إحالة", aiTipsH:"قبل ما تبدأ", searchJobs:"ابحث: محاسب، سائق، مهندس…",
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
      aiOpenH:"Open roles now", aiAr:"Arabic or open in Egypt", aiAll:"Global remote", aiCount:"%s roles · refreshed every 30 minutes from companies' official job boards", aiEmpty:"Roles will appear here with the next update.", aiPlatH:"AI training platforms", aiFeatH:"Featured roles", refTag:"Referral", aiTipsH:"Before you start", searchJobs:"Search (Arabic): محاسب، سائق، مهندس…",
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
  var I18N_X = {
    ar: { headlines:"أهم العناوين دلوقتي", chartNo:"الرسم هيظهر لما نجمع بيانات كفاية للفترة دي.", hiLo:"أعلى %s · أقل %s", r1d:"يوم", r7d:"أسبوع", r30d:"شهر", r1y:"سنة",
      alertH:"نبّهني لما السعر…", above:"يطلع فوق", below:"ينزل تحت", setAlert:"فعّل التنبيه", alertSet:"تمام، هنبّهك ✓", alertDel:"شيل التنبيه", alertOn:"تنبيهك: %s",
      notifH:"الإشعارات", notifOn:"شغّالة", notifOff:"مقفولة", notifJobs:"وظائف تدريب AI عربية جديدة", notifMoves:"الدهب أو الدولار اتحرك 1% أو أكتر",
      notifSub:"إشعار لما تنزل وظيفة تدريب AI عربية جديدة أو الدهب والدولار يتحركوا جامد.", notifDenied:"الإشعارات مقفولة من إعدادات المتصفح أو الموبايل.",
      notifNeedInstall:"على الآيفون الإشعارات بتشتغل من التطبيق المتثبّت بس. ثبّت موجز الأول.", notifReady:"الإشعارات اشتغلت ✓",
      notifBg:"على أندرويد بنفحص في الخلفية كل ساعة تقريباً. على الآيفون والكمبيوتر الإشعار بيوصل لما التطبيق يكون مفتوح أو تفتحه.",
      sharePrices:"شارك أسعار النهارده كصورة", shareImg:"شارك كصورة", shareMaking:"بنجهز الصورة…", shareDone:"الصورة اتحفظت ✓", imgShare:"مشاركة", imgSave:"حفظ الصورة",
      cardKick:"أسعار لحظة بلحظة", cardTitle:"أسعار النهارده في مصر", cardEst:"الذهب تقديري من غير مصنعية", cardCta:"نزّل تطبيق موجز ببلاش",
      cg21:"ذهب عيار 21", cg24:"ذهب عيار 24", cgp:"الجنيه الذهب", cusd:"الدولار", ceur:"اليورو", csar:"الريال السعودي",
      cardJob:"وظيفة تدريب ذكاء اصطناعي", cCompany:"الشركة", cPay:"المرتب", cWhere:"المكان", cRemote:"عن بُعد", cardJobNote:"شغل من البيت بالدولار", cardJobCta:"قدّم من تطبيق موجز",
      aiSearch:"ابحث: Arabic، legal، medical، Mercor…", aiUpd:"القائمة اتحدّثت %s", learnH:"اتعلم الذكاء الاصطناعي ببلاش", learnSub:"كورسات مجانية تأهّلك لوظائف تدريب الذكاء الاصطناعي.",
      lAr:"بالعربي", lEn:"بالإنجليزي", myAlerts:"تنبيهاتي", alNone:"مفيش تنبيهات لسه", alNoneSub:"اضغط على أي سعر في صفحة الأسعار، واكتب السعر اللي عاوز تتنبّه عنده.", alAdd:"ضيف تنبيه جديد", alCount:"%s تنبيه شغال",
      alNotifOn:"الإشعارات: شغالة", alNotifOff:"الإشعارات: مقفولة · فعّلها", alNow:"دلوقتي %s", alLeft:"فاضل %s", alHit:"اتحقق", alHits:"اتحققت مؤخراً", alDeleted:"اتشال التنبيه", notifInApp:"التنبيهات شغالة جوه التطبيق: هتظهرلك رسالة أول ما تفتحه. عشان توصلك كإشعار على الموبايل وهو مقفول، لازم تسمح بالإشعارات:",
      notifReadyInApp:"التنبيهات اشتغلت ✓ جوه التطبيق", notifAsk:"اسمح بالإشعارات", notifWhy:"الموبايل مش سامح بالإشعارات لموجز. اعمل كده:",
      hIos1:"اضغط زرار المشاركة ⬆️ تحت في سفاري", hIos2:"اختار «إضافة إلى الشاشة الرئيسية»", hIos3:"افتح موجز من أيقونته، وشغّل التنبيهات من هنا تاني واختار «سماح»",
      hInApp:"انت فاتح الرابط من جوه تطبيق تاني (فيسبوك/إنستجرام). اضغط ⋮ واختار «فتح في المتصفح»، أو نزّل التطبيق", hOld:"المتصفح ده مبيدعمش الإشعارات. افتح موجز من كروم أو سفاري، أو نزّل التطبيق",
      hIosDen:"افتح «الإعدادات» في الآيفون ← «الإشعارات» ← «موجز» ← شغّل «السماح بالإشعارات»",
      hAndApp:"افتح «الإعدادات» في الموبايل ← «التطبيقات» ← «موجز» ← «الإشعارات» ← شغّلها",
      hAndWeb:"في كروم: اضغط على 🔒 أو ⚙️ جنب الرابط فوق ← «الأذونات» أو «إعدادات الموقع» ← «الإشعارات» ← «سماح»، وبعدين اعمل تحديث للصفحة",
      hChrome:"لو مش لاقيها: افتح كروم ← ⋮ ← «الإعدادات» ← «إعدادات الموقع» ← «الإشعارات» ← شغّل «يمكن للمواقع أن تطلب…» واقفل «استخدام رسائل أكثر هدوءًا»، ولو لقيت thiqa-systems.github.io في «محظور» خليه «مسموح»",
      alNotifApp:"التنبيهات: جوه التطبيق بس · اسمح بالإشعارات", notifAsking:"بنسأل الموبايل…", notifRetry:"خلصت الخطوات؟ جرّب تاني", diag:"حالة الإذن",
      notifQuiet:"الموبايل منع رسالة السماح ومظهرهاش. اسمح بالإشعارات بإيدك:", hAndApp2:"لو مش لاقيها: اضغط ضغطة طويلة على أيقونة موجز ← «معلومات التطبيق» ← «الإشعارات» ← شغّلها",
      notifTest:"🔔 جرّب إشعار دلوقتي", testTitle:"موجز: الإشعارات شغالة ✓", testBody:"هيوصلك تنبيه زي ده لما السعر يوصل للي حددته أو تنزل وظيفة AI عربية جديدة.", testSent:"اتبعت إشعار تجريبي، بص فوق في الموبايل", testFail:"الإشعار موصلش، اتأكد إن إشعارات موجز مسموحة", skin:"التصميم", aiSubJobs:"الوظايف", aiSubCos:"الشركات", aiSubLearn:"اتعلم", fltBtn:"فلاتر", fltClear:"مسح الفلاتر", fltWhere:"المكان", whereAr:"بالعربي أو متاحة في مصر", whereEg:"مصر بس", whereRemote:"عن بُعد للجميع", whereAll:"الكل",
      fltWhen:"اتنشرت", whenAll:"أي وقت", when1:"آخر 24 ساعة", when7:"آخر أسبوع", fltSort:"الترتيب", sortNew:"الأحدث", sortCo:"حسب الشركة", fltCo:"الشركة", coAll:"كل الشركات",
      fltNone:"مفيش وظايف بالفلاتر دي دلوقتي. جرّب تشيل فلتر.", coJobs:"%s وظيفة مفتوحة", coJobsAr:"%s بالعربي", cosSub:"%s شركة لتدريب الذكاء الاصطناعي. اضغط على أي شركة تفتح موقعها، أو على عدد الوظايف تشوف المفتوح عندها.",
      coAuto:"وظايفها المفتوحة بتظهر في التطبيق لوحدها كل نص ساعة.", coSearch:"ابحث عن شركة: Mercor، Appen، Perle…", seeCos:"شوف كل شركات التدريب ←", catAll:"الكل", catPov:"🥽 تصوير من الرأس", catVoice:"🎙️ صوت", catMedia:"📷 تصوير وفيديو", catEval:"✍️ تقييم وكتابة", catExpert:"🎓 خبراء",
      catNote_voice:"تسجيل صوتك بلهجتك، وتفريغ تسجيلات، ومحادثات وأداء صوتي. محتاج مكان هادي وسماعة، وأغلبها من الموبايل.",
      catNote_media:"تصوير صور أو فيديوهات قصيرة بموبايلك لتدريب أنظمة الرؤية. اقرا الشروط كويس، ومتصوّرش حد من غير إذنه.",
      catNote_pov:"بتثبّت موبايلك على حزام للرأس وتصوّر اللي بتعمله من منظورك (طبخ، تنضيف، شغل إيديك)، والفيديوهات بتعلّم الروبوتات إزاي البني آدم بيتحرك. محتاج موبايل حديث، وتصوّر بالعرض والإيدين باينة. وماتصوّرش وشوش ناس أو ورق شخصي.",
      catNote_expert:"لو عندك تخصص (طب، قانون، برمجة، مالية…) الأجر بيبقى أعلى بكتير.", orbH:"✨ روح فين؟", skClassic:"الأصلي", skModern:"عالمي حديث", skEgypt:"مصري أصيل", skFantasy:"خيالي", eg:"مثلاً", alertSaving:"بنحفظ…", alertSaved:"اتحفظ التنبيه", alertInAppNote:"الإشعارات مش مسموحة على الموبايل ده، فهتشوف التنبيه جوه التطبيق لما تفتحه. تقدر تسمح بيها من إعدادات الموبايل.", alertNeed:"اكتب السعر اللي عاوز تتنبّه عنده الأول", alertBad:"اكتب السعر بالأرقام بس، زي 55.5",
      alertSetInApp:"اتحفظ ✓ هتشوف التنبيه جوه التطبيق لما تفتحه (الإشعارات مش متاحة هنا)", alertFail:"معرفناش نحفظ التنبيه، جرّب تاني", free:"مجاني", staleData:"آخر تحديث %s — ممكن يكون فيه تأخير", tapChart:"اضغط على أي سعر تشوف الرسم وتعمل تنبيه" },
    en: { headlines:"Top headlines now", chartNo:"The chart appears once there's enough data for this range.", hiLo:"High %s · Low %s", r1d:"Day", r7d:"Week", r30d:"Month", r1y:"Year",
      alertH:"Alert me when the price…", above:"Goes above", below:"Drops below", setAlert:"Set alert", alertSet:"Done, we'll alert you ✓", alertDel:"Remove alert", alertOn:"Your alert: %s",
      notifH:"Notifications", notifOn:"On", notifOff:"Off", notifJobs:"New Arabic AI-training roles", notifMoves:"Gold or USD moves 1% or more",
      notifSub:"Get notified about new Arabic AI-training roles and big gold/USD moves.", notifDenied:"Notifications are blocked in your browser or phone settings.",
      notifNeedInstall:"On iPhone, notifications only work from the installed app. Install Mogaz first.", notifReady:"Notifications on ✓",
      notifBg:"On Android we check in the background about hourly. On iPhone and desktop, alerts arrive while the app is open or when you open it.",
      sharePrices:"Share today's prices as an image", shareImg:"Share as image", shareMaking:"Preparing the image…", shareDone:"Image saved ✓", imgShare:"Share", imgSave:"Save image",
      cardKick:"Live prices", cardTitle:"Today's prices in Egypt", cardEst:"Gold is estimated, excluding workmanship", cardCta:"Get the free Mogaz app",
      cg21:"Gold 21K", cg24:"Gold 24K", cgp:"Gold pound", cusd:"US dollar", ceur:"Euro", csar:"Saudi riyal",
      cardJob:"AI-training job", cCompany:"Company", cPay:"Pay", cWhere:"Location", cRemote:"Remote", cardJobNote:"Work from home, paid in USD", cardJobCta:"Apply via the Mogaz app",
      aiSearch:"Search: Arabic, legal, medical, Mercor…", aiUpd:"List updated %s", learnH:"Learn AI for free", learnSub:"Free courses that prepare you for AI-training work.",
      lAr:"Arabic", lEn:"English", myAlerts:"My alerts", alNone:"No alerts yet", alNoneSub:"Tap any price on the Prices page and enter the level you want to be alerted at.", alAdd:"Add a new alert", alCount:"%s active alert(s)",
      alNotifOn:"Notifications: on", alNotifOff:"Notifications: off · turn on", alNow:"Now %s", alLeft:"%s away", alHit:"Reached", alHits:"Recently triggered", alDeleted:"Alert removed", notifInApp:"Alerts are on inside the app: you'll see them when you open it. To get them as phone notifications while it's closed, allow notifications:",
      notifReadyInApp:"Alerts on ✓ inside the app", notifAsk:"Allow notifications", notifWhy:"Your phone isn't allowing notifications for Mogaz. Do this:",
      hIos1:"Tap the Share button ⬆️ at the bottom of Safari", hIos2:"Choose “Add to Home Screen”", hIos3:"Open Mogaz from its icon, turn alerts on here again and tap “Allow”",
      hInApp:"You opened the link inside another app (Facebook/Instagram). Tap ⋮ and choose “Open in browser”, or install the app", hOld:"This browser doesn't support notifications. Open Mogaz in Chrome or Safari, or install the app",
      hIosDen:"Open iPhone Settings → Notifications → Mogaz → turn on Allow Notifications",
      hAndApp:"Open phone Settings → Apps → Mogaz → Notifications → turn on",
      hAndWeb:"In Chrome: tap 🔒 or ⚙️ next to the address → Permissions / Site settings → Notifications → Allow, then reload",
      hChrome:"Can't find it? Chrome → ⋮ → Settings → Site settings → Notifications → turn on “Sites can ask…”, turn off “Use quieter messaging”, and move thiqa-systems.github.io from Blocked to Allowed",
      alNotifApp:"Alerts: in-app only · allow notifications", notifAsking:"Asking your phone…", notifRetry:"Done the steps? Try again", diag:"Permission",
      notifQuiet:"Your phone blocked the permission prompt. Allow notifications manually:", hAndApp2:"Can't find it? Long-press the Mogaz icon → App info → Notifications → turn on",
      notifTest:"🔔 Send a test notification", testTitle:"Mogaz: notifications work ✓", testBody:"You'll get alerts like this when a price hits your level or a new Arabic AI role appears.", testSent:"Test sent — check your notifications", testFail:"It didn't arrive; make sure Mogaz notifications are allowed", skin:"Design", aiSubJobs:"Jobs", aiSubCos:"Companies", aiSubLearn:"Learn", fltBtn:"Filters", fltClear:"Clear filters", fltWhere:"Location", whereAr:"Arabic or open in Egypt", whereEg:"Egypt only", whereRemote:"Global remote", whereAll:"All",
      fltWhen:"Posted", whenAll:"Any time", when1:"Last 24 hours", when7:"Last week", fltSort:"Sort", sortNew:"Newest", sortCo:"By company", fltCo:"Company", coAll:"All companies",
      fltNone:"No roles match these filters right now. Try removing one.", coJobs:"%s open roles", coJobsAr:"%s in Arabic", cosSub:"%s AI-training companies. Tap a company to open its site, or the role count to see its openings.",
      coAuto:"Its open roles appear in the app automatically every 30 minutes.", coSearch:"Search companies: Mercor, Appen, Perle…", seeCos:"See all training companies →", catAll:"All", catPov:"🥽 Head-mounted video", catVoice:"🎙️ Voice", catMedia:"📷 Photo & video", catEval:"✍️ Evaluation & writing", catExpert:"🎓 Experts",
      catNote_voice:"Record your voice in your dialect, transcribe recordings, conversations and voice acting. You need a quiet place and headphones; most work runs on your phone.",
      catNote_media:"Take photos or short videos with your phone to train vision systems. Read the terms carefully and never film anyone without consent.",
      catNote_pov:"Mount your phone on a head strap and film what you do from your own point of view (cooking, cleaning, hands-on work); the videos teach robots how people move. You need a recent phone, landscape framing with your hands in view, and never film other people's faces or private papers.",
      catNote_expert:"If you have a specialty (medicine, law, coding, finance…) the pay is much higher.", orbH:"✨ Where to?", skClassic:"Classic", skModern:"Modern", skEgypt:"Egyptian", skFantasy:"Fantasy", eg:"e.g.", alertSaving:"Saving…", alertSaved:"Alert saved", alertInAppNote:"Notifications aren't allowed on this device, so you'll see the alert inside the app when you open it. You can allow them in your phone settings.", alertNeed:"Type the price you want to be alerted at first", alertBad:"Use numbers only, e.g. 55.5",
      alertSetInApp:"Saved ✓ You'll see the alert in the app when you open it (notifications aren't available here)", alertFail:"Couldn't save the alert, try again", free:"Free", staleData:"Updated %s — data may be delayed", tapChart:"Tap any price for its chart and alerts" }
  };
  Object.keys(I18N_X).forEach(function(l){ Object.keys(I18N_X[l]).forEach(function(k){ I18N[l][k] = I18N_X[l][k]; }); });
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
  P.bell = '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>';
  P.image = '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M5 17l4.5-4.5 3 3 2.5-2.5 4 4"/>';
  function icon(n){ return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || "") + "</svg>"; }
  qsa("[data-ico]").forEach(function(e){ e.insertAdjacentHTML("afterbegin", icon(e.getAttribute("data-ico"))); });
  $("btnRefresh").innerHTML = icon("refresh"); $("btnSettings").innerHTML = icon("gear");
  $("btnSaved").innerHTML = icon("bookmark") + '<i class="badge" id="savedBadge" hidden></i>';
  $("btnAlerts").innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg><i class="badge" id="alertsBadge" hidden></i>';
  qsa(".sico").forEach(function(e){ e.innerHTML = icon("search"); }); qsa(".qclr").forEach(function(e){ e.innerHTML = icon("x"); });
  $("fxSwap").innerHTML = icon("swap");

  function applyLang(){
    var r = document.documentElement; r.lang = lang; r.dir = lang === "en" ? "ltr" : "rtl";
    document.title = t("app");
    qsa("[data-t]").forEach(function(e){ e.textContent = t(e.getAttribute("data-t")); });
    qsa("[data-tp]").forEach(function(e){ e.placeholder = t(e.getAttribute("data-tp")); });
    qsa("[data-only]").forEach(function(e){ e.hidden = e.getAttribute("data-only") !== lang; });
    $("minuteH").innerHTML = icon("spark"); $("minuteH").appendChild(document.createTextNode(t("inMinute")));
    [["btnAlerts", "myAlerts"], ["btnSaved", "savedBtn"], ["btnSettings", "settingsBtn"], ["btnRefresh", "refreshBtn"], ["fxSwap", "swapCur"]].forEach(function(p){ $(p[0]).setAttribute("aria-label", t(p[1])); $(p[0]).title = t(p[1]); });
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
  var toastT; function toast(msg, ms){ var e = $("toast"); e.textContent = msg; e.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function(){ e.classList.remove("show"); }, ms || Math.max(2200, Math.min(5000, String(msg).length * 70))); }
  function norm(s){ return String(s || "").replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase(); }
  function link(url, cls, text){ var a = el("a", cls, text); if (safe(url)){ a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; } return a; }

  // ---------- الرأس ----------
  function header(){
    var h = new Date().getHours();
    $("greet").textContent = t(h < 5 ? "g1" : h < 12 ? "g2" : h < 17 ? "g3" : "g4");
    var d = new Date(), txt = d.toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    try { txt += " · " + d.toLocaleDateString(LOC() + "-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }); } catch(e){}
    $("today").textContent = txt;
    var age = state.data ? (Date.now() - Date.parse(state.data.updated)) / 60000 : 0;
    $("updated").textContent = state.data ? (age > 45 ? t("staleData", ago(state.data.updated)) : t("updated") + ago(state.data.updated)) : t("loading");
    $("updated").classList.toggle("warn", age > 45);
  }

  // ---------- الإعدادات ----------
  function themeNow(){ var th = load("theme", "auto"); return th === "dark" || (th === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); }
  function applyTheme(){ document.documentElement.setAttribute("data-theme", themeNow() ? "dark" : "light"); skinBar(); }
  // ---------- قوالب التصميم ----------
  var SKINS = ["classic", "modern", "egypt", "fantasy"];
  function skinNow(){ var k = load("skin", "classic"); return SKINS.indexOf(k) >= 0 ? k : "classic"; }
  function skinBar(){
    var bars = (window.MOGAZ_SKIN_BAR || {})[skinNow()]; if (!bars) return;
    qsa('meta[name="theme-color"]').forEach(function(m){ m.setAttribute("content", bars[themeNow() ? 1 : 0]); m.removeAttribute("media"); });
  }
  // أيقونة التبويب بألوان التصميم الحالي
  var LOGO_C = {"classic": {"g1": "#12807F", "g2": "#0A4F52", "fg": "#FFFFFF", "bar": "#0F6B6B", "acc": "#F3C45C"}, "modern": {"g1": "#6366F1", "g2": "#0EA5E9", "fg": "#FFFFFF", "bar": "#4F46E5", "acc": "#22D3EE"}, "egypt": {"g1": "#1D4E89", "g2": "#0C2244", "fg": "#F3D58A", "bar": "#163A72", "acc": "#C0533A", "ring": "#E2B857"}, "fantasy": {"g1": "#7C3AED", "g2": "#DB2777", "fg": "#FFFFFF", "bar": "#6D28D9", "acc": "#FDE68A"}};
  function skinFavicon(){
    var c = LOGO_C[skinNow()] || LOGO_C.classic, ln = document.querySelector('link[rel="icon"]'); if (!ln) return;
    var bars = [[170,166,192],[218,215,144],[266,264,96]].map(function(b){ return '<rect x="'+b[0]+'" y="'+b[1]+'" width="'+b[2]+'" height="34" rx="17" fill="'+c.bar+'"/>'; }).join("");
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c.g1+'"/><stop offset="1" stop-color="'+c.g2+'"/></linearGradient></defs><rect width="512" height="512" rx="120" fill="url(#g)"/>' +
      (c.ring ? '<rect x="22" y="22" width="468" height="468" rx="98" fill="none" stroke="'+c.ring+'" stroke-width="12"/>' : '') +
      '<path d="M166 120H346A70 70 0 0 1 416 190V274A70 70 0 0 1 346 344H340L378 406L290 344H166A70 70 0 0 1 96 274V190A70 70 0 0 1 166 120Z" fill="'+c.fg+'"/>' + bars + '<circle cx="134" cy="183" r="19" fill="'+c.acc+'"/></svg>';
    ln.type = "image/svg+xml"; ln.href = "data:image/svg+xml," + encodeURIComponent(svg);
  }
  function applySkin(k){
    var r = document.documentElement, fonts = window.MOGAZ_SKIN_FONTS || {};
    if (k === "classic") r.removeAttribute("data-skin"); else r.setAttribute("data-skin", k);
    var old = $("skinFont"); if (old) old.remove();
    if (fonts[k]) { var ln = document.createElement("link"); ln.rel = "stylesheet"; ln.id = "skinFont"; ln.href = fonts[k]; document.head.appendChild(ln); }
    skinBar(); skinLayout(); skinFavicon();
  }
  // التخطيط: المصري بينقل شريط الأقسام لفوق، والخيالي بيستبدله بالكرة السحرية
  function skinLayout(){
    var k = skinNow(), nav = $("navBar"), hero = document.querySelector("header.hero");
    if (!nav || !hero) return;
    if (k === "egypt") { if (hero.nextElementSibling !== nav) hero.insertAdjacentElement("afterend", nav); }
    else if (nav.nextElementSibling !== $("instWrap")) document.body.insertBefore(nav, $("instWrap"));
    orbClose(); orbIcon();
  }
  function orbIcon(){ var o = $("orb"); if (!o) return; var b = document.querySelector('#nav button[aria-current="page"] [data-ico]');
    o.innerHTML = icon(b ? b.getAttribute("data-ico") : "spark"); o.setAttribute("aria-label", t("orbH")); }
  function orbClose(){ var n = $("navBar"); if (n) n.classList.remove("open"); var o = $("orb"); if (o) o.classList.remove("on"); }
  function segPick(boxId, attr, cur){ qsa("#" + boxId + " button").forEach(function(b){ b.setAttribute("aria-pressed", String(b.getAttribute(attr)) === String(cur) ? "true" : "false"); }); }
  function renderSheet(){ segPick("langSeg", "data-l", lang); segPick("themeSeg", "data-th", load("theme", "auto")); segPick("skinSeg", "data-sk", skinNow()); segPick("fsSeg", "data-fs", load("fs", 16)); renderNotif(); }
  function openSheet(open){ $("sheetWrap").hidden = !open; if (open) renderSheet(); }
  $("btnSettings").addEventListener("click", function(){ openSheet(true); });
  $("sheetBg").addEventListener("click", function(){ openSheet(false); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") openSheet(false); });
  qsa("#langSeg button").forEach(function(b){ b.addEventListener("click", function(){ lang = b.getAttribute("data-l"); save("lang", lang); applyLang(); renderSheet(); render(); if (!$("instWrap").hidden) renderInst(); }); });
  qsa("#skinSeg button").forEach(function(b){ b.addEventListener("click", function(){
    var k = b.getAttribute("data-sk"); save("skin", k); applySkin(k); renderSheet(); track("skin/" + k, "تغيير التصميم"); }); });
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
      b.addEventListener("click", function(){ openPx(x.id); });
      tk.appendChild(b);
    });
    tk.hidden = !tk.children.length;
  }
  function renderPrices(){
    seg("priceSeg", "data-p", state.pt, "[data-pp]", function(v){ state.pt = v; renderPrices(); });
    $("pricesUpd").textContent = state.data ? t("updated") + ago(state.data.updated) + " · " + t("tapChart") : "";
    var box = $("groups"); box.textContent = "";
    [["gold", "gGold", "coin"], ["fx", "gFx", "swap"], ["global", "gGlobal", "chart"]].forEach(function(g){
      var items = markets().filter(function(x){ return (x.group || GROUP_OF[x.id] || "global") === g[0]; });
      if (!items.length) return;
      var c = el("div", "card group"), h = el("h2", "h2"); h.innerHTML = icon(g[2]); h.appendChild(document.createTextNode(t(g[1])));
      c.appendChild(h);
      var ul = el("ul", "rows");
      items.forEach(function(x){
        var li = el("li", "tap" + (x.stale ? " stale" : "")), nm = el("span", "nm", mName(x));
        li.tabIndex = 0; li.setAttribute("role", "button");
        li.addEventListener("click", function(){ openPx(x.id); });
        li.addEventListener("keydown", function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPx(x.id); } });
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
    $("minuteH").innerHTML = icon("spark"); $("minuteH").appendChild(document.createTextNode(t(d.minuteFallback ? "headlines" : "inMinute")));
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
  bindSearch($("aiq"), "aiQ", function(){ if (state.jobs) renderAiJobs(state.jobs); });

  // ---------- وظائف تدريب الذكاء الاصطناعي ----------
  var LOGO = { "Meridial (Invisible)": "meridial", "Welo Data": "welo", "Mercor": "mercor", "Scale AI": "scale", "Prolific": "prolific", "Toloka": "toloka",
    "Invisible": "invisible", "Turing": "turing", "Handshake AI": "handshake", "micro1": "micro1", "Begun": "begun", "Outlier": "outlier", "DataAnnotation": "dataannotation", "OpenTrain AI": "opentrain", "Appen (CrowdGen)": "appen", "Babel Audio": "babel" };
  function logoEl(key, name, cls){
    var w = el("span", cls || "logo"); key = key || LOGO[name];
    if (key && /^[a-z0-9]+$/.test(key)){ var im = el("img"); im.src = "icons/logos/" + key + ".png"; im.alt = ""; im.loading = "lazy"; im.width = 40; im.height = 40;
      im.onerror = function(){ w.textContent = name.charAt(0); }; w.appendChild(im); }
    else w.textContent = (name || "?").charAt(0);
    return w;
  }
  function refBadge(){ var b = el("i", "refb", t("refTag")); b.dir = lang === "en" ? "ltr" : "rtl"; return b; }
  // ---------- تدريب AI: 3 أقسام (الوظايف / الشركات / اتعلم) + فلاتر ----------
  var AIF_DEF = { where: "ar", co: "", when: "all", sort: "new" };
  state.aiFlt = state.aiFlt || JSON.parse(JSON.stringify(AIF_DEF));
  var EG_RE = /egypt|cairo|alexandria|مصر|egyptian|sa'?idi/i;
  function aiFltCount(){ var f = state.aiFlt, n = 0; Object.keys(AIF_DEF).forEach(function(k){ if (f[k] !== AIF_DEF[k]) n++; }); return n; }
  function renderAiJobs(J){
    var box = $("jobsAi"); box.textContent = "";
    var A = J.aiTraining || {}, f = state.aiFlt, sub = state.aiSub || "jobs";
    var AJ = state.data && state.data.aiJobs, items = (AJ && AJ.items) || [];
    var plats = A.platforms || [];
    var platNames = {}; plats.forEach(function(p){ platNames[p.name] = 1; });
    var autoCos = ((AJ && AJ.companies) || []).filter(function(c){ return !platNames[c.name]; });
    $("aiq").closest("label").hidden = sub === "learn";
    $("aiq").placeholder = t(sub === "cos" ? "coSearch" : "aiSearch");

    // الأقسام
    var tabs = el("div", "seg aisub");
    [["jobs", t("aiSubJobs")], ["cos", t("aiSubCos") + " (" + nf(plats.length + autoCos.length) + ")"], ["learn", t("aiSubLearn")]].forEach(function(p){
      var b = el("button", null, p[1]); b.type = "button"; b.setAttribute("aria-pressed", sub === p[0] ? "true" : "false");
      b.addEventListener("click", function(){ state.aiSub = p[0]; renderAiJobs(J); window.scrollTo(0, Math.min(window.scrollY, $("jobsAi").getBoundingClientRect().top + window.scrollY - 140)); track("ai-sub/" + p[0], "قسم تدريب AI"); });
      tabs.appendChild(b); });
    box.appendChild(tabs);

    var aq = norm((state.aiQ || "").trim());
    var cat = state.aiCat || "all";
    var inCat = function(x){ return cat === "all" || (x.cat || "eval") === cat; };
    var CATL = { pov: "catPov", voice: "catVoice", media: "catMedia", expert: "catExpert" };
    function catChips(){
      var cats = el("div", "chips aicats"); cats.setAttribute("role", "group");
      [["all", "catAll"], ["pov", "catPov"], ["voice", "catVoice"], ["media", "catMedia"], ["eval", "catEval"], ["expert", "catExpert"]].forEach(function(p){
        var b = el("button", "chip", t(p[1])); b.type = "button"; b.setAttribute("aria-pressed", cat === p[0] ? "true" : "false");
        b.addEventListener("click", function(){ state.aiCat = p[0]; renderAiJobs(J); track("ai-cat/" + p[0], "تصنيف وظايف AI"); }); cats.appendChild(b); });
      box.appendChild(cats);
      if (cat !== "all" && t("catNote_" + cat) !== "catNote_" + cat) box.appendChild(el("p", "fine cat-note", t("catNote_" + cat)));
    }

    if (sub === "learn"){ renderLearn(A, box); aiFooter(A, box); return; }
    if (sub === "cos"){ catChips(); renderCos(J, A, plats, autoCos, items, aq, cat, box); aiFooter(A, box); return; }

    // ===== الوظايف =====
    var intro = el("div", "card intro"), ip = el("p", null, L(A.intro)); ip.style.margin = "0"; intro.appendChild(ip); box.appendChild(intro);
    catChips();

    // شريط الفلاتر
    var fb = el("div", "fltbar"), fbtn = el("button", "pillbtn fltbtn"); fbtn.type = "button";
    var nF = aiFltCount(); fbtn.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
    fbtn.appendChild(document.createTextNode(t("fltBtn") + (nF ? " (" + nf(nF) + ")" : ""))); fbtn.setAttribute("aria-expanded", state.aiFltOpen ? "true" : "false");
    fbtn.addEventListener("click", function(){ state.aiFltOpen = !state.aiFltOpen; renderAiJobs(J); });
    fb.appendChild(fbtn);
    if (nF){ var clr = el("button", "linkbtn", t("fltClear")); clr.type = "button"; clr.addEventListener("click", function(){ state.aiFlt = JSON.parse(JSON.stringify(AIF_DEF)); renderAiJobs(J); }); fb.appendChild(clr); }
    box.appendChild(fb);

    var allCos = {}; items.forEach(function(x){ allCos[x.company] = (allCos[x.company] || 0) + 1; }); (A.featured || []).forEach(function(x){ allCos[x.company] = (allCos[x.company] || 0) + 1; });
    if (state.aiFltOpen){
      var pn = el("div", "card fltpanel");
      function grp(label, key, opts){
        var g = el("div", "fltg"); g.appendChild(el("b", null, t(label))); var ch = el("div", "chips wrapc");
        opts.forEach(function(o){ var b = el("button", "chip", o[1]); b.type = "button"; b.setAttribute("aria-pressed", f[key] === o[0] ? "true" : "false");
          b.addEventListener("click", function(){ f[key] = o[0]; renderAiJobs(J); track("ai-flt/" + key, "فلتر وظايف AI"); }); ch.appendChild(b); });
        g.appendChild(ch); pn.appendChild(g);
      }
      grp("fltWhere", "where", [["ar", t("whereAr")], ["eg", t("whereEg")], ["remote", t("whereRemote")], ["all", t("whereAll")]]);
      grp("fltWhen", "when", [["all", t("whenAll")], ["1", t("when1")], ["7", t("when7")]]);
      grp("fltSort", "sort", [["new", t("sortNew")], ["co", t("sortCo")]]);
      grp("fltCo", "co", [["", t("coAll")]].concat(Object.keys(allCos).sort().map(function(c){ return [c, c + " · " + nf(allCos[c])]; })));
      box.appendChild(pn);
    }

    var isNewJob = function(x){ return x.seen && Date.now() - Date.parse(x.seen) < 24 * 3600e3; };
    function pass(x, featured){
      if (aq && norm(x.title + " " + (x.company || "") + " " + (x.loc || "") + " " + (x.pay || "")).indexOf(aq) < 0) return false;
      if (!inCat(x)) return false;
      if (f.co && x.company !== f.co) return false;
      var ar = featured ? x.arabic !== false : x.arabic;
      if (f.where === "ar" && !ar && !aq) return false;
      if (f.where === "remote" && ar) return false;
      if (f.where === "eg" && !(EG_RE.test((x.title || "") + " " + (x.loc || "")) || (featured && ar))) return false;
      if (f.when !== "all"){ var ts = Date.parse(x.seen || x.date || ""); if (!ts || Date.now() - ts > (+f.when) * 86400e3) return false; }
      return true;
    }
    function sorter(a, b){ return f.sort === "co" ? String(a.company).localeCompare(String(b.company)) : (Date.parse(b.seen || b.date || 0) || 0) - (Date.parse(a.seen || a.date || 0) || 0); }
    function shareBtn(x){ var b = el("button", "jshare"); b.type = "button"; b.innerHTML = icon("image"); b.setAttribute("aria-label", t("shareImg")); b.title = t("shareImg");
      b.addEventListener("click", function(e){ e.preventDefault(); e.stopPropagation(); shareJob(x); }); return b; }
    function jobRow(a, x){ var w = el("div", "ajw"); w.appendChild(a); w.appendChild(shareBtn(x)); return w; }

    var F = (A.featured || []).filter(function(x){ return safe(x.url) && pass(x, true); }), Fh = [];
    if (f.when !== "all") F = [];
    var featUrls = {}; (A.featured || []).forEach(function(x){ featUrls[x.url] = 1; });
    if (f.sort === "co") F.sort(sorter);
    if (F.length){
      var fc = el("div", "card group"), fh = el("h2", "h2"); fh.innerHTML = icon("spark"); fh.appendChild(document.createTextNode(t("aiFeatH"))); fc.appendChild(fh);
      Fh = JOBS_LOCKED ? F.slice(PREVIEW) : []; if (JOBS_LOCKED) F = F.slice(0, PREVIEW);
      F.forEach(function(x){
        var a = link(x.url, "ajob row"); a.appendChild(logoEl(x.logo, x.company));
        var tt = el("span", "tt"); tt.appendChild(el("b", null, x.title));
        var m = el("span", "m"); if (CATL[x.cat]) m.appendChild(el("i", "cat-tag", t(CATL[x.cat]))); m.appendChild(el("span", "src", x.company)); if (x.pay) m.appendChild(el("span", "pay", x.pay)); if (!x.noRef) m.appendChild(refBadge());
        tt.appendChild(m); a.appendChild(tt); fc.appendChild(jobRow(a, { title: x.title, company: x.company, pay: x.pay, loc: x.loc, url: x.url, ref: !x.noRef }));
      });
      box.appendChild(fc);
    }

    var c = el("div", "card group"), h = el("h2", "h2"); h.innerHTML = icon("brief"); h.appendChild(document.createTextNode(t("aiOpenH"))); c.appendChild(h);
    var list = items.filter(function(x){ return safe(x.url) && !featUrls[x.url] && pass(x, false); }).sort(sorter);
    if (f.sort === "new") list.sort(function(a, b){ return (b.arabic - a.arabic) || sorter(a, b); });
    var total = list.length;
    c.appendChild(el("p", "sub gsub", (total ? t("aiCount", nf(total)) : aq ? t("noResults", state.aiQ.trim()) : t(aiFltCount() || cat !== "all" ? "fltNone" : "aiEmpty")) + (AJ && AJ.at ? " · " + t("aiUpd", ago(AJ.at)) : "")));
    var hiddenAi = JOBS_LOCKED ? list.slice(PREVIEW) : [];
    if (JOBS_LOCKED) list = list.slice(0, PREVIEW);
    list.forEach(function(x){
      var a = link(x.url, "ajob row"); a.appendChild(logoEl(null, x.company));
      var tt = el("span", "tt"); tt.appendChild(el("b", null, x.title));
      var m = el("span", "m"); if (isNewJob(x)) m.appendChild(el("i", "new", t("isNew"))); if (CATL[x.cat]) m.appendChild(el("i", "cat-tag", t(CATL[x.cat]))); m.appendChild(el("span", "src", x.company)); if (x.loc) m.appendChild(el("span", null, x.loc)); if (x.date) m.appendChild(el("span", null, ago(x.date)));
      tt.appendChild(m); a.appendChild(tt); c.appendChild(jobRow(a, x));
    });
    box.appendChild(c);
    var lockedN = hiddenAi.length + Fh.length;
    if (lockedN){ box.appendChild(blurRows(hiddenAi)); box.appendChild(lockCard(lockedN)); }
    var more = el("button", "pillbtn wide"); more.type = "button"; more.textContent = t("seeCos");
    more.addEventListener("click", function(){ state.aiSub = "cos"; renderAiJobs(J); }); box.appendChild(more);
    aiFooter(A, box);
  }

  // كل شركات التدريب في قسم واحد
  function renderCos(J, A, plats, autoCos, items, aq, cat, box){
    var counts = {}, countsAr = {};
    items.forEach(function(x){ counts[x.company] = (counts[x.company] || 0) + 1; if (x.arabic) countsAr[x.company] = (countsAr[x.company] || 0) + 1; });
    (((state.data && state.data.aiJobs) || {}).companies || []).forEach(function(c){ counts[c.name] = Math.max(counts[c.name] || 0, c.n); countsAr[c.name] = Math.max(countsAr[c.name] || 0, c.ar); });
    var TAGL = { pov: "catPov", voice: "catVoice", media: "catMedia", eval: "catEval", expert: "catExpert" };
    var rows = plats.map(function(p){ return p; }).concat(autoCos.map(function(c){ return { name: c.name, url: c.url, auto: true }; }));
    rows = rows.filter(function(p){ return (cat === "all" || !p.tags || p.tags.indexOf(cat) >= 0 || (p.auto && cat === "all")) && (!aq || norm(p.name + " " + L(p) || "").indexOf(aq) >= 0); });
    if (cat !== "all") rows = rows.filter(function(p){ return !p.auto; });
    var pc = el("div", "card group"), hh = el("h2", "h2"); hh.innerHTML = icon("brief"); hh.appendChild(document.createTextNode(t("aiPlatH"))); pc.appendChild(hh);
    pc.appendChild(el("p", "sub gsub", t("cosSub", nf(rows.length))));
    rows.forEach(function(p){
      if (!safe(p.url)) return;
      var wrap = el("div", "platw coc"), a = link(p.url, "plat"), tt = el("span", "tt"), nm = el("b", null, p.name);
      if (p.ref) nm.appendChild(refBadge());
      tt.appendChild(nm);
      tt.appendChild(el("span", null, p.auto ? t("coAuto") : L(p)));
      if (p.tags && p.tags.length){ var tg = el("span", "cotags"); p.tags.forEach(function(x){ if (TAGL[x]) tg.appendChild(el("i", "cat-tag", t(TAGL[x]))); }); tt.appendChild(tg); }
      var g = el("span", "go"); g.innerHTML = icon("link");
      a.appendChild(logoEl(p.logo, p.name, "ico logo")); a.appendChild(tt); a.appendChild(g); wrap.appendChild(a);
      if (p.domains && p.domains.length){ var ds = el("div", "pills doms");
        p.domains.forEach(function(d){ if (safe(d.url)) ds.appendChild(link(d.url, "pill", L(d))); }); wrap.appendChild(ds); }
      var n = counts[p.name] || 0, nar = countsAr[p.name] || 0;
      if (n){
        var jb = el("button", "cojobs"); jb.type = "button";
        jb.textContent = t("coJobs", nf(n)) + (nar ? " · " + t("coJobsAr", nf(nar)) : "") + " ←";
        jb.addEventListener("click", function(){ state.aiSub = "jobs"; state.aiFlt.co = p.name; state.aiFlt.where = nar ? "ar" : "all"; state.aiCat = "all"; state.aiQ = ""; $("aiq").value = ""; renderAiJobs(J); track("co-jobs", "وظايف شركة"); });
        wrap.appendChild(jb);
      }
      pc.appendChild(wrap);
    });
    box.appendChild(pc);
  }
  function renderLearn(A, box){
    if (!A.learn || !A.learn.length) return;
    var lc = el("div", "card group"), lh = el("h2", "h2"); lh.innerHTML = icon("spark"); lh.appendChild(document.createTextNode(t("learnH"))); lc.appendChild(lh);
    lc.appendChild(el("p", "sub gsub", t("learnSub")));
    A.learn.forEach(function(p){ if (!safe(p.url)) return;
      var a = link(p.url, "plat"), ic = el("span", "ico"); ic.innerHTML = icon("spark");
      var tt = el("span", "tt"), nm = el("b", null, lang === "en" ? p.en_name || p.name : p.name);
      nm.appendChild(el("i", "lang-tag", t(p.lang === "ar" ? "lAr" : "lEn"))); if (p.ref) nm.appendChild(refBadge());
      tt.appendChild(nm); tt.appendChild(el("span", null, L(p))); var g = el("span", "go"); g.innerHTML = icon("link");
      a.appendChild(ic); a.appendChild(tt); a.appendChild(g); lc.appendChild(a); });
    box.appendChild(lc);
  }
  function aiFooter(A, box){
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
    // شريط الأسعار والتحية في الرئيسية بس؛ باقي الأقسام رأسها مختصر
    VIEWS.forEach(function(x){ document.body.classList.toggle("v-" + x, x === v); });
    VIEWS.forEach(function(x){ $("v-" + x).hidden = x !== v; });
    qsa("#nav button").forEach(function(b){ if (b.getAttribute("data-v") === v) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    if (!noHash && location.hash !== "#" + v) history.replaceState(null, "", v === "news" ? location.pathname + location.search : "#" + v);
    render(); window.scrollTo(0, 0); orbClose(); orbIcon();
  }
  qsa("#nav button").forEach(function(b){ b.addEventListener("click", function(){ go(b.getAttribute("data-v")); }); });
  $("orb").addEventListener("click", function(){ var n = $("navBar"), open = !n.classList.contains("open"); n.classList.toggle("open", open); $("orb").classList.toggle("on", open);
    $("orb").innerHTML = open ? '<span style="font-size:30px;line-height:1">×</span>' : ""; if (!open) orbIcon(); });
  $("navBar").addEventListener("click", function(e){ if (e.target === $("navBar")) { orbClose(); orbIcon(); } });
  qsa("#navActs button").forEach(function(b){ b.addEventListener("click", function(){ orbClose(); orbIcon(); var x = $(b.getAttribute("data-act")); if (x) x.click(); }); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape" && $("navBar").classList.contains("open")) { orbClose(); orbIcon(); } });
  skinLayout(); skinFavicon();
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

  // ===================== رسوم الأسعار + التنبيهات + المشاركة بصورة =====================
  var EST = /\s*\((?:تقديري|est\.)\)/;

  // ---------- تاريخ الأسعار ----------
  var hist = null, histAt = 0;
  function loadHist(){
    if (hist && Date.now() - histAt < 10 * 60e3) return Promise.resolve(hist);
    return fetch("history.json?t=" + Math.floor(Date.now() / 600000), { cache: "no-cache" })
      .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(h){ hist = h; histAt = Date.now(); return h; });
  }
  function seriesFor(id, range){
    var H = hist || {}, d = (H.daily && H.daily[id]) || [], h = (H.hourly && H.hourly[id]) || [], s;
    if (range === "1d") s = h.slice(-24).map(function(p){ return [p[0] + ":00:00Z", p[1]]; });
    else if (range === "7d") s = h.map(function(p){ return [p[0] + ":00:00Z", p[1]]; });
    else s = d.slice(range === "30d" ? -30 : -366).map(function(p){ return [p[0] + "T12:00:00", p[1]]; });
    var m = markets().filter(function(x){ return x.id === id; })[0];
    if (m && !m.stale && isFinite(m.value)) s.push([m.asOf || new Date().toISOString(), m.value]);
    return s.filter(function(p){ return isFinite(p[1]); });
  }
  function chartEl(s, digits){
    var box = el("div", "px-chart");
    if (s.length < 3){ box.appendChild(el("p", "fine", t("chartNo"))); return box; }
    var W = 600, Hh = 170, v = s.map(function(p){ return p[1]; }), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), r = hi - lo || 1;
    var X = function(i){ return i / (s.length - 1) * W; }, Y = function(y){ return Hh - 10 - (y - lo) / r * (Hh - 20); };
    var d = s.map(function(p, i){ return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join(" ");
    var up = v[v.length - 1] >= v[0], col = up ? "var(--up,#0F6B6B)" : "var(--down,#B4452F)";
    var lab = el("div", "px-lab"), first = s[0], last = s[s.length - 1];
    var ch = (last[1] - first[1]) / first[1] * 100;
    function setLab(i){ var p = s[i]; lab.textContent = nf(p[1], digits) + " · " + new Date(p[0]).toLocaleString(LOC(), { day: "numeric", month: "short", hour: s.length > 40 && /T\d\d:00:00Z$/.test(p[0]) ? "numeric" : undefined }); }
    lab.textContent = (ch >= 0 ? "▲ +" : "▼ ") + ch.toFixed(2) + "% · " + t("hiLo", nf(hi, digits), nf(lo, digits));
    box.appendChild(lab);
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + Hh); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("role", "img");
    svg.innerHTML = '<path d="' + d + ' L' + W + ' ' + Hh + ' L0 ' + Hh + 'Z" fill="' + col + '" opacity=".12"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>' +
      '<line class="cur" x1="0" x2="0" y1="0" y2="' + Hh + '" stroke="var(--muted)" stroke-width="1" vector-effect="non-scaling-stroke" opacity="0"/>';
    var cur = svg.querySelector(".cur");
    function scrub(e){
      var b = svg.getBoundingClientRect(), fx = (e.clientX - b.left) / b.width;
      var i = Math.max(0, Math.min(s.length - 1, Math.round(fx * (s.length - 1))));
      cur.setAttribute("x1", X(i)); cur.setAttribute("x2", X(i)); cur.setAttribute("opacity", ".6"); setLab(i);
    }
    svg.addEventListener("pointermove", scrub); svg.addEventListener("pointerdown", scrub);
    box.appendChild(svg);
    var ax = el("div", "px-ax"); ax.appendChild(el("span", null, new Date(first[0]).toLocaleDateString(LOC(), { day: "numeric", month: "short" })));
    ax.appendChild(el("span", null, new Date(last[0]).toLocaleDateString(LOC(), { day: "numeric", month: "short" }))); box.appendChild(ax);
    return box;
  }

  // ---------- لوحة السعر: رسم + تنبيه + مشاركة ----------
  var px = { id: null, range: "30d" };
  function digitsOf(m){ return m.value < 10 ? 4 : m.value < 1000 ? 2 : 0; }
  function openPx(id){ px.id = id; $("pxWrap").hidden = false; renderPx();
    var m0 = markets().filter(function(x){ return x.id === id; })[0]; if (m0) renderPxAlert(m0); loadHist().catch(function(){ hist = hist || { daily: {}, hourly: {} }; }).then(renderPx); track("price-sheet/" + id, "فتح سعر"); }
  function closePx(){ $("pxWrap").hidden = true; }
  function renderPx(){
    var m = markets().filter(function(x){ return x.id === px.id; })[0]; if (!m || $("pxWrap").hidden) return;
    $("pxH").textContent = mName(m).replace(EST, "");
    $("pxSub").textContent = mSrc(m) + (m.asOf ? " · " + ago(m.asOf) : "");
    var v = $("pxVal"); v.textContent = ""; var b = el("b", null, nf(m.value)); b.appendChild(el("small", null, " " + mUnit(m))); v.appendChild(b); v.appendChild(chg(m));
    segPick("pxSeg", "data-r", px.range);
    var c = $("pxChart"); c.textContent = "";
    if (!hist) c.appendChild(el("p", "fine", t("loading"))); else c.appendChild(chartEl(seriesFor(m.id, px.range), digitsOf(m)));
  }
  // يقبل الأرقام العربية والفواصل: «٥٥٫٥» أو «5,821» أو «55.5»
  function toNum(v){
    v = String(v || "").trim().replace(/[٠-٩]/g, function(d){ return d.charCodeAt(0) - 1632; }).replace(/[۰-۹]/g, function(d){ return d.charCodeAt(0) - 1776; })
      .replace(/٫/g, ".").replace(/[٬,\s]/g, "");
    return v && /^\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN;
  }
  function renderPxAlert(m){
    var box = $("pxAlert"); box.textContent = "";
    var h = el("h3"); h.innerHTML = icon("bell"); h.appendChild(document.createTextNode(t("alertH"))); box.appendChild(h);
    var row = el("div", "px-in");
    function inp(ph){ var i = el("input"); i.type = "text"; i.inputMode = "decimal"; i.autocomplete = "off"; i.dir = "ltr"; i.placeholder = ph; i.setAttribute("enterkeyhint", "done");
      i.addEventListener("keydown", function(e){ if (e.key === "Enter") { e.preventDefault(); save(); } }); return i; }
    var eg = function(v){ return t("eg") + " " + Number(v).toLocaleString("en-US", { maximumFractionDigits: digitsOf(m) }); };
    var a = inp(eg(m.value * 1.02)), bl = inp(eg(m.value * 0.98));
    var la = el("label"), lb = el("label"); la.appendChild(el("span", null, t("above"))); la.appendChild(a); lb.appendChild(el("span", null, t("below"))); lb.appendChild(bl);
    row.appendChild(la); row.appendChild(lb); box.appendChild(row);
    var go = el("button", "inst-go"); go.type = "button"; go.innerHTML = icon("bell"); go.appendChild(document.createTextNode(t("setAlert"))); box.appendChild(go);
    var cur = el("div", "alert-on"); cur.hidden = true; box.appendChild(cur);
    var note = el("p", "fine", t("alertInAppNote")); note.hidden = true; box.appendChild(note);
    function showCur(flash){ if (!window.MogazAlerts) return; MogazAlerts.read().then(function(s){ var x = s.targets[m.id]; cur.textContent = "";
      cur.hidden = !x; if (!x) return; var parts = []; if (x.above != null) parts.push(t("above") + " " + nf(x.above)); if (x.below != null) parts.push(t("below") + " " + nf(x.below));
      if (flash) { cur.classList.remove("flash"); void cur.offsetWidth; cur.classList.add("flash"); }
      var ic = el("span", "ai"); ic.innerHTML = icon("bell"); cur.appendChild(ic);
      cur.appendChild(el("span", "at", t("alertOn", parts.join(" · "))));
      var del = el("button", "linkbtn", t("alertDel")); del.type = "button";
      del.addEventListener("click", function(){ alertsCfg(function(s2){ delete s2.targets[m.id]; }).then(function(){ showCur(); alertsBadge(); }); }); cur.appendChild(del); }); }
    // الضغط على الزرار مبيقفلش الكيبورد الأول، عشان الشاشة متتحركش والضغطة متضيعش
    go.addEventListener("mousedown", function(e){ e.preventDefault(); });
    go.addEventListener("click", function(){ save(); });
    var busy = false;
    function setBtn(state){
      go.classList.remove("busy", "ok"); go.disabled = state === "busy";
      if (state === "busy") { go.classList.add("busy"); go.innerHTML = '<span class="spin-dot"></span>'; go.appendChild(document.createTextNode(t("alertSaving"))); }
      else if (state === "ok") { go.classList.add("ok"); go.textContent = "✓ " + t("alertSaved"); }
      else { go.innerHTML = icon("bell"); go.appendChild(document.createTextNode(t("setAlert"))); }
    }
    // الحفظ الأول وعلى طول، وبعدين نطلب إذن الإشعارات من غير ما نستناه
    function save(){
      if (busy) return;
      var A = toNum(a.value), B = toNum(bl.value);
      if (!isFinite(A) && !isFinite(B)) { toast(t(a.value || bl.value ? "alertBad" : "alertNeed"), 4000); a.focus(); return; }
      busy = true; setBtn("busy");
      alertsCfg(function(s){ var x = s.targets[m.id] || {}; if (isFinite(A)) x.above = A; if (isFinite(B)) x.below = B; s.targets[m.id] = x; })
        .then(function(){
          a.value = ""; bl.value = ""; a.blur(); bl.blur(); setBtn("ok"); showCur(true); alertsBadge(); track("alert-set/" + m.id, "تنبيه سعر");
          setTimeout(function(){ setBtn(); busy = false; }, 2500);
          if (canNotify && Notification.permission === "granted") { regPeriodic(); return; }
          askPerm(true).then(function(ok){ if (ok) regPeriodic(); else note.hidden = false; });
        })
        .catch(function(){ setBtn(); busy = false; toast(t("alertFail"), 4000); });
    }
    showCur();
  }
  qsa("#pxSeg button").forEach(function(b){ b.addEventListener("click", function(){ px.range = b.getAttribute("data-r"); renderPx(); }); });
  $("pxBg").addEventListener("click", closePx); $("pxClose").addEventListener("click", closePx);
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") { closePx(); closeImg(); } });
  $("pxShare").addEventListener("click", function(){ sharePrices(); });

  // ---------- الإشعارات ----------
  var canNotify = "Notification" in window && "serviceWorker" in navigator;
  function swReg(){ return navigator.serviceWorker ? navigator.serviceWorker.ready : Promise.reject(new Error("no sw")); }
  function showNote(title, opt){
    if (canNotify && Notification.permission === "granted") return swReg().then(function(r){ return r.showNotification(title, opt); }).catch(function(){ toast(title); });
    toast(title + (opt && opt.body ? " — " + opt.body.split("\n")[0] : ""));
  }
  // quiet: لو الإذن مش متاح نكمّل برضه (التنبيه هيظهر جوه التطبيق وهو مفتوح)
  function askPerm(quiet){
    if (!canNotify) { toast(t(isIOS && !standalone ? "notifNeedInstall" : "notifDenied")); return Promise.resolve(false); }
    if (Notification.permission === "granted") return Promise.resolve(true);
    if (Notification.permission === "denied") { if (!quiet) toast(t("notifDenied")); return Promise.resolve(false); }
    return new Promise(function(res){
      var done = function(p){ res(p || Notification.permission); };
      try { var r = Notification.requestPermission(done); if (r && r.then) r.then(done, function(){ done("denied"); }); } catch(e){ done("denied"); }
      setTimeout(function(){ done(Notification.permission); }, 15000); // لو المتصفح مردّش، نكمّل
    }).then(function(p){ if (p !== "granted" && !quiet) toast(t("notifDenied")); return p === "granted"; });
  }
  function regPeriodic(){
    swReg().then(function(r){
      if (!r.periodicSync || !navigator.permissions) return;
      return navigator.permissions.query({ name: "periodic-background-sync" }).then(function(s){ if (s.state === "granted") return r.periodicSync.register("mogaz-check", { minInterval: 60 * 60 * 1000 }); });
    }).catch(function(){});
  }
  function alertsCfg(fn){
    if (!window.MogazAlerts) return Promise.reject(new Error("no alerts"));
    return MogazAlerts.read().then(function(s){ fn(s); s.cfg.lang = lang; return MogazAlerts.write(s); });
  }
  function runAlerts(d){ if (window.MogazAlerts) MogazAlerts.run(d, showNote).then(function(){ alertsBadge(); renderAlerts(); }).catch(function(){}); }
  // حالة إذن الإشعارات على الجهاز: granted / default / denied / ios-browser / unsupported
  function permState(){
    if (!canNotify) return isIOS && !standalone ? "ios-browser" : "unsupported";
    return Notification.permission;
  }
  // خطوات فتح الإشعارات حسب نوع الجهاز
  function notifHelp(ps){
    var box = $("notifHelp"); box.textContent = ""; box.hidden = ps === "granted";
    if (ps === "granted") return;
    var steps = [], quiet = load("permQuiet", 0) > 0;
    if (ps === "ios-browser") steps = ["hIos1", "hIos2", "hIos3"];
    else if (ps === "unsupported") steps = [inApp ? "hInApp" : "hOld"];
    else if (ps === "denied" || (ps === "default" && quiet)) steps = isIOS ? ["hIosDen"] : standalone ? ["hAndApp", "hAndApp2", "hChrome"] : ["hAndWeb", "hChrome"];
    if (ps === "default" && !quiet) {
      var r = el("button", "pillbtn wide", t("notifAsk")); r.type = "button";
      r.addEventListener("click", function(){
        r.disabled = true; r.textContent = t("notifAsking");
        var t0 = Date.now();
        askPerm(true).then(function(ok){
          // لو رجع من غير ما يسأل (أقل من ثانية ونص) يبقى الموبايل منع رسالة السماح
          if (!ok && Notification.permission === "default" && Date.now() - t0 < 1500) save("permQuiet", Date.now());
          if (ok) { regPeriodic(); toast(t("notifReady")); }
          renderNotif(); renderAlerts();
        });
      });
      box.appendChild(r); return;
    }
    box.appendChild(el("b", null, t(ps === "default" ? "notifQuiet" : "notifWhy")));
    var ol = el("ol"); steps.forEach(function(k){ ol.appendChild(el("li", null, t(k))); }); box.appendChild(ol);
    if (ps === "default" || ps === "denied") {
      var again = el("button", "pillbtn wide", t("notifRetry")); again.type = "button";
      again.addEventListener("click", function(){ save("permQuiet", 0); again.disabled = true; again.textContent = t("notifAsking");
        askPerm(true).then(function(ok){ if (ok) { regPeriodic(); toast(t("notifReady")); } else if (Notification.permission === "default") save("permQuiet", Date.now()); renderNotif(); renderAlerts(); }); });
      box.appendChild(again);
    }
    if (ps === "ios-browser" || (ps === "unsupported" && inApp)) { var ib = el("button", "pillbtn wide", t("instGo")); ib.type = "button"; ib.addEventListener("click", function(){ openSheet(false); doInstall(); }); box.appendChild(ib); }
  }
  function renderNotif(){
    if (!window.MogazAlerts) { $("notifBox").hidden = true; return; }
    if (permState() === "granted") save("permQuiet", 0);
    MogazAlerts.read().then(function(s){
      var on = !!s.cfg.on, ps = permState();
      segPick("notifSeg", "data-n", on ? "on" : "off");
      $("nJobs").checked = s.cfg.jobs !== false; $("nMoves").checked = s.cfg.moves !== false; $("notifOpts").hidden = !on;
      $("notifNote").textContent = !on ? t("notifSub") : ps === "granted" ? t("notifBg") : t("notifInApp");
      if (on) notifHelp(ps); else $("notifHelp").hidden = true;
      $("notifTest").hidden = !(on && ps === "granted");
      // سطر تشخيص صغير: يساعدنا نعرف المشكلة لو الإشعارات مش شغالة
      $("notifDiag").textContent = t("diag") + ": " + ps + " · " + (standalone ? "app" : inApp ? "in-app-browser" : "browser") + " · " + (isIOS ? "iOS" : /Android/i.test(UA) ? "Android" : "desktop") +
        " · sw:" + (navigator.serviceWorker && navigator.serviceWorker.controller ? "on" : "off") + " · ps:" + (("PushManager" in window) ? "y" : "n");
    });
  }
  // التشغيل بيتحفظ على طول. لو الجهاز سامح بالإشعارات بتوصل كإشعار، ولو لأ بتظهر جوه التطبيق مع خطوات السماح.
  qsa("#notifSeg button").forEach(function(b){ b.addEventListener("click", function(){
    if (b.getAttribute("data-n") === "off") { alertsCfg(function(s){ s.cfg.on = false; }).then(renderNotif); return; }
    segPick("notifSeg", "data-n", "on");
    var ask = permState() === "default" ? askPerm(true) : Promise.resolve(permState() === "granted");
    alertsCfg(function(s){
      s.cfg.on = true; var d = state.data || {};
      // نقطة البداية: الموجود دلوقتي ميتبعتش عنه إشعار
      s.st.jobs = ((d.aiJobs && d.aiJobs.items) || []).filter(function(x){ return x.arabic; }).map(function(x){ return x.url; });
      s.st.base = {}; ["usdegp", "gold21"].forEach(function(id){ var v = mk(id); if (v != null) s.st.base[id] = v; });
    }).then(function(){ renderNotif(); track("notif-on", "تشغيل الإشعارات"); return ask; })
      .then(function(ok){ if (ok) regPeriodic(); toast(t(ok ? "notifReady" : "notifReadyInApp")); renderNotif(); renderAlerts(); })
      .catch(function(){ toast(t("alertFail")); renderNotif(); });
  }); });
  $("notifTest").addEventListener("click", function(){
    swReg().then(function(r){ return r.showNotification(t("testTitle"), { body: t("testBody"), icon: "icons/mogaz-192-v3.png", badge: "icons/mogaz-192-v3.png", tag: "test", data: { url: "./" }, dir: lang === "en" ? "ltr" : "rtl", lang: lang }); })
      .then(function(){ toast(t("testSent")); }, function(){ toast(t("testFail"), 4000); });
  });
  // لما يرجع للتطبيق بعد ما يغيّر الإذن من إعدادات الموبايل، نحدّث الحالة
  document.addEventListener("visibilitychange", function(){ if (!document.hidden && !$("sheetWrap").hidden) renderNotif(); });
  ["nJobs", "nMoves"].forEach(function(id){ $(id).addEventListener("change", function(){ var v = $(id).checked; alertsCfg(function(s){ s.cfg[id === "nJobs" ? "jobs" : "moves"] = v; }); }); });

  // ---------- المشاركة كصورة ----------
  var FONT = "'IBM Plex Sans Arabic', system-ui, sans-serif", DISPLAY = "'Reem Kufi', 'IBM Plex Sans Arabic', sans-serif";
  var hasAr = function(s){ return /[؀-ۿ]/.test(s); };
  function wrapLines(x, text, maxW, maxLines){
    var words = String(text).split(/\s+/), lines = [], cur = "";
    words.forEach(function(w){ var tt = cur ? cur + " " + w : w; if (x.measureText(tt).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tt; });
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] += "…"; }
    return lines;
  }
  function rr(x, X, Y, w, h, r){ x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function drawCard(o){
    var W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
    var x = c.getContext("2d"), rtl = lang !== "en", R = W - 80, Lx = 80;
    var fontsReady = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("700 60px 'Reem Kufi'"), document.fonts.load("700 40px 'IBM Plex Sans Arabic'"), document.fonts.load("500 30px 'IBM Plex Sans Arabic'")]).catch(function(){}) : Promise.resolve();
    var logo = new Image(); var logoReady = new Promise(function(res){ logo.onload = res; logo.onerror = res; logo.src = "icons/mogaz-192-v3.png"; });
    return Promise.all([fontsReady, logoReady]).then(function(){
      x.fillStyle = "#F3F1EC"; x.fillRect(0, 0, W, H);
      var g = x.createLinearGradient(0, 0, W, 420); g.addColorStop(0, "#083E41"); g.addColorStop(1, "#0F6B6B"); x.fillStyle = g; x.fillRect(0, 0, W, 430);
      x.fillStyle = "rgba(255,255,255,.06)"; x.beginPath(); x.arc(rtl ? 120 : W - 120, 90, 210, 0, 7); x.fill();
      if (logo.naturalWidth) { x.save(); rr(x, rtl ? Lx : R - 96, 62, 96, 96, 24); x.clip(); x.drawImage(logo, rtl ? Lx : R - 96, 62, 96, 96); x.restore(); }
      x.direction = rtl ? "rtl" : "ltr"; x.textAlign = rtl ? "right" : "left"; var X0 = rtl ? R : Lx;
      x.fillStyle = "#fff"; x.font = "700 66px " + DISPLAY; x.fillText(rtl ? "موجز" : "Mogaz", X0, 135);
      x.font = "500 34px " + FONT; x.fillStyle = "#BFE3DF"; x.fillText(o.kicker, X0, 200);
      x.fillStyle = "#fff"; x.font = "700 " + (o.titleSize || 52) + "px " + FONT;
      var tl = hasAr(o.title); x.direction = tl ? "rtl" : "ltr"; x.textAlign = tl ? "right" : "left";
      wrapLines(x, o.title, W - 160, 2).forEach(function(l, i){ x.fillText(l, tl ? R : Lx, 290 + i * 66); });
      var y = 458, rowH = o.rows.length > 4 ? 118 : 150;
      o.rows.forEach(function(r){
        x.fillStyle = "#fff"; rr(x, Lx, y, W - 160, rowH - 18, 26); x.fill();
        x.direction = rtl ? "rtl" : "ltr"; x.textAlign = rtl ? "right" : "left"; x.fillStyle = "#5F6E75"; x.font = "600 34px " + FONT;
        x.fillText(r[0], rtl ? R - 36 : Lx + 36, y + (rowH - 18) / 2 + 12);
        var val = String(r[1]), va = hasAr(val); x.direction = va ? "rtl" : "ltr"; x.textAlign = rtl ? "left" : "right";
        x.fillStyle = "#14232A"; x.font = "700 " + (val.length > 18 ? 34 : r[2] ? 40 : 46) + "px " + FONT;
        var vx = rtl ? Lx + 36 : R - 36; x.fillText(val, vx, y + (rowH - 18) / 2 + (r[2] ? -6 : 15));
        if (r[2]) { x.font = "600 24px " + FONT; x.fillStyle = r[3] > 0 ? "#0F6B6B" : r[3] < 0 ? "#B4452F" : "#5F6E75"; x.direction = "ltr"; x.fillText(r[2], vx, y + (rowH - 18) / 2 + 36); }
        y += rowH;
      });
      x.direction = rtl ? "rtl" : "ltr"; x.textAlign = rtl ? "right" : "left";
      if (o.note) { x.fillStyle = "#5F6E75"; x.font = "500 28px " + FONT; x.fillText(o.note, X0, y + 30); }
      x.fillStyle = "#0A4F52"; x.fillRect(0, H - 130, W, 130);
      x.fillStyle = "#fff"; x.font = "700 34px " + FONT; x.fillText(o.cta, X0, H - 72);
      x.direction = "ltr"; x.textAlign = rtl ? "left" : "right"; x.font = "500 26px " + FONT; x.fillStyle = "#BFE3DF";
      x.fillText(new Date().toLocaleDateString(LOC(), { day: "numeric", month: "long", year: "numeric" }), rtl ? Lx : R, H - 72);
      x.textAlign = rtl ? "right" : "left"; x.font = "500 26px " + FONT; x.fillText("thiqa-systems.github.io/mogaz", rtl ? R : Lx, H - 30);
      return new Promise(function(res){ c.toBlob(res, "image/png"); });
    });
  }
  var imgState = null;
  function closeImg(){ $("imgWrap").hidden = true; if (imgState && imgState.url) URL.revokeObjectURL(imgState.url); imgState = null; }
  function showImg(blob, text, link, name){
    if (!blob) { toast(t("copyFail")); return; }
    if (imgState && imgState.url) URL.revokeObjectURL(imgState.url);
    imgState = { blob: blob, text: text, link: link, name: name, url: URL.createObjectURL(blob) };
    $("imgPrev").src = imgState.url; $("imgWrap").hidden = false;
  }
  $("imgBg").addEventListener("click", closeImg); $("imgClose").addEventListener("click", closeImg);
  $("imgShare").addEventListener("click", function(){
    if (!imgState) return; var f = null;
    try { f = new File([imgState.blob], imgState.name + ".png", { type: "image/png" }); } catch(e){}
    var msg = imgState.text + "\n" + imgState.link;
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: msg }).then(function(){ track("share-img/" + imgState.name, "مشاركة صورة"); }).catch(function(){});
    else if (navigator.share) navigator.share({ text: msg, url: imgState.link }).catch(function(){});
    else $("imgSave").click();
  });
  $("imgSave").addEventListener("click", function(){
    if (!imgState) return; var a = document.createElement("a"); a.href = imgState.url; a.download = imgState.name + ".png"; document.body.appendChild(a); a.click(); a.remove(); toast(t("shareDone"));
  });
  function rowFor(id, label){
    var m = markets().filter(function(x){ return x.id === id; })[0]; if (!m) return null;
    var c = typeof m.change === "number" ? (m.change > 0 ? "▲ +" : m.change < 0 ? "▼ " : "") + m.change.toFixed(2) + "%" : "";
    return [label, nf(m.value) + " " + mUnit(m), c, m.change || 0];
  }
  function sharePrices(){
    if (!state.data) return; toast(t("shareMaking"));
    var rows = [rowFor("gold21", t("cg21")), rowFor("gold24", t("cg24")), rowFor("goldpound", t("cgp")), rowFor("usdegp", t("cusd")), rowFor("euregp", t("ceur")), rowFor("saregp", t("csar"))].filter(Boolean);
    drawCard({ kicker: t("cardKick"), title: t("cardTitle"), titleSize: 58, rows: rows, note: t("cardEst"), cta: t("cardCta") })
      .then(function(b){ showImg(b, t("cardTitle"), "https://thiqa-systems.github.io/mogaz/?utm_source=share&utm_medium=prices#prices", "mogaz-prices"); });
  }
  function shareJob(x){
    toast(t("shareMaking"));
    var rows = [[t("cCompany"), x.company || "—"]]; if (x.pay) rows.push([t("cPay"), x.pay]); rows.push([t("cWhere"), x.loc || t("cRemote")]);
    drawCard({ kicker: t("cardJob"), title: x.title, titleSize: x.title.length > 50 ? 44 : 52, rows: rows, note: t("cardJobNote"), cta: t("cardJobCta") })
      .then(function(b){ showImg(b, x.title + " – " + (x.company || ""), x.ref && safe(x.url) ? x.url : "https://thiqa-systems.github.io/mogaz/?utm_source=share&utm_medium=job#jobs", "mogaz-job"); });
  }
  $("btnSharePrices").addEventListener("click", sharePrices);


  // ---------- تنبيهاتي: كل التنبيهات المحفوظة في مكان واحد ----------
  function alertsBadge(){
    if (!window.MogazAlerts) return;
    MogazAlerts.read().then(function(s){ var n = 0; Object.keys(s.targets).forEach(function(id){ var x = s.targets[id]; if (x.above != null) n++; if (x.below != null) n++; });
      var b = $("alertsBadge"); b.hidden = !n; b.textContent = nf(n); }).catch(function(){});
  }
  function openAlerts(){ $("alWrap").hidden = false; renderAlerts(); track("my-alerts", "تنبيهاتي"); }
  function closeAlerts(){ $("alWrap").hidden = true; }
  function renderAlerts(){
    if (!window.MogazAlerts || $("alWrap").hidden) return;
    MogazAlerts.read().then(function(s){
      var list = $("alList"), rows = []; list.textContent = "";
      Object.keys(s.targets).forEach(function(id){ var x = s.targets[id]; ["above", "below"].forEach(function(k){ if (x[k] != null) rows.push({ id: id, k: k, v: x[k] }); }); });
      $("alSub").textContent = rows.length ? t("alCount", nf(rows.length)) : "";
      if (!rows.length){
        var e = el("div", "al-empty"); e.innerHTML = icon("bell"); e.appendChild(el("b", null, t("alNone"))); e.appendChild(el("span", null, t("alNoneSub"))); list.appendChild(e);
      }
      rows.forEach(function(r){
        var m = markets().filter(function(x){ return x.id === r.id; })[0];
        var row = el("div", "al-row"); row.tabIndex = 0; row.setAttribute("role", "button");
        var ic = el("span", "al-ic " + (r.k === "above" ? "up" : "dn"), r.k === "above" ? "▲" : "▼"); row.appendChild(ic);
        var tt = el("span", "al-tt"); tt.appendChild(el("b", null, m ? mName(m).replace(EST, "") : r.id));
        var c = el("span", "c", t(r.k) + " "); var bd = el("bdi", null, nf(r.v)); c.appendChild(bd); if (m) c.appendChild(document.createTextNode(" " + mUnit(m))); tt.appendChild(c);
        if (m && isFinite(m.value)){
          var gap = Math.abs(r.v - m.value) / m.value * 100;
          tt.appendChild(el("small", null, t("alNow", nf(m.value)) + " · " + t("alLeft", gap.toFixed(1) + "%")));
          var bar = el("div", "al-bar"), fill = el("i"); fill.style.width = Math.max(4, Math.min(100, 100 - gap * 10)) + "%"; bar.appendChild(fill); tt.appendChild(bar);
        }
        row.appendChild(tt);
        var del = el("button", "al-del", "×"); del.type = "button"; del.setAttribute("aria-label", t("alertDel"));
        del.addEventListener("click", function(e){ e.stopPropagation();
          alertsCfg(function(s2){ var x = s2.targets[r.id]; if (x) { delete x[r.k]; if (x.above == null && x.below == null) delete s2.targets[r.id]; } })
            .then(function(){ toast(t("alDeleted")); renderAlerts(); alertsBadge(); }); });
        row.appendChild(del);
        var open = function(){ closeAlerts(); openPx(r.id); };
        row.addEventListener("click", open); row.addEventListener("keydown", function(e){ if (e.key === "Enter") open(); });
        list.appendChild(row);
      });
      var hb = $("alHits"); hb.textContent = "";
      if (s.hits && s.hits.length){
        hb.appendChild(el("div", "al-h", t("alHits")));
        s.hits.slice(0, 5).forEach(function(h){ var m = markets().filter(function(x){ return x.id === h.id; })[0];
          var r = el("div", "al-hit"); r.appendChild(el("span", null, "✓ " + (m ? mName(m).replace(EST, "") : h.id) + " · " + t(h.k) + " " + nf(h.target)));
          r.appendChild(el("span", null, ago(h.at))); hb.appendChild(r); });
      }
      $("alNotif").textContent = t(!s.cfg.on ? "alNotifOff" : permState() === "granted" ? "alNotifOn" : "alNotifApp");
      $("alAdd").textContent = "＋ " + t("alAdd");
    });
  }
  $("btnAlerts").addEventListener("click", openAlerts);
  $("alBg").addEventListener("click", closeAlerts); $("alClose").addEventListener("click", closeAlerts);
  $("alAdd").addEventListener("click", function(){ closeAlerts(); state.pt = "markets"; go("prices"); toast(t("tapChart"), 3500); });
  $("alNotif").addEventListener("click", function(){ closeAlerts(); openSheet(true); setTimeout(function(){ var n = $("notifBox"); if (n) n.scrollIntoView({ block: "center", behavior: "smooth" }); }, 150); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeAlerts(); });
  alertsBadge();

  function getJSON(f){ return fetch(f + "?t=" + Math.floor(Date.now() / 3600000), { cache: "no-cache" }).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function fetchData(manual){
    var btn = $("btnRefresh"); btn.classList.add("spin");
    return fetch("data.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
      .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(d){ var first = !state.data; state.data = d;
        // في الحاسبات لا نعيد رسم الصفحة أثناء الكتابة، فقط الشريط والوقت
        if (first || manual || ["news", "prices", "jobs", "svc"].indexOf(state.view) >= 0) render(); else { renderTicker(); header(); }
        if (manual) toast(t("refreshed"));
        if (!$("pxWrap").hidden) renderPx();
        runAlerts(d); })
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
