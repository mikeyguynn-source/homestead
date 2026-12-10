# Life HQ — Homestead Prototype

Open `index.html` in a desktop browser with WebGL and internet access. The app uses the existing Three.js CDN and needs no build step. Select **Homestead** to play.

## Original book chapters

Chapter reading now opens the complete original pages from the supplied books, including their illustrations. The short generated summaries remain optional review material. New unlocks require marking every original chapter page read and passing the three existing knowledge checks. Scroll to the bottom of each new page before marking it read; progress and the current page resume after reopening. Fit-width, 150% and 200% zoom are available and the zoom setting persists.

All 53 chapter modules have audited full-chapter ranges: 140 pages from Earthship I, 242 from Earthship II, 254 from Backyard and its aquaponics supplement, 179 from Survival, and 53 from FM 31-50. The military edition's 11 change-sheet pages are also available as optional references. This is 868 chapter pages plus 11 change sheets. Volume I Finishes is correctly located at PDF pages 179-192. PDF page numbers may differ from printed folios.

The published app serves original page images under source-library/books/ and the five complete supplied PDFs under source-library/pdfs/. Open complete PDF provides the full book for reference, search or printing. Source library also lists chapter quick links. The sources retain their original authors, illustrations and notices; the app does not label these works public-domain or rewrite their historical recommendations as current approval.

Existing saved lessons and builds remain unlocked. On first opening this version, previously learned lessons are recorded as prior progress. New summary review alone cannot unlock construction. Backups retain reading acknowledgments and quiz progress. The reader records the user's confirmations, not evidence that comprehension has been measured.

For offline device copies, Source library can import a generated per-book ZIP pack into IndexedDB. Packs contain original WebP page images and edition metadata, not executable code. They are optional when the hosted pages are reachable. Importing another edition, damaged data or an incomplete pack is rejected before replacing stored content. Game backups do not contain the book blobs; another browser/device needs online access or its own pack import. Removing an imported copy keeps reading progress. Offline pack archives are distributed separately rather than duplicated in this repository.

The source books are Michael Reynolds' Earthship Volume 1 and Volume 2; Ron and Johanna Melchiore's The Self-Sufficient Backyard and included aquaponics supplement; and the supplied U.S. Army FM 21-76 and FM 31-50 editions. Full originals are reference material. The game's assembly, utility and defense rules remain simplified and separate from the original texts.

The earlier walkthrough video's short reading pauses and the guide's approximately 69-minute summary-text estimate describe the earlier summary reader. They are not an estimate for studying all 868 original chapter pages.

## Earthship Volume I: build your first dwelling

Open **Chapter journal** in Homestead. Start with **Design → Read chapter**, read and mark all original pages, pass the three knowledge checks, then select **Place blueprint**. Use **Visit site** to reach the western construction yard. Stand outside the intended footprint, move the mouse over the yard, press **R** to rotate, and click a valid preview. **Escape** cancels placement without spending anything.

Walk near an outlined component and **hold E or hold the left mouse button** to assemble it. A short hold, canceled click, missing resources, blocked location, or distant player never spends materials. Each completed component becomes solid and saves immediately. Once a chapter's assembly is complete, return to the journal and **Inspect assembly** to commission it and reveal the next project.

The seven selected chapters provide 21 original reading sections and 55 visible components:

| Chapter | Construction project |
| --- | --- |
| 3. Design | Snapped footprint and four layout stakes |
| 5. Materials | Workbench supports, top, and sorted material rack |
| 4. Structure | Prepared base sections and front structural supports |
| 6. The U Module | Four successive tire-wall courses, beams, and roof sections |
| 7. The Greenhouse | Frames, glazing, and greenhouse roof |
| 8. Assimilation of Modules and Details | Connecting corridor, threshold, hinged entrance door, and junction trim |
| 9. Finishes | Prepared wall surfaces, floor, and greenhouse planting bed |

Materials preparation precedes structural work in this game's dependency sequence. Upper courses require the lower course; beams and roofs require completed walls. The first project is one fixed-size, rotatable room with a greenhouse corridor. Volume II extends this dwelling with working systems and a separate vaulted pavilion; free-form additional-room expansions remain future work.

Tasks and habits still earn the original tires and earth. In **Supplies / Material yard**, exchange earth for timber, glazing, hardware, and finish mix. Costs are explicit game units, not a real bill of materials. The source is the user's supplied *Earthship Volume 1: How to Build Your Own* by Michael Reynolds, chapters 3–9; the reader identifies the chapter. The reader opens the complete original chapter pages and provides optional summaries for review. Previously completed lessons retain their unlocks; new lessons require the original-page reading acknowledgments and knowledge checks.

