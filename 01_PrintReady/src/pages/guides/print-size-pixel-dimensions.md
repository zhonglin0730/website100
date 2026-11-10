---
layout: ../../layouts/ArticleLayout.astro
title: What pixel dimensions do common print sizes need?
description: Look up pixel dimensions for 4 × 6 through 16 × 20 inch prints at 240 and 300 PPI, with crop and border calculations.
adPlacement: article-end
datePublished: '2026-11-10'
dateModified: '2026-11-10'
---

For an **8 × 10 inch image at 300 PPI, use 2400 × 3000 pixels**. For a 4 × 6, use 1200 × 1800 pixels. Both edges matter, and a different aspect ratio requires a crop or unused space on the paper.

## A lookup table for the image area

Each cell is calculated using **pixels = inches × PPI** on both edges. Dimensions below put the shorter edge first. Swap them for landscape orientation. These are exact integer products, with no resampling, border or bleed included.

| Print size in inches | Pixels at 240 PPI | Pixels at 300 PPI |
| --- | --- | --- |
| 4 × 6 | 960 × 1440 | 1200 × 1800 |
| 5 × 7 | 1200 × 1680 | 1500 × 2100 |
| 8 × 10 | 1920 × 2400 | 2400 × 3000 |
| 8.5 × 11 | 2040 × 2640 | 2550 × 3300 |
| 11 × 14 | 2640 × 3360 | 3300 × 4200 |
| 12 × 18 | 2880 × 4320 | 3600 × 5400 |
| 16 × 20 | 3840 × 4800 | 4800 × 6000 |

For example, 11 × 300 = 3300 and 14 × 300 = 4200, so an 11 × 14 inch image needs 3300 × 4200 pixels at that reference. For a size specified in centimetres, use **pixels = centimetres ÷ 2.54 × PPI**, rounding each result up to a whole pixel.

## Check shape before counting pixels

A 4 × 6 print has a 2∶3 aspect ratio. An 8 × 10 has a 4∶5 ratio. Scaling alone cannot fill both shapes with the same complete image.

Take a 3000 × 4500 pixel portrait. It fits 4 × 6 at 750 PPI. To fill 8 × 10 without stretching, retain the full 3000 pixel width and crop the height to **3000 × (10 ÷ 8) = 3750 pixels**. That removes 750 pixels of height in total. The resulting 3000 × 3750 crop gives 375 PPI at 8 × 10.

If you keep the whole photo on 8 × 10 paper instead, fitting its height to 10 inches gives an image width of **10 × (3000 ÷ 4500) = 6.67 inches**, rounded to two decimals. The remaining paper can form side borders. Ask the lab which fit option its order screen uses.

## Account for borders and bleed separately

Paper size and image size can differ. A half-inch border on every side of an 8 × 10 sheet leaves a **7 × 9 inch image area**. At 300 PPI that area needs **2100 × 2700 pixels**. If you supply a full-page file containing the border, the full 8 × 10 canvas is still 2400 × 3000 pixels at 300 PPI.

For edge-to-edge products, use the provider's bleed template and safe area instructions. The table covers the stated image dimensions only, so add any required bleed before calculating the final canvas.

## Check your exported crop

For a calculation with both print edges, use the [numeric cover-crop checker](/guides/low-resolution-warning-photo-print/#resolution-checker). Its planning bands are separate from the [published retail lab minimums](/guides/walgreens-cvs-costco-print-resolution/).

Crop a copy to the chosen ratio, export it, and open that file in the [print size checker](/tools/print-size/). Enter the intended width in the same orientation as the file and confirm the calculated height. The checker preserves the image's existing ratio, so it cannot preview a new frame crop for you.

If you are still choosing a resolution reference, read [how much PPI a photo needs](/guides/photo-print-ppi/) before treating a table entry as a quality target.
