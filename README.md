# GTA Open City

GTA Open City is an original mobile-first 3D open-world game project. The current browser prototype uses Three.js and JavaScript in the `web/` folder so development can be managed directly in GitHub.

## Current prototype systems
- 3D city grid, roads, buildings, trees and follow camera
- Third-person player model with articulated arms and legs, a basic walking animation and jump
- Selectable vehicle garage with four prototype vehicles
- Basic driving controls and wheel rotation
- Context-aware enter/exit vehicle control that activates when the player is near the selected car
- Simulated day/night cycle and automatic clear/cloudy/rain weather
- Ambient traffic and pedestrian prototypes
- Traffic signals, shop fronts, petrol station and pedestrian crossing props
- Police patrol cars and a basic wanted-level/pursuit prototype
- Hospital, ambulance and fire-station props
- Touch controls and mobile HUD
- Live minimap showing player position, heading, delivery point and safehouse
- First delivery mission with a world checkpoint and $500 reward
- Cash balance and delivery progress saved in browser local storage
- Starter safehouse with a visible property marker and $700 purchase interaction
- Safehouse ownership saved with the player’s local game progress
- Player health HUD and medkit inventory
- Three collectible medkit pickups and a healing action that restores 50 health
- Health and medkit count saved in browser local storage
- Collected medkit pickup locations remain collected after reloading the game

## Master direction
- Large open city with surrounding countryside and districts
- Offline single-player story mode and free roam first
- Online multiplayer as a later phase, after the offline foundation is stable
- More detailed player characters, animations, vehicle models and handling
- Proper traffic rules, pedestrian behaviour and emergency response
- Missions, activities, money, shops, garages, properties and save/load
- More vehicles, bikes, aircraft and boats
- Realistic time, weather, lighting, sound and graphics
- Android installable APK packaging after the web build is stable

## Development
The game source is in `web/`. Open `web/index.html` through a local static web server or deploy the `web/` folder using GitHub Pages. Three.js is currently loaded from a public CDN, so an internet connection is required for that dependency.

## Important status
This is an evolving prototype. The systems listed above are early implementations and have not yet been fully play-tested, optimized, or balanced. The repository is source code, not an APK. Android packaging, device testing, performance optimization, and the full game content remain future work.

- Basic building collision: vehicles stop when they hit building footprints and the player loses health

- Recovery option: when health reaches zero, the player can recover to 50% health; medkits are available again after recovery.


### Story jobs
The gameplay prototype now includes a three-stage delivery progression: First Delivery ($500), Market Supplies ($750), and Night Run ($1,000). Each job unlocks after the previous one is completed. Mission progress, delivery count, cash, property ownership, health, and medkit inventory are stored in the browser save data when local storage is available.