The new construction state lives under `earthshipV1` within `lifehq.v1`; existing tasks, habits, rewards, original structures, guides, and tools retain their fields. Exports include the staged project. Importing a backup without `earthshipV1` starts the new project empty and removes its old meshes/collision. If saving a construction action fails, the material expenditure and new component are rolled back. Saves remain browser-local, so keep using the same file/origin or export a backup before moving.

This takes inspiration from the resource/unlock and visible assembly loop of *Medieval Dynasty*; it is original Three.js gameplay, not that game's code, assets, or a complete reproduction. Collision is approximate and the construction sequence is an educational abstraction, not an engineered building specification. The completed door works from inside and outside, and the camera responds to solid walls and roofs.

## Browser regression checks

With Node.js installed, run `npm install`, `npx playwright install chromium`, then `npm test`. Optionally set `LIFEHQ_TEST_BROWSER` to an installed Chrome/Chromium executable. `LIFEHQ_PLAYWRIGHT` and `LIFEHQ_THREE_FILE` can point to already-installed test dependencies. No dependencies are needed to play the game. The sixth suite, tests/sources.cjs, checks original-page reading, online/missing-book behavior, offline pack imports, page and quiz gates, persistence, failed saves and prior-save compatibility. Existing gameplay suites use a completed-source-reading fixture so their construction and production checks remain focused.

The six suites use isolated browser contexts and cover the 193-component curriculum plus the six-mission defense campaign. The original Volume I suite checks its 55-component progression, lesson gates and resumed reading, placement bounds, distance and material checks, repeated actions, real E/mouse holds and cancellation, rotated sites, entrance collision/interior access, failed-storage rollback, reload persistence, and old-backup import. Screenshots are written to ignored `.test-output/`.

## Earthship Volume II: systems and components

Select **Chapter journal → Volume II** to access all twelve selected chapters. They add 36 reading sections, 36 knowledge checks and 36 staged construction components, for a combined 19 chapters and 91 components across both volumes. Every project has three assembly stages and a commissioning inspection. You can read ahead, but construction and operation require the listed prerequisites. **Visit project** takes you to a clear spot near the next component.

| Chapter | Three-stage project | Result after commissioning |
| --- | --- | --- |
| 1. Solar Electric Systems | Mount, array, battery/control equipment | Daylight generation and finite electrical storage |
| 2. Domestic Water Systems | Base, cistern, pump/filter equipment | Rain collection, finite fresh-water storage, optional paid delivery |
| 3. Waste Water Systems | Containment, planted bed, return equipment | Separate nonpotable irrigation storage; abstract recovery of 60% of actual household use |
| 4. Hot Water Systems | Mount, collector/heater, insulated storage | Transfers fresh water into finite hot-water storage using sun or stored electricity |
| 5. Lighting Systems | Conduit, light fixture, switch | Toggleable interior light that consumes stored power |
| 6. Adobe Fireplaces | Hearth, enclosure, flue | Fuel-controlled heating and visible flame |
| 7. Stairways | Lower, middle and upper flights/landing | Walkable exterior stairs to the roof |
| 8. Gravity Skylights | Curb/opening, glazing, hardware | Roof opening with an operable cover; ventilation affects indoor temperature |
| 9. Doors and Cabinets | Carcass, shelves, fronts | Interior cabinetry and an optional furnished table |
| 10. Bathtubs, Showers and Vanities | Waterproof base, fixture, plumbing/vanity | Bathroom use draws 2 fresh and 2 hot-water units, with separate reuse recovery if treatment is commissioned |
| 11. Can Domes and Vaults | Floor, supports, curved enclosure | An accessible vaulted pavilion |
| 12. Landscaping | Drainage, berm, planting | Improved rain capture and an optional planting-care boost |

Volume II requires the commissioned Volume I dwelling. Lighting requires solar; hot water and wastewater require domestic water; the bathroom requires water, treatment and hot water. The journal shows each dependency. The reader presents complete original chapters from the supplied *Earthship Volume 2: Systems and Components* by Michael Reynolds, with chapter titles and PDF page ranges; summaries remain optional review material. Historical product, wiring, sanitation and structural details are not treated as current approved construction specifications.

### Operating the completed systems

