import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);

test("forms portal lists all reward form links from November through May in order", async () => {
  const [rootHtml, formsHtml] = await Promise.all([
    readFile(new URL("index.html", root), "utf8"),
    readFile(new URL("forms/index.html", root), "utf8"),
  ]);

  for (const html of [rootHtml, formsHtml]) {
    assert.match(html, /<title>\s*بوابة المترجم\s*<\/title>/i);
    assert.doesNotMatch(html, /<title>\s*منصة المترجمين\s*<\/title>/i);

    const formLinks = [...html.matchAll(/https:\/\/forms\.gle\/[A-Za-z0-9]+/g)].map((match) => match[0]);
    assert.equal(new Set(formLinks).size, 11);
    assert.match(html, /href="https:\/\/forms\.gle\/xxfeev73XeoibYeT7"[^>]*>[\s\S]*?<strong>الإحصاء اليومي<\/strong>/);
    assert.doesNotMatch(html, /KjMKRYrpv9DPLbYa6/);

    const months = [...html.matchAll(/<a class="month(?: current)?" href="([^"]+)"[^>]*>[\s\S]*?<span class="month-number">(\d+)<\/span>[\s\S]*?<strong>([^<]+)<\/strong>/g)];
    assert.deepEqual(months.map(match => [match[1], match[2], match[3]]), [
      ["https://forms.gle/W4JHEzvCvx4Mebdg9", "11", "نوفمبر 2026"],
      ["https://forms.gle/XEyD6JskHpdxLpH96", "10", "أكتوبر 2026"],
      ["https://forms.gle/z3UAzcB4yDLC18Mt9", "09", "سبتمبر 2026"],
      ["https://forms.gle/noHPKwv2E1169Zss5", "08", "أغسطس 2026"],
      ["https://forms.gle/ruPHNHU48HSAh5aN6", "07", "يوليو 2026"],
      ["https://forms.gle/W9uajxE18bZv6XCh6", "06", "يونيو 2026"],
      ["https://forms.gle/1kVRUtiZcbbSDaDy9", "05", "مايو 2026"],
    ]);
    assert.match(html, /class="month current" href="https:\/\/forms\.gle\/W4JHEzvCvx4Mebdg9"/);
    assert.equal((html.match(/class="latest"/g) || []).length, 1);

    assert.doesNotMatch(html, /Vpii9nconX4R7Fxe9|تسجيل ورديات|تسجيل الوردية وأيام الراحة/);
    assert.match(html, /href="https:\/\/forms\.gle\/s4TVRmf1566JgHrV7"[^>]*>[\s\S]*?<strong>تسجيل بيانات المترجمين في وكالة الشؤون الدعوية والإرشادية<\/strong>/);
    assert.doesNotMatch(html, /UkavHSdaiA9ffY8o6/);
    assert.match(html, /href="https:\/\/forms\.gle\/sqhKUSsMRxbt5ftn8"[^>]*>[\s\S]*?<strong>تسجيل الملاحظات الإدارية والميدانية<\/strong><span class="hint">لفت نظر · محضر · ملاحظات ميدانية<\/span>/);
  }

  await access(new URL("assets/religious-affairs-logo.jpg", root));
});

test("forms repository contains no management application entry points", async () => {
  for (const path of ["app/page.tsx", "db/portal.ts", "wrangler.jsonc", "management/index.html"]) {
    await assert.rejects(access(new URL(path, root)));
  }
});
