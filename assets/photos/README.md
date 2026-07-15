# Photo inventory and publication provenance

Inventory date: 2026-07-15

The owner supplied the PNG originals in the Codex session and explicitly
approved the clinic's public Easy listing as an additional source:
<https://easy.co.il/en/page/26527608>. Client-containing marketing photos
P2, P4 and P5 were approved by the owner for this site in `docs/CONTENT.md`.
No Facebook/Instagram embed or hotlinked CDN URL is used.

## CONTENT.md map

| ID  | Local original                                           | Public use                                                                                            |
| --- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| P1  | `natalya-portrait-sofa.png`                              | Home hero, About portrait, every circular FromNatalyaBlock crop                                       |
| P2  | source kept local and gitignored (see safety note below) | Only the irreversible safe crop `consultation-first-visit-safe.webp` is used in the first-visit block |
| P3  | `natalya-product-consultation.png`                       | Shop/category context; stable derivative `/photos/natalya-product-consultation.webp`                  |
| P4  | `natalya-client-consultation-sofa.png`                   | About gallery and personal-attention context                                                          |
| P5  | `ipl-facial-procedure.png`                               | Laser skin-treatment and laser hair-removal service heroes                                            |

Additional owner-supplied session originals:

- `facial-treatment-close.png`
- `laser-hair-removal-procedure.png`
- `natalya-facial-treatment-portrait.png`
- `natalya-facial-treatment-wide.png`

Easy listing downloads:

- `easy-clinic-photo-02.jpg` — duplicate source of P1; retained for provenance, not used in UI.
- `easy-clinic-photo-03.jpg` — duplicate source of P3; retained for provenance, not used in UI.
- `easy-clinic-photo-04.jpg` — unique public clinic/product consultation photo.
- Easy photo 01 duplicates P2 and is intentionally gitignored under the same safety rule as P2.

The public Facebook gallery could not be fetched without login. A direct
owner-provided URL for the red-blazer portrait also returned HTTP 403. No
login or access-control bypass was attempted. The owner-supplied session
files above are therefore the only Facebook-gallery-derived originals in
this commit.

## P2 publication safety deviation

The P2 source contains small before/after thumbnails inside the Fractora
brochure. A public Git commit would itself publish those thumbnails without
granular client consent, so both the owner-supplied P2 source and its Easy
duplicate are exact-path gitignored and must not enter the index. The UI uses
only `/photos/consultation-first-visit-safe.webp`, an irreversible crop of the
right side of the scene that excludes the brochure and all thumbnails. The
full frame may be reconsidered only after consent is documented per client.

## Derivative policy

Pages never reference these raw originals. UI derivatives live in
`apps/web/public/photos/`, are WebP at quality 83 and use one restrained warm
treatment (brightness +1.5%, saturation -8%, red +2%, blue -2%). `next/image`
adds responsive sizing and negotiates AVIF/WebP at delivery time. Focal points
and localized HE/RU alt text are centralized in
`apps/web/src/content/verified-content.ts`.

No before/after case is published in this inventory or in the storefront.