Open **Systems** in Homestead. The dashboard updates while this tab is open; reading and chapter overviews pause the new utility simulation. Systems also run on the Farm management and Practice boards. It tracks fresh water (60 units), nonpotable reuse water (30), energy (50), hot water (20), crop growth, indoor temperature and comfort. There is no offline production and the other app tabs pause this simulation.

Solar generation depends on the existing day/night cycle. Lights, pumping and electric backup water heating draw energy. Rain fills the commissioned cistern; landscaping increases its collection rate. During a dry period, **Deliver 10 water** costs 1 earth and requires ten free storage units. Hot-water production transfers water from the fresh tank, so it does not create extra water. Bathroom discharge and actual household use feed the separate reuse tank; reclaimed water never enters fresh or hot-water storage. Greenhouse plants draw irrigation water first, then fresh water, and need energy plus daylight or powered lighting. A full crop yields 5 food when harvested. Water-treatment safety and biological crop dynamics are not simulated.

Toggle the fireplace to consume a 60-second fuel charge bought with 1 timber; stopping the fire preserves its remaining fuel. The skylight changes both its physical opening and ventilation. **Fit furnishings** costs 1 timber once and checks that the player is clear of the new table. **Tend planting** costs 1 earth for a 120-second growth boost and cannot be repeatedly charged while active. All actions recheck resources and commission status and roll back material spending if saving fails.

The new utility state is stored in `earthshipV1.systems` inside the existing `lifehq.v1` save. Volume I builds and all legacy data remain compatible. The old free-placement simulation remains separate, so its meters should not be confused with the new dwelling's Systems dashboard. Volume II equipment uses fixed project sites; architectural fixtures attach to the player's rotatable dwelling. These are intentionally small, game-scale systems, not a full physics, engineering or climate simulator.

`npm test` includes the Volume I regression suite and `tests/volume2.cjs`. Volume II checks cover all 91 assemblies, dependencies, reader persistence, stair ascent, skylight collision, finite power and water, distinct fresh/reuse budgets, hot-water transfer, live dashboard controls, and save/import compatibility.

## The Self-Sufficient Backyard

Open **Chapter journal → Backyard** for the ten selected chapters and the aquaponics supplement. These add 33 original reading sections, knowledge checks, commissioning inspections, and 33 staged components. Earthship I, Earthship II and Backyard together contain 30 curriculum modules and 124 construction components; the Survival and military-history branches below extend this progression.

The lessons are grounded in the supplied *The Self-Sufficient Backyard* by Ron and Johanna Melchiore, with PDF page locators. The aquaponics lesson uses the supplement included in that uploaded PDF. The published source library includes the complete supplied PDF and the original pages for each selected chapter. Optional summaries explain the source concepts; the production rates, generic seeds/animals, material quantities and progression timers are game abstractions.

| Selected chapter | Implemented project and operation |
| --- | --- |
| 5. Homestead Water | Outdoor storage and distribution; commissioned fresh-water capacity expands from 60 to 100 |
| 6. House Floor Planning | A 3×3 layout exercise checks distinct kitchen/storage/work zones, a clear central passage, and kitchen/storage proximity; the approved plan saves |
| 7. Off Grid Power | Additional array/storage; energy capacity expands from 50 to 100 and peak daylight generation from 1.2 to 1.8 game units/second |
| 8. The Orchard | Acquire planting stock, maintain irrigation and harvest mature fruit |
| 9. Homestead Gardening | Plant with a saved seed or purchased starter seed, irrigate, grow and harvest food plus scraps |
| 11. Seed Saving | An eligible mature harvest plus 1 food becomes 3 saved seed units; the same harvest cannot be claimed twice |
| 12. Food Preservation | 2 food plus 2 energy becomes 2 preserved units; opening one returns 1 food without duplication |
| 13. Busy as Bees | Acquire a colony, provide planted garden/orchard forage, collect mature honey and receive a modest pollination bonus |
| 14. Introduction to Chickens | Acquire a flock; finite purchased feed and fresh drinking water support egg production |
| 15. Composting | Process 2 tracked harvest scraps, manage moisture/turning, collect finished compost and spend it on a limited garden boost |
| Aquaponics supplement | Assemble frame/tank/grow bed, transfer fresh water, run powered biological cycling, stock fish, feed and maintain circulation, then harvest a mature batch |

**Farm management** provides live stock and production controls. You can also press **E** near a completed Backyard project to open its management panel. **Visit project** finds a clear arrival location. The farm plots are fixed outdoor projects with the same component-by-component, nearby held-key/mouse assembly as Earthship construction.

