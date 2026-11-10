---
layout: ../../layouts/ArticleLayout.astro
title: How much PPI do you need to print a photo?
description: Compare 150, 240 and 300 PPI for a photo print, calculate the pixels each needs, and decide what to check before ordering.
adPlacement: article-end
datePublished: '2026-11-10'
dateModified: '2026-11-10'
---

If your print provider asks for 300 PPI, supply enough pixels for **300 pixels per inch at the final printed size**. When there is no stated requirement, compare 300, 240 and 150 PPI as planning references, then judge the intended print and viewing distance. Inspect your particular photo's sharpness at the intended print scale as well.

## Turn a resolution request into a pixel budget

For each edge, calculate **required pixels = print length in inches × target PPI**. Round up if the calculation gives a fraction of a pixel. Convert centimetres to inches by dividing by 2.54 first.

For an 8 × 10 inch image area, the calculation produces the following pixel budgets.

| Target PPI | Required pixels | Pixel count |
| --- | --- | --- |
| 150 | 1200 × 1500 | 1.80 MP |
| 240 | 1920 × 2400 | 4.608 MP |
| 300 | 2400 × 3000 | 7.20 MP |

For example, 8 × 240 = 1920 and 10 × 240 = 2400. Multiplying the two edges gives 4,608,000 pixels. MP here means one million pixels. The jump from 150 to 300 PPI doubles both edges and therefore quadruples the pixel count.

## Choose a reference for the actual job

Begin with the lab or product instructions. A required file size, template, bleed allowance or minimum resolution takes precedence over a generic reference. Ask whether its dimensions describe the visible image area or a larger file including bleed.

For a photo held close, compare the file against 300 PPI first. If it falls short, calculate 240 PPI to understand the size trade-off. For a larger print viewed from farther away, 150 PPI can be another useful comparison. Subject detail, focus, paper and printing process affect the result at each density.

A 2400 × 3000 file placed at 8 × 10 inches has 300 PPI on both edges. At 16 × 20 inches, the same file has 150 PPI. Before ordering the larger version, inspect the image for blur and compression, and consider a proof at the intended scale.

## What if the order form asks for DPI?

Some order forms use “DPI” when asking for image resolution. Clarify whether they mean pixels per printed inch or the printer's physical dot setting. A printer setting such as 1200 DPI does not by itself require a 1200 PPI photo file.

Use the actual exported pixel dimensions in the [PrintReady print size checker](/tools/print-size/). Enter your intended width to see effective PPI and compare the tool's reference sizes. If you need a different aspect ratio, crop in an image editor first and check that exported file.

## Check the version you will send

If an order editor flags your file, use the [low-resolution warning guide and crop-aware checker](/guides/low-resolution-warning-photo-print/). The [retail lab comparison](/guides/walgreens-cvs-costco-print-resolution/) separates published minimums from quality recommendations.

An original photo and a messaging-app copy may have different dimensions. Check the final copy after any crop, edit or export. Increasing its pixel count by resampling can satisfy a file-dimension rule without restoring detail that the camera never captured.

For a quick lookup of standard frame sizes, use the [print-size pixel table](/guides/print-size-pixel-dimensions/). For a first calculation with a single image, the [existing worked example](/guides/pixels-and-print-size/) shows the arithmetic step by step.
