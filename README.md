# Life HQ — Homestead Prototype

Open `index.html` in a desktop browser with WebGL and internet access. The app uses the existing Three.js CDN and needs no build step. Select **Homestead** to play.

## Earthship Volume I: build your first dwelling

Open **Chapter journal** in Homestead. Start with **Design → Read chapter**, answer the three reading checks, then select **Place blueprint**. Use **Visit site** to reach the western construction yard. Stand outside the intended footprint, move the mouse over the yard, press **R** to rotate, and click a valid preview. **Escape** cancels placement without spending anything.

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

Tasks and habits still earn the original tires and earth. In **Supplies / Material yard**, exchange earth for timber, glazing, hardware, and finish mix. Costs are explicit game units, not a real bill of materials. The source is the user's supplied *Earthship Volume 1: How to Build Your Own* by Michael Reynolds, chapters 3–9; the reader identifies the chapter. Lessons are original summaries, not full reproductions of the book.

The new construction state lives under `earthshipV1` within `lifehq.v1`; existing tasks, habits, rewards, original structures, guides, and tools retain their fields. Exports include the staged project. Importing a backup without `earthshipV1` starts the new project empty and removes its old meshes/collision. If saving a construction action fails, the material expenditure and new component are rolled back. Saves remain browser-local, so keep using the same file/origin or export a backup before moving.

This takes inspiration from the resource/unlock and visible assembly loop of *Medieval Dynasty*; it is original Three.js gameplay, not that game's code, assets, or a complete reproduction. Collision is approximate and the construction sequence is an educational abstraction, not an engineered building specification. The completed door works from inside and outside, and the camera responds to solid walls and roofs.

## Browser regression checks

With Node.js installed, run `npm install`, `npx playwright install chromium`, then `npm test`. Optionally set `LIFEHQ_TEST_BROWSER` to an installed Chrome/Chromium executable. `LIFEHQ_PLAYWRIGHT` and `LIFEHQ_THREE_FILE` can point to already-installed test dependencies. No dependencies are needed to play the game.

The suite uses an isolated browser context and checks the full 55-component progression, lesson gates and resumed reading, placement bounds, distance and material checks, repeated actions, real E/mouse holds and cancellation, rotated sites, entrance collision/interior access, failed-storage rollback, reload persistence, and old-backup import. Screenshots are written to ignored `.test-output/`.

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

Volume II requires the commissioned Volume I dwelling. Lighting requires solar; hot water and wastewater require domestic water; the bathroom requires water, treatment and hot water. The journal shows each dependency. Sources are original chapter summaries from the supplied *Earthship Volume 2: Systems and Components* by Michael Reynolds; each reading section shows its source chapter and PDF page range. Historical product, wiring, sanitation and structural details are not treated as current approved construction specifications.

### Operating the completed systems

Open **Systems** in Homestead. The dashboard updates while this tab is open; reading and the chapter journal pause the new utility simulation. It tracks fresh water (60 units), nonpotable reuse water (30), energy (50), hot water (20), crop growth, indoor temperature and comfort. There is no offline production and the other app tabs pause this simulation.

Solar generation depends on the existing day/night cycle. Lights, pumping and electric backup water heating draw energy. Rain fills the commissioned cistern; landscaping increases its collection rate. During a dry period, **Deliver 10 water** costs 1 earth and requires ten free storage units. Hot-water production transfers water from the fresh tank, so it does not create extra water. Bathroom discharge and actual household use feed the separate reuse tank; reclaimed water never enters fresh or hot-water storage. Greenhouse plants draw irrigation water first, then fresh water, and need energy plus daylight or powered lighting. A full crop yields 5 food when harvested. Water-treatment safety and biological crop dynamics are not simulated.

Toggle the fireplace to consume a 60-second fuel charge bought with 1 timber; stopping the fire preserves its remaining fuel. The skylight changes both its physical opening and ventilation. **Fit furnishings** costs 1 timber once and checks that the player is clear of the new table. **Tend planting** costs 1 earth for a 120-second growth boost and cannot be repeatedly charged while active. All actions recheck resources and commission status and roll back material spending if saving fails.

The new utility state is stored in `earthshipV1.systems` inside the existing `lifehq.v1` save. Volume I builds and all legacy data remain compatible. The old free-placement simulation remains separate, so its meters should not be confused with the new dwelling's Systems dashboard. Volume II equipment uses fixed project sites; architectural fixtures attach to the player's rotatable dwelling. These are intentionally small, game-scale systems, not a full physics, engineering or climate simulator.

`npm test` runs both the Volume I regression suite and `tests/volume2.cjs`. Volume II checks cover all 91 assemblies, dependencies, reader persistence, stair ascent, skylight collision, finite power and water, distinct fresh/reuse budgets, hot-water transfer, live dashboard controls, and save/import compatibility.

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