The planning project requires the Volume I dwelling. Water and power expansions depend on their corresponding Volume II systems; planting and animals require outdoor water infrastructure, while preservation and aquaponics also need the power branch. The journal shows every prerequisite; reading ahead does not bypass construction gates.

Garden/orchard/compost irrigation consumes reuse water before fresh water. Poultry drinking and fish make-up water consume fresh water only. Filling the fish tank transfers up to 20 units from fresh storage into its separate 30-unit tank. Starting cycling requires at least 20 tank water, stored power and a 1-earth culture charge. Stocking costs 2 earth and remains locked until cycling reaches 100%. Circulation consumes power, feed is finite, and missing supplies pause growth and can lower the simulated fish-health indicator. The accelerated cycling meter is not a real water-quality test. No fish death, breeding, seasons or complete disease model is simulated.

Construction, stocking, planting, harvesting, preservation and composting recheck their prerequisites/resources. A mature batch can be harvested once and must regrow or be replenished. Animals do not appear as productive stock merely because their housing is built. Failed material/stock saves roll back spending. Simulation runs while Homestead or the live Systems/Farm management/Practice panel is open; it pauses on other app tabs, during reading, and while the app is closed.

State is stored under `earthshipV1.backyard` within the original `lifehq.v1` save. Importing an Earthship-only backup preserves its 91 components and initializes the new farm state empty. Existing tasks, habit records, guides, range equipment and legacy resource simulation remain unchanged.

The Backyard suite, `tests/backyard.cjs`, verifies its 124 assemblies, chapter gates, dark/dry growth pauses, fresh/reuse separation, seed eligibility, pantry conservation, finite compost and animal inputs, cycling before fish stocking, loss of pump power, duplicate-harvest rejection, failed-save recovery, real management controls, persistence and older-save imports.

## Survival and military-history training

Open **Homestead → Chapter journal → Survival** or **Military history**. These branches add the 17 selected FM 21-76 chapters and six selected FM 31-50 chapters: 69 optional summary sections/checks, 69 staged components, 23 scenario decisions and commissioning inspections. The complete curriculum now contains **53 modules and 193 construction components**. Each chapter reader identifies its source chapter and PDF page range, displays every original page, and offers optional summary review. The source library also provides the complete supplied PDFs.

For new lessons, the progression is **read and acknowledge every original chapter page, then pass the three knowledge checks → satisfy prerequisites → assemble three components nearby → pass the scenario decision → inspect and commission**. Previously completed lessons retain their unlocks. Incorrect decisions show feedback and do not unlock the project or grant resources. Reading resumes at the saved original page. The first survival kit requires the completed Volume I dwelling; the journal lists subsequent dependencies. Fixed outdoor training sites use the existing held-E/left-mouse assembly and simple collision system. Use **Visit project** to reach a clear working position.

| Selected FM 21-76 chapter | Project and practice |
| --- | --- |
| 3. Survival Planning and Survival Kits | Kit station; eight-slot packing plan and finite sealed supplies |
| 4. Basic Survival Medicine | First-aid readiness station and emergency-judgment scenario |
| 5. Shelters | Enterable exposure shelter; inspection requires standing inside |
| 6. Water Procurement | Separate raw practice-water container and abstract batch-processing budget |
| 7. Firecraft | Contained virtual fire; finite fuel, toggle and visible flame |
| 8. Food Procurement | Food planning station; converts existing food into tracked rations |
| 9. Survival Use of Plants | Reference display and identification-uncertainty scenario |
| 12. Field-Expedient Weapons, Tools, and Equipment | Nonweapon utility bench, cordage/repair concepts and paid repair exercise |
| 13. Desert Survival | Walk-in shade shelter and heat/exposure planning |
| 15. Cold Weather Survival | Enterable winter shelter and cold-exposure planning |
| 17. Expedient Water Crossings | Obstacle-assessment model and risk decision; no crossing-procedure simulator |
| 18. Field-Expedient Direction Finding | Three visible ground checkpoints, walked in order |
| 19. Signaling Techniques | Practice beacon that spends stored energy |
| 20. Survival Movement in Hostile Areas | Explicit civilian evacuation-planning adaptation |
| 21. Camouflage | Visibility awareness and rescue-identification adaptation |
| 22. Contact with People | Community assistance and communication board |
| 23. Survival in Man-Made Hazards | Hazard-information station and official-information scenario |

