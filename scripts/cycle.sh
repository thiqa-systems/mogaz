#!/usr/bin/env bash
# دورة تحديث واحدة. الحلقة في update.yml بتشغّل النسخة الأحدث من الملف ده كل دورة،
# فأي تعديل هنا بيتطبّق من الدورة اللي بعدها من غير ما نعيد تشغيل الـ workflow.
set -u
if node scripts/update.mjs; then
  git add data.json history.json sitemap.xml gold dollar ai-jobs 2>/dev/null
  if ! git diff --cached --quiet; then
    git commit -q -m "تحديث الأخبار"
    git push -q origin HEAD:main || echo "push failed; will retry next cycle"
  fi
else
  echo "update failed; will retry next cycle"
fi
