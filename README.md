# arabic-rtl

A Claude Code mod that shows Claude's Arabic replies right-to-left, with the English words inside them kept in the right place.

[العربية](#بالعربي)

## What it does

Mixed Arabic and English text often comes out scrambled: a line such as `**Sentry:** كل خطأ لازم يوصل` starts with an English word, so the app lays the whole line out left-to-right and the word order breaks.

The mod fixes the layout, not the text:

- **Paragraphs and list items** that are mostly Arabic read right-to-left, wrap from the right, and keep English names, commands and file names in place.
- **Tables** that are mostly Arabic put their first column on the right.
- **Code blocks** stay left-to-right.
- **English paragraphs** are left as they are.

Bold, inline code, links and tables are still drawn by Claude's own renderer. The mod only adds an invisible right-to-left mark (U+200F) at the start of each mostly-Arabic line, so the stored reply never changes, and turning the mod off brings the old view back.

## Install

In Claude Code:

```
/plugin marketplace add abdulselam-muhammed/arabic-rtl
/plugin install arabic-rtl@arabic-rtl
```

Then start a new conversation. There is nothing to configure.

To turn it off, open `/plugin`, pick `arabic-rtl`, and choose Disable or Uninstall.

## Where it works

| Surface | Status |
|---|---|
| Claude desktop app (Code tab) | Tested |
| VS Code extension | Tested |
| Terminal (CLI) | Not touched: the terminal orders Arabic by itself |
| Mobile | Not tested |

The mod uses the Claude Code mods API, so it needs a recent Claude Code release; it was tested on 2.1.330 and later.

## Limits

- A line counts as Arabic when it has at least as many Arabic letters as Latin ones.
- Only Claude's replies change. Your own messages are left alone.

## How it works

`plugins/arabic-rtl/hooks/register.tsx` hooks `ui.render` for `AssistantMessage`, rewrites the markdown it is about to draw, and hands it back to the app's renderer. On VS Code, which does not turn a table right-to-left by itself, it also reverses the order of the columns in Arabic tables.

## License

MIT

---

## بالعربي

mod لـ Claude Code بيخلّي ردود Claude العربية تنعرض من اليمين لليسار، والكلمات الإنجليزية جوّاها بتضل بمطرحها الصح.

**المشكلة:** لما السطر يبلّش بكلمة إنجليزية، متل `**Sentry:** كل خطأ لازم يوصل`، التطبيق بيعرضو كأنو نص إنجليزي، فبيتلخبط ترتيب الكلام.

**شو بيعمل الـ mod:**
- الفقرات والقوايم يلي أغلبها عربي بتنعرض من اليمين، والأسطر الجديدة بتبلّش من اليمين.
- الجداول العربية بيصير أول عامود فيها على اليمين.
- الكود بيضل من الشمال لليمين.
- الـ bold والـ `code` والروابط والجداول بيضلّوا شغالين.

الـ mod ما بيغيّر نص الرد. بس بيحط علامة اتجاه ما بتنشاف (U+200F) بأول كل سطر عربي. يعني لما توقّفو بيرجع العرض متل ما كان.

**التثبيت:** اكتب بـ Claude Code:

```
/plugin marketplace add abdulselam-muhammed/arabic-rtl
/plugin install arabic-rtl@arabic-rtl
```

وبعدها افتح محادثة جديدة. ما في أي إعدادات.

**الإيقاف:** افتح `/plugin`، اختار `arabic-rtl`، واضغط Disable أو Uninstall.

**وين بيشتغل:** جرّبناه على تطبيق Claude desktop وعلى VS Code. الـ terminal ما بيلمسو، لأنو بيرتّب العربي لحالو.