The military branch preserves the original FM 31-50 chapter names and historical context, including later change sheets in the uploaded PDF. Its playable projects deliberately study evidence, infrastructure and civilian service continuity:

| Selected FM 31-50 chapter | Playable adaptation |
| --- | --- |
| 2. Fortifications | Nonfunctional historical model and access/condition assessment |
| 3. Attack of a Fortified Area | Archive station distinguishing plans from documented outcomes |
| 4. Defense of a Fortified Area | Resilience model and essential-service dependencies |
| 5. General: Combat in Built-Up Areas | Urban infrastructure and civilian-service model |
| 6. Attack of a Built-Up Area | Historical consequences and recovery-priority station |
| 7. Defense of a Built-Up Area | Continuity board, reserves and accountability |

Each military station includes a distinct eight-point service-allocation exercise with explicit water, medical, access and repair minimums. These are abstract planning scores, not additional construction currency. The branch provides no step-by-step assault, building-clearing, breaching, weapon-making or covert-evasion training. Medical, plant, water and hazard lessons distinguish historical claims from current professional qualifications; game completion does not establish real field competence.

### Practice controls and resource accounting

Open **Practice** in the Homestead status panel or **Practice board** in the journal. Pressing **E** near a commissioned training station opens its controls. The board shows water, rations, raw practice water, remaining fire fuel, route status, signal practices and recorded extra exercises.

- Kit supplies cost 2 earth for 3 sealed water and 2 rations. Each supply compartment holds 12 units.
- The water station transfers 3 fresh homestead water into its separate six-unit raw practice container. Processing spends 3 raw units and 1 earth for 2 treated game units. This is resource accounting, not a real purification recipe or quality test.
- Packing 2 existing food produces 2 rations. Supply actions reject insufficient inputs and full storage.
- A fire charge costs 1 timber for 60 seconds. Extinguishing preserves the remaining fuel.
- Starting the marked route spends 1 water and 1 ration once. **Go near route start** positions the player nearby; walking through all three visible checkpoints in order completes it. Remote or airborne positions do not count. Stopping the route does not refund its supplies.
- The practice signal spends 1 stored energy. A utility repair spends 1 timber and 1 hardware. Completed decisions and planning forms do not create materials.

Training state lives in `earthshipV1.training` inside the original `lifehq.v1` save. Existing Earthship, Backyard, task, habit, tool and dashboard records remain compatible. Importing a pre-training backup preserves its 124 built components and initializes training empty; importing a legacy backup removes old training meshes and collision. Failed action saves roll back their spending and state. Fire and navigation advance while walking in Homestead; the Practice board keeps fuel and homestead production running while open and pauses route walking. Other chapter/reading views pause simulation. There is no offline progress or device synchronization.

`npm test` includes `tests/training.cjs`, which checks the new 23 lessons and all 193 reachable assemblies, scenarios and explanations, lesson/scenario completion gates, finite input budgets, physical shelter entry, real walking at the first route checkpoint, remote/airborne rejection, all six allocation exercises, failed-save retry, reloads and pre-training/legacy imports. Tests use isolated browser storage and do not change the player's save.

## Zombie defense

Open **Homestead → Zombie defense**, or choose **Zombie defense** in the chapter journal. This adds a separate, playable fictional defense yard. Protect the blue supply beacon from low-poly walkers, runners and brutes while keeping your own health above zero. The existing historical readings and construction projects remain available; these original enemy-wave exercises accompany the six selected military chapters and do not reproduce the manual's real assault procedures.

Read the three-section defense primer and pass its checks before the first mission. Each mission also requires reading its linked military chapter, and later missions require completing the preceding defense mission. Mission cards show those requirements. The primer saves partial reading progress. Defense completion is separate from a chapter's construction/commissioning record.

| Mission | Linked chapter | Waves | Starting rounds | Repair kits / medkits |
| --- | --- | --- | --- | --- |
| Perimeter watch | Fortifications | 2 | 40 | 2 / 1 |
| The broken signal | Attack of a Fortified Area | 2 | 48 | 2 / 1 |
| Hold the supply yard | Defense of a Fortified Area | 3 | 60 | 3 / 1 |
| Neighborhood relay | General: Combat in Built-Up Areas | 3 | 64 | 3 / 2 |
| Recovery under pressure | Attack of a Built-Up Area | 3 | 72 | 3 / 2 |
| The last beacon | Defense of a Built-Up Area | 3 | 88 | 4 / 2 |

