# Third-party data notices

SkyrimFirchik is a fan-made reference project. It is not affiliated with Bethesda Softworks, ZeniMax Media, or the linked reference websites.

## Ingredient dataset

The 91-row base ingredient table in `data/db.json` was adapted from the UESP-derived dataset in [cbednarski/skyrim-alchemy](https://github.com/cbednarski/skyrim-alchemy), file `data/uesp-ingredients-list.txt`. That dataset identifies UESP as its source and is distributed under **Creative Commons Attribution-ShareAlike 2.5 (CC BY-SA 2.5)**.

The ingredient names and effect labels were translated into Russian, and the values were reformatted into the SkyrimFirchik JSON schema. The original English effect labels are retained in `effectsOriginal` where available. This adaptation is intended to comply with the attribution and share-alike requirements of the source license.

License text: https://creativecommons.org/licenses/by-sa/2.5/

## Item identifiers and reference facts

Weapon, armor, spell, shout, artifact, follower and location facts were independently compiled and cross-checked against sources listed in `data/sources.json`, including Gamepur, UESP, Skyrim Commands and ESO-UI Wiki. The project links to those sources for reference; it does not copy their page layouts or images.

The catalog is still being expanded. A source citation is not a claim that every item, item variant, Creation Club record or location in the source has been imported into this project.


## Alchemy inventory icons

The 91 ingredient icon URLs in `data/item-art.json` are matched by item name against the public `zsiciarz/skyrim-alchemy-toolbox` ingredient index. The thumbnail files remain hosted by UESP and are linked remotely; this project does not download or bundle them. The index is used only as a name-to-image reference, not as a grant of image rights. UESP, Bethesda and respective creators retain their rights in game imagery. Each ingredient image links to its UESP entry.

The repository's companion portraits and ingredient fallback glyphs are original SVG drawings created for SkyrimFirchik. They are stylised race/species markers, not canonical screenshots or official character portraits.

## Game content and trademarks

The Elder Scrolls, Skyrim, Anniversary Edition, Bethesda, ZeniMax and related names, marks, characters, in-game text and artwork belong to their respective owners. This project uses names and short factual descriptions for informational indexing. No Bethesda artwork or game assets are bundled with the current static site.

## Form ID caveat

Form IDs with `XX` or `FExxx` prefixes are load-order dependent. They are shown as reference patterns only and are not universal executable IDs. The game console can reveal the local ID for an installed item using `help "Item Name" 0`.

## Original catalog icon artwork

`assets/icons/skyrim.svg` contains original vector glyphs drawn specifically for SkyrimFirchik to distinguish weapon classes, armor slots, ammunition, alchemy and magic schools. These are not extracted Bethesda game textures or redistributed mod assets. They are visual category markers in a restrained Skyrim-inspired inventory style; an icon indicates the item's class or magic school, not a unique 3D render of the exact item.

## Gameplay screenshots and item images

The mapping in `data/item-art.json` currently covers 72 individual items or sets: 10 images from official Bethesda Game Studios news/Creation Club articles and 62 images from public third-party game guides, reference wikis, community posts, and gameplay map/checklist pages. Each card displays the credited source and links directly to the page where the specific item screenshot appears. The image files are loaded remotely at page-view time; they are **not downloaded, rehosted, edited, or committed** to this repository.

Third-party image sources used in the expanded gallery include Gaming Exploits, Gaming Reality, eGames News, Arqade / Stack Exchange, Orcz, Einfo Games, Tom's Hardware Forums, GameSkinny, ESO-UI Wiki, UESP, WeMod Maps, Ranker, rdd.media, GameRiv, High Ground Gaming, SPUF, FandomSpot, Gamer Guides, Steam Community guides, Nerevarine.fr, Scrolls Guided, and additional UESP/Orcz item pages. The article pages identify the pictured artifacts; individual images are associated with the named item headings in those pages. The sources are also listed in `data/sources.json`.

All Skyrim gameplay images, screenshots and related game materials remain the property of Bethesda Softworks / ZeniMax Media and/or the respective screenshot creators and publishers. A public page, an accessible image URL, or an attribution line does **not** create an open licence or grant blanket permission to reproduce the material. The site owner should obtain any permissions required for the site's actual distribution and remove a mapping if a rights holder or image creator requests it. These external image embeds are provided as an attributed reference aid and are not represented as original SkyrimFirchik artwork.

No images are claimed as created by SkyrimFirchik. The original category glyphs in `assets/icons/skyrim.svg` are separately authored project artwork; gameplay screenshots are always identified with a distinct screenshot caption and source link.


## Personal-use statement

SkyrimFirchik is created exclusively for the repository owner's personal use. The project is intended to remain free and non-commercial. Paid access, monetisation, sale of project materials, a paid edition, and commercial licensing are not planned. No separate open licence is granted for third-party reuse or commercial reuse of the repository contents. The public availability of this repository does not transfer ownership or permissions for Bethesda game assets, screenshots, text, or other third-party materials.

The website footer groups links to image sources, Daedric Artifact acquisition/location references, follower recruitment/location references, and general reference material. Each illustrated item also links to its specific image source where available.


## Weapon, armor and follower images

Additional weapon and armor inventory icon URLs are linked to individual UESP file pages (the `SR-icon-weapon-*` and `SR-icon-armor-*` image families). The files remain hosted by UESP and are not copied into this repository. Each card links to the matching UESP file page; when a particular file is absent, the locally drawn category glyph is shown instead.

Individual follower portraits are linked from Bloxodes' [Skyrim followers gallery](https://bloxodes.com/wiki/skyrim/followers) and remain hosted by their publisher. The Golldir record uses an original local SVG fallback because no separate portrait is currently included. A public image URL or source credit is not a licence to download, modify, or redistribute third-party images. Please contact the relevant author or platform for permissions before any republication.


## Pet companion screenshots

Individual pet images are linked from UESP, ActiGamer, Backlog Magazine and Push Square. The eight pet entries use screenshots, creature images or Creation Club imagery matching the named pet. They remain hosted by those publishers; no image files are copied into the repository. Source links are displayed on the corresponding cards.


## Updated equipment image references

The equipment catalog now links to individually matched WebP renders in the [ESO-UI Skyrim Wiki](https://wiki.eso-ui.com/index.php/Category:Skyrim), as well as existing UESP image references and attributed gameplay screenshots. Some enchanted or leveled variants share the same base model and are identified as such. All imagery stays on the respective source hosts. No third-party game assets are downloaded, re-encoded, or distributed in the build. The audit workflow requests image headers/signatures without saving image files, and does not automatically replace or remove a source based on a temporary failure.
