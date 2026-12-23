---
name: rtl-layout-review
description: Review a web app for right-to-left layout and mixed Arabic, Hebrew and Latin text. Use before shipping a translated form, dashboard or checkout.
license: MIT
---

# Right-to-left release review

Pick a high-value path from entry to confirmation. Record the tested build, browser, viewport, locale and expected reading direction. Use synthetic data. Work in a preview or test fixture and keep the current language preference intact.

1. Capture the same state at 360 and 1280 CSS pixels with English and Arabic, then Hebrew if supported. Set language and direction separately at the document root. A translated string by itself does not test layout direction.
2. Compare the visual start edge, padding, breadcrumb order, popover alignment, table headings and focus indicators. Trace each mismatch to the component and declaration. Prefer logical properties such as margin-inline-start where the spacing follows reading direction. Keep physical coordinates for a map.
3. Walk the form with Tab, Shift+Tab and arrow keys. Check the accessible name and error association. Flag layouts that reverse the DOM and then reverse it a second time in CSS. Preserve the intended reading sequence at 200% zoom.
4. Try this mixed-text fixture in a label, toast and copied receipt. Check punctuation, selection and clipboard contents.

```html
<p lang="ar" dir="rtl">رقم الطلب <bdi dir="ltr">INV-2048/A</bdi> (مؤكد)</p>
```

For user-entered names with unknown direction, test bdi or dir="auto". Verify that an identifier is still exactly INV-2048/A after copy and paste. Mirror directional navigation arrows where appropriate. Keep logos and text inside images intact.

Return one row per finding with the locale, component, viewport, reproduction, observed result, expected result and smallest fix. Attach a regression assertion for each blocker. If screenshots or assistive technology were unavailable, identify those checks as pending. Never claim translation quality from a layout test.
