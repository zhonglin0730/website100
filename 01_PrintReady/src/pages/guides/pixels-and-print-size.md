---
layout: ../../layouts/ArticleLayout.astro
title: How big can I print a 2048 pixel image?
description: A worked example of print dimensions and effective PPI, using a synthetic 2048 by 2560 pixel image.
adPlacement: article-end
datePublished: '2026-11-06'
dateModified: '2026-11-10'
---

A 2048 pixel wide image is **6.83 inches (17.34 cm) wide at 300 PPI**. Print it 12 inches wide and the effective resolution becomes **170.67 PPI**. The pixels haven’t changed; their physical size has.

## Start with the pixel count

Pixel dimensions describe how many pixels an image contains. Our checker’s synthetic example is 2048 × 2560 pixels. These are sample dimensions, not an endorsement of any particular printer or product.

The calculation is:

**Print width in inches = pixel width ÷ target PPI.**

Multiply inches by 2.54 to get centimetres. For the same example, keeping the original aspect ratio gives:

| Reference | Print size in inches | Print size in centimetres |
| --- | --- | --- |
| 300 PPI | 6.83 × 8.53 | 17.34 × 21.67 |
| 240 PPI | 8.53 × 10.67 | 21.67 × 27.09 |
| 150 PPI | 13.65 × 17.07 | 34.68 × 43.35 |

Values are rounded to two decimal places. You can reproduce them using **Try an example** in the [print size checker](/tools/print-size/).

## What if I already know the print size?

Reverse the formula: **effective PPI = pixel width ÷ print width in inches**.

For a 2048 pixel wide image at 30 cm, the calculation is 2048 ÷ (30 ÷ 2.54) = **173.40 PPI**. Our checker adjusts the height automatically to avoid stretching the image. This version does not crop an image to a different shape.

## Why doesn’t changing “72 DPI” to “300 DPI” fix the image?

A resolution tag is an instruction about intended print size. Editing that tag without resampling leaves the number of pixels unchanged. It cannot recover missing detail, undo blur or fix compression damage.

PPI describes image pixels per printed inch. DPI can describe a printer’s dots per inch; software sometimes uses the labels interchangeably. This checker reports effective **PPI**, based on actual image dimensions and your chosen width.

## What the numbers cannot tell you

For a saved social or chat copy, inspect the actual file using the [compressed-photo guide](/guides/instagram-whatsapp-screenshot-print-size/). If the lab displays a warning, the [low-resolution warning guide](/guides/low-resolution-warning-photo-print/) explains the next checks.

Pixel density alone cannot guarantee a good print. Original sharpness, compression, colour handling, print process, material and viewing distance all affect the result. A large blurry image can still have a high pixel count.

Treat the reference rows as calculation examples. Check your specific product’s file instructions and use a proof or sample when appropriate. We have not performed physical print tests for this note.

[Check your own image →](/tools/print-size/)
