# Third-party data notices

SkyrimFirchik is a fan-made reference project. It is not affiliated with Bethesda Softworks, ZeniMax Media, or the linked reference websites.

## Ingredient dataset

The 91-row base ingredient table in `data/db.json` was adapted from the UESP-derived dataset in [cbednarski/skyrim-alchemy](https://github.com/cbednarski/skyrim-alchemy), file `data/uesp-ingredients-list.txt`. That dataset identifies UESP as its source and is distributed under **Creative Commons Attribution-ShareAlike 2.5 (CC BY-SA 2.5)**.

The ingredient names and effect labels were translated into Russian, and the values were reformatted into the SkyrimFirchik JSON schema. The original English effect labels are retained in `effectsOriginal` where available. This adaptation is intended to comply with the attribution and share-alike requirements of the source license.

License text: https://creativecommons.org/licenses/by-sa/2.5/

## Item identifiers and reference facts

Weapon, armor, spell, shout, artifact, follower and location facts were independently compiled and cross-checked against sources listed in `data/sources.json`, including Gamepur, UESP, Skyrim Commands and ESO-UI Wiki. The project links to those sources for reference; it does not copy their page layouts or images.

The catalog is still being expanded. A source citation is not a claim that every item, item variant, Creation Club record or location in the source has been imported into this project.

## Game content and trademarks

The Elder Scrolls, Skyrim, Anniversary Edition, Bethesda, ZeniMax and related names, marks, characters, in-game text and artwork belong to their respective owners. This project uses names and short factual descriptions for informational indexing. No Bethesda artwork or game assets are bundled with the current static site.

## Form ID caveat

Form IDs with `XX` or `FExxx` prefixes are load-order dependent. They are shown as reference patterns only and are not universal executable IDs. The game console can reveal the local ID for an installed item using `help "Item Name" 0`.

## Original catalog icon artwork

`assets/icons/skyrim.svg` contains original vector glyphs drawn specifically for SkyrimFirchik to distinguish weapon classes, armor slots, ammunition, alchemy and magic schools. These are not extracted Bethesda game textures or redistributed mod assets. They are visual category markers in a restrained Skyrim-inspired inventory style; an icon indicates the item's class or magic school, not a unique 3D render of the exact item.

## Bethesda gameplay screenshots

The item cards currently reference 10 item- or set-specific gameplay screenshots published in official Bethesda Game Studios news articles. The mapping is maintained in `data/item-art.json`. Images are loaded remotely from Bethesda's Contentful/Cloudinary image hosts at page-view time; screenshot files are **not downloaded, rehosted, edited, or committed** to this repository. Every displayed image has a visible credit and a link to its original Bethesda article.

The screenshots and all Skyrim game imagery remain the property of Bethesda Softworks / ZeniMax Media and their respective rights holders. Linking to a public article or crediting the source does **not** create an open licence or grant a blanket right to reproduce the material. Bethesda's [Community Standards](https://bethesda.net/en-US/news/bethesda-softworks-community-standards) ask creators to credit fan content and not claim another person's work as their own; the [Terms of Service](https://bethesda.net/data/tos/en.html) separately set limits on copying content from ZeniMax services. These references are not a substitute for formal permission where it is required. The site owner should obtain any permissions needed for the site's actual distribution and remove a mapping if the relevant rights holder requests it.

No screenshots from Fandom, Nexus Mods, Push Square, or other third-party image galleries are included in this batch.
