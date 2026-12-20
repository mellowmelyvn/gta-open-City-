# GTA Open City

GTA Open City is an original mobile-first 3D open-world game project. The current browser prototype uses Three.js and JavaScript in the `web/` folder so development can be managed directly in GitHub.

## Game direction

**GTA Open City is an offline single-player game. Online multiplayer is not part of the project.** The goal is to build a complete open-world experience with story missions and free roam that can be played solo.

## Current prototype systems
- 3D city grid, roads, buildings, trees and follow camera
- Third-person player model with articulated arms and legs, a basic walking animation and jump
- Added character face and clothing details plus a mobile sprint control
- HUD speedometer displays the current vehicle speed
- Selectable vehicle garage with four prototype cars and a detailed street motorcycle
- The garage remembers the last selected vehicle after reloading the game
- Motorcycle-specific frame, tank, seat, handlebars, headlight, rotating wheels and steering lean
- Optional synthesized engine sound with an on-screen sound toggle
- Basic driving controls and wheel rotation
- Persistent fuel level with fuel consumption while driving
- Working petrol-station refuelling for $100 when the vehicle is stopped nearby
- Three usable neighbourhood shops where the player can buy food for $50 to restore 25 health or a medkit for $150
- Shop purchases update the saved cash and health/medkit inventory
- Context-aware enter/exit vehicle control that activates when the player is near the selected car
- Simulated day/night cycle and automatic clear/cloudy/rain weather
- Ambient traffic and pedestrian prototypes
- Four city buses circulate on the main roads, pause at designated bus-stop points and show seated passenger figures inside their cabins
- Bus shelters with benches, stop signs and public bins positioned beside the bus routes
- Traffic vehicles pause at junctions during red-light phases and move on green phases
- Pedestrians move away when the player or a vehicle approaches closely
- Traffic signals, shop fronts, petrol station and pedestrian crossing props
- Main-road streetlights, district entrance signs and a landscaped roundabout
- Expanded playable world with rural outskirts, forest belts, rolling hills, farm plots, a homestead, pond and dirt tracks
- Public park with walking paths, benches and garden lights
- Industrial estate with warehouses, loading bays, storage containers and a fenced yard
- Police patrol cars and a basic wanted-level/pursuit prototype
- Hospital, ambulance and fire-station props
- Hospital treatment and revival: pay $200 for full health or $300 to recover from critical injury when standing near the hospital
- Ambulance dispatch button: call the nearest ambulance to travel toward the player, assist briefly, then return to its hospital base
- Touch controls and mobile HUD
- Live minimap showing player position, heading, delivery point and safehouse across the expanded city and countryside
- Repeatable taxi side jobs: collect a passenger on foot, drive to a separate drop-off point, and earn a fare before the timer expires
- Six-stage story campaign with increasing cash rewards; the Industrial Contract and Farm Supply Run now require the player to leave the vehicle, collect cargo at a pickup marker, then drive it to a separate destination
- Cash balance and delivery progress saved in browser local storage
- Starter safehouse with a visible property marker and $700 purchase interaction
- Safehouse ownership saved with the player’s local game progress
- Player health HUD and medkit inventory
- Three collectible medkit pickups and a healing action that restores 50 health
- Health and medkit count saved in browser local storage
- Collected medkit pickup locations remain collected after reloading the game
- Basic building collision and a recovery option

## Master development direction
1. Expand the city, districts, roads and surrounding countryside
2. Improve the player character, animations and touch controls
3. Improve cars, motorcycles, garages and driving physics
4. Add believable traffic and pedestrian behaviour
5. Improve police patrols, wanted levels and pursuits
6. Build working emergency services and hospital interactions
7. Expand story missions, activities, money, shops and businesses
8. Add houses, properties and usable garages
9. Add fictional game combat and enemy encounters
10. Add aircraft, boats and countryside activities
11. Improve graphics, lighting, sound and dynamic weather
12. Build a reliable offline save/load system
13. Package and optimize the game for Android

## Development
The game source is in `web/`. The published browser build bundles Three.js and the local game systems into `game.js`, so the installed browser game can run offline after its first successful load and service-worker cache. Run `npm install` followed by `npm run build:web` to create the same self-contained browser build in `dist/`.

## Important status
This is an evolving prototype. The systems listed above are early implementations and have not yet been fully play-tested, optimized, or balanced. The repository includes an automated Android APK workflow that packages the bundled Three.js game in a Capacitor Android app. That APK is a native Android application wrapper around the browser game; it is not a Godot-native export. Real-device testing, further content, graphics work, and gameplay balancing are still required.

### Story jobs
The gameplay prototype includes a six-stage delivery progression: First Delivery ($500), Market Supplies ($750), Night Run ($1,000), Industrial Contract ($1,250), Farm Supply Run ($1,500), and Highland Express ($2,000). Each job unlocks after the previous one is completed. Every job has a countdown timer; if time runs out, the player can retry the same job without losing campaign progress. The Industrial Contract and Farm Supply Run add two-stage gameplay: collect cargo on foot, then deliver it by vehicle to a second marker. Existing saved mission progress is preserved and safely clamped to the expanded campaign. Mission progress, delivery count, cash, property ownership, health, and medkit inventory are stored in browser save data when local storage is available.


## Offline-ready browser install

The published browser build includes a service worker that caches the game shell and bundled game files after the first successful visit. On supported Android browsers, use the browser menu's **Add to Home screen** or **Install app** option. The first visit still requires an internet connection; cached gameplay can then start offline after the cache has completed. This installable browser version is not the native Android APK.

## Browser preview
GitHub Actions builds and publishes the browser preview to GitHub Pages when Pages is enabled with GitHub Actions as the deployment source.


## Police arrest system
When a wanted player is caught close to a patrol car while on foot or moving slowly in a vehicle, police arrest them, clear the wanted level, and deduct a $100 fine from saved cash. Police cars return to their patrol posts after an arrest.


## Fire response activity
A visible fire burns at the industrial yard. Use FIRE RESPONSE to dispatch the fire engine from the fire station. The crew drives to the fire, extinguishes it, and returns to base. The response is one of the emergency-service gameplay activities; it is an early prototype and does not yet include player-operated firefighting equipment.


## Android APK build

Every push to `main` runs the Android build workflow. It bundles the game and Three.js locally, creates the Android app with Capacitor, and builds a debug APK. Open the **Build GTA Open City Android APK** workflow in GitHub Actions and download the `GTA-Open-City-Android-APK` artifact when the run succeeds. The APK is intended for testing and sideloading; it is not a signed Play Store release.
