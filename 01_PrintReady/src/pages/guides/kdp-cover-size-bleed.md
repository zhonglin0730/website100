---
layout: ../../layouts/ArticleLayout.astro
title: KDP cover size, spine width and bleed
description: Work out a paperback cover from trim size and page count, understand bleed and spine text limits, and find the official template for hardcover.
datePublished: '2026-11-11'
dateModified: '2026-12-12'
---

Use the SVG planning layer in our calculator to lay out the front, back, spine and bleed for left-to-right paperbacks. Hide this guide before exporting the final cover. It omits barcode and safety areas, so confirm those with the official template.

A paperback cover file includes the back, spine and front, with bleed around the outside. Use the final page count and paper choice in the [KDP spine width and cover size calculator](/tools/kdp-spine-calculator/), then compare with KDP’s official template before uploading.

## Start with trim size and bleed

Trim size is one closed page’s width and height. A 6 × 9 in paperback has a 6 in wide front and back. Add 0.125 in (3.2 mm) bleed at the top, bottom and outside edges.

**Cover width = 0.125 + back width + spine width + front width + 0.125.**

**Cover height = 0.125 + trim height + 0.125.**

Multiply pages by the paper’s spine factor. Black & white on white uses 0.002252 in per page, cream uses 0.0025, premium color uses 0.002347, and standard color uses 0.002252. These formulas and factors come from [Create a Paperback Cover](https://kdp.amazon.com/en_US/help/topic/G201953020).

## A 6 × 9 in, 200-page example

For black & white on white paper, the spine is 200 × 0.002252 = **0.4504 in**. Full cover width is 0.125 + 6 + 0.4504 + 6 + 0.125 = **12.7004 in**. Height is 9 + 0.25 = **9.25 in**.

At 300 DPI, round each full-cover dimension up to a whole pixel. This gives **3811 × 2775 px**. The front trim area is 6 × 9 = **54 in²**, before bleed.

A second example, 5 × 8 in with 300 pages on cream paper, has a **0.75 in** spine. Its full width is 0.125 + 5 + 0.75 + 5 + 0.125 = **11 in**, giving an **11 × 8.25 in** full cover, or **3300 × 2475 px**.

The calculator displays inches to 3 decimal places and millimetres to 2, using inches × 25.4. It keeps unrounded values for the pixel calculation. KDP requires cover images at a minimum of 300 DPI. [Create a Paperback Cover](https://kdp.amazon.com/en_US/help/topic/G201953020)

## Check pages before adding spine text

KDP’s paperback guide uses both “at least 79” and “more than 79” for spine text. At exactly **79 pages**, verify the official template before placing text. Cover Creator requires **80**. Leave 0.0625 in (1.6 mm) between spine text and each spine edge. Check the official template to see whether the text fits. [Create a Paperback Cover](https://kdp.amazon.com/en_US/help/topic/G201953020)

KDP’s Print Options table lists paperback page ranges for 5 × 8 in and selected international trims. Most listed trims allow 24–828 pages for white paper or premium color, 24–776 for cream, and 72–600 for standard color. At 8.27 × 10.12 in and 8.27 × 11.69 in, white/premium allows 24–780 pages and cream allows 24–730. Standard color allows 72–600 pages at 8.27 × 10.12 in and is unavailable at 8.27 × 11.69 in. [Print Options](https://kdp.amazon.com/en_US/help/topic/G201834180)

6 × 9 in is KDP’s default paperback trim. The current table omits its page range and those of several other presets and custom trims. For any unlisted trim, the calculator shows the general range based on the 5 × 8 in limits and a note to confirm in KDP. Custom paperback widths must be 4–8.5 in and heights 6–11.69 in. Confirm the exact trim and marketplace before preparing the final cover. [Print Options](https://kdp.amazon.com/en_US/help/topic/G201834180)

## Use the official template for hardcover

Print Options lists 75–550 pages in five hardcover trim sizes, with black & white or premium color interiors. The official calculator starts at 76. Verify a 75-page manuscript directly with KDP. [Print Options](https://kdp.amazon.com/en_US/help/topic/G201834180)

KDP does not publish the hardcover spine formula — use KDP's official cover calculator. The hardcover help lists a 0.51 in (15 mm) wrap, a 0.635 in (16 mm) text/image inset and a 0.4 in (10 mm) spine hinge. These are the published inch/mm pairs. [Create a Hardcover Cover](https://kdp.amazon.com/en_US/help/topic/GDTKFJPNQCBTMRV6)

PrintReady is independent and is not affiliated with Amazon. Generate the final template using your book’s actual settings and compare it with your finished cover before upload. [KDP’s official cover calculator and template generator](https://kdp.amazon.com/cover-calculator)

Official help pages checked November 11, 2026. Groundwood paper is unsupported because the cover help page provides no spine factor.

[Calculate your cover size →](/tools/kdp-spine-calculator/)