The defense carbine has an eight-round magazine and a separate reserve. Click directly on a zombie to aim and fire; a missed or obstructed shot still spends a round. Solid cover and standing barricades block movement and shots. Reloading transfers rounds from reserve after a 1.6-second game timer rather than creating ammunition. The game carbine and its mission ammunition are separate from the Ruger 10/22, .22 LR stocks and hit records in the original range.

| Defense control | Action |
| --- | --- |
| W, A, S, D; mouse drag; scroll; Space | Walk, orbit, zoom and jump with the existing controls |
| Left click | Aim at the clicked point and fire |
| R | Reload the defense magazine |
| E | Repair a nearby damaged barricade using a repair kit |
| H | Use a medkit when injured |
| Enter | Begin the first wave or continue after clearing a wave |
| Escape | Open the defense pause/menu controls |

Barricades lose condition under enemy attacks, change appearance and stop blocking the yard when destroyed. A repair kit restores up to 50 barricade condition; a medkit restores up to 40 game health. Repairs require a nearby damaged barricade and a clear rebuilding position. The beacon and player have separate health values; losing either ends the attempt. Waves must be cleared before the next wave starts. Victories record the completed mission and unlock the next one, with no construction-material reward. Mission supplies are finite and cannot be replenished through the original Tools restock control.

The yard is temporary and does not damage or replace saved homestead construction. Building and changing tools are unavailable during an active defense run. The pause window, changing tabs or leaving the browser window pauses combat. **Leave arena and save** returns to the homestead; a saved unfinished run can be resumed later. Starting or retrying a mission replaces the saved defense attempt with that mission's fixed loadout. Reloading the page leaves combat paused until resumed. No enemy movement, attacks or offline rewards occur while the mode is inactive. The simulation uses simple collision, enemy steering and game-scale weapon effects rather than a physics engine or realistic ballistic model.

Defense progress is stored under `earthshipV1.zombie` in the original `lifehq.v1` save and included in backups. Existing chapter, farm, task, habit, guide and range fields are preserved. Older backups start with no defense progress; importing a backup removes any arena and enemy objects left from the prior session.

The defense browser suite, `tests/zombie.cjs`, covers learning and sequential-mission gates, real mouse aiming, cover occlusion, all six missions through spawned waves and finite reloads, damage and defeat, repair and medkit budgets, saved-session controls, failed-save recovery, malformed imports and older-backup cleanup. It verifies that the original range ammunition and homestead resource balances remain separate.

| Control | Action |
| --- | --- |
| W, A, S, D | Walk relative to the camera |
| Mouse drag | Orbit the follow camera |
| Scroll | Zoom |
| Space | Jump |
| E | Interact with a nearby door; hold to assemble a Volume I component |
| B | Toggle build mode |
| R | Rotate the selected part |
| Left click | Place the preview on the build plot |
| Escape | Exit build mode |

Walk straight ahead from spawn to reach the starter Earthship. Open the door and walk inside. The camera moves closer near walls and ceilings. Use the adjacent build plot to spend tires and earth earned through tasks and habits. A green preview marks a valid placement and a red preview marks an occupied or unaffordable placement.

Each build part has a real-world guide covering planning, installation and verification. Open **Build**, select a part marked **Study**, and complete the reading requirement shown by that guide to unlock placement. Unlocks are saved with your progress and included in backups. Use **Review guide** to revisit a completed lesson. Existing builds remain in place when opening an older save. The guides link to primary sources and identify where a real installation needs site-specific design or qualified trades.

The dashboard, habit trackers, progress history, and water, power, and crop simulation use the original `lifehq.v1` browser save. Existing structures retain their original positions and rotations. The starter Earthship is always present and is separate from the resource simulation. Use **Progress** to export and import a backup when moving to another browser or origin.

## Limitations

**Tools** sits beside **Build**. Study each item to unlock it. Equip the tape measure to click two ground points, or use the shovel on the soil patch near spawn. Follow the blue markers around the Earthship to the northeast target range. Unlock the Ruger 10/22 and .22 LR rounds, restock, and click the target from the blue pad. Ammo and hit counts are saved. Press Escape to put away the equipped tool.

Movement is designed for keyboard and mouse. Collision uses simple boxes, including for irregular build parts, and decorative rocks and mesas have no collision. Player position, camera, and the starter-house door reset on reload; the new Volume I entrance state is saved. The simulation is simplified gameplay. Saves are local to the browser and do not synchronize.
