---
layout: ../../layouts/ArticleLayout.astro
title: Why a 4 × 6 print cuts off the edges of a phone photo
description: Compare a 4 × 6, 5 × 7 and 8 × 10 print from one phone image. See how much gets cropped, where to put white borders and how to protect faces.
adPlacement: article-end
datePublished: '2026-12-12'
dateModified: '2026-12-12'
---

Picture a group of friends across a beach. The people at either end just fit. You select a 4 × 6 print and both shoulders still fit, but now the top of someone's head is missing. What changed?

A landscape phone image might be **4 units wide for every 3 high**. A landscape 6 × 4 print is wider in proportion. To reach both sides of the paper without stretching faces, the photo has to extend above and below it.

## One photo, three frames

Take a 4032 × 3024 pixel original. These calculations use landscape paper, no extra zoom and a centered crop. Whole retained pixels are rounded down. An odd pixel goes on one side.

| Paper, inches | Pixels kept | Edges lost |
| --- | --- | --- |
| 6 × 4 | 4032 × 2688 | 168 px top and bottom |
| 7 × 5 | 4032 × 2880 | 72 px top and bottom |
| 10 × 8 | 3780 × 3024 | 126 px left and right |

For the 6 × 4, the kept height is 4032 × 4 ÷ 6 = **2688 pixels**. That removes 336 of the original 3024 rows, or **11.1%**. You could shift the crop to the very top and lose all 336 rows at the bottom instead.

Choose the 7 × 5 if the people near the edges have room above their heads but none at their sides. The 10 × 8 would save the sky, yet clip the people on the left and right. A larger sheet can change **which** edges you lose.

## Keep everyone in the picture

With **Fit with borders**, the same photo fits in a 5⅓ × 4 inch area on 6 × 4 paper. The remaining ⅔ inch becomes a white strip about ⅓ inch wide at each side. The image area prints at 756 PPI. Filling that sheet instead gives 672 PPI. Both are plentiful for detail, but only one keeps all four edges.

1. [Open the print checker](/tools/print-size/) and select the original photo. The frame presets follow the photo orientation.
2. Choose **Frame size**. Compare the rows under **Compare common frames**. Select a size to see the shaded edges.
3. Move the crop slider toward the part you want to keep, or select **Fit with borders**. Use the swap button if your frame hangs the other way.
4. Save a JPEG copy. Open it at the lab, select the same paper size and inspect the final preview for extra zoom or trim. A frame lip or mat can hide more than the visible paper crop.

The tool estimates geometry. It cannot see your lab's finishing allowance. If anything important is close to an edge, leave extra space and check an inexpensive proof first.

[Try the example artwork](/tools/print-size/#example) or [check a low-resolution warning](/guides/low-resolution-warning-photo-print/).
