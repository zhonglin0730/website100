---
layout: ../../layouts/ArticleLayout.astro
title: How large can you print a phone photo?
description: Calculate print sizes from a phone photo's actual dimensions, then account for frame crops, edited copies and export formats.
adPlacement: article-end
datePublished: '2026-11-10'
dateModified: '2026-11-10'
---

A phone photo that is **3024 × 4032 pixels can cover 10.08 × 13.44 inches at 300 PPI** while keeping its full 3∶4 shape. That is a calculation for this example file. Your phone's model name or advertised megapixel count cannot tell you the dimensions of a particular edited photo.

## Find the actual photo dimensions

Open the photo's information panel or file properties and look for pixel width and height. Use the original or the final edited export you intend to print. A screenshot, downloaded preview or shared copy can contain fewer pixels than the original.

For a HEIC file, export a JPEG or PNG using your photo app before opening it in PrintReady. Choose the original or full-size export option and check the exported dimensions.

## Calculate the full-frame size

Divide each pixel edge by the selected PPI. For the example portrait, **width in inches = 3024 ÷ PPI** and **height in inches = 4032 ÷ PPI**.

| Reference PPI | Full image in inches | Full image in centimetres |
| --- | --- | --- |
| 300 | 10.08 × 13.44 | 25.60 × 34.14 |
| 240 | 12.60 × 16.80 | 32.00 × 42.67 |
| 150 | 20.16 × 26.88 | 51.21 × 68.28 |

Centimetres are calculated from the unrounded inch results multiplied by 2.54, then rounded to two decimals. These sizes are pixel-density references. A larger print can expose missed focus, camera movement or heavy compression even when the arithmetic looks promising.

## Allow for the frame crop

The example's 3∶4 shape differs from both a 4 × 6 and an 8 × 10 frame. To fill either frame, some pixels must be removed. Assuming an axis-aligned crop without rotation and keeping as much of the image as possible gives these results.

| Frame in inches | Retained pixels | Effective PPI |
| --- | --- | --- |
| 4 × 6 | 2688 × 4032 | 672 |
| 8 × 10 | 3024 × 3780 | 378 |
| 12 × 16 | 3024 × 4032 | 252 |

For 4 × 6, keep the 4032 pixel height and calculate **4032 × (4 ÷ 6) = 2688 pixels** of width. For 8 × 10, keep the 3024 pixel width and calculate **3024 × (10 ÷ 8) = 3780 pixels** of height. Divide each retained edge by its printed length to check the PPI.

The 8 × 10 crop removes 252 pixels of height, or **252 ÷ 4032 × 100 = 6.25%**. Where you place that crop determines whether a face, horizon or important edge survives. Automatic centring may be unsuitable for the composition.

## Use the final file for the final check

If your copy came from a message or social post, check the [Instagram, WhatsApp and screenshot guide](/guides/instagram-whatsapp-screenshot-print-size/) before relying on the camera's original pixel count.

Crop a copy in your photo editor, export it at full size, and open the export in the [PrintReady print size checker](/tools/print-size/). Enter the intended print width and confirm that the resulting height matches your order. The checker keeps the file's ratio and processes the image locally in your browser.

Use the provider's resolution and file-format instructions to choose a target. For a large or important order, a small test section printed at the final scale can help you judge visible detail. Match any colour or paper choices to the final order as closely as possible.

For other frame shapes, see the [common print-size pixel table](/guides/print-size-pixel-dimensions/). If you are comparing density targets, read [how much PPI to use for a photo](/guides/photo-print-ppi/).
