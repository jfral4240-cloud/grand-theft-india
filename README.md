# Grand Theft India

A crime game set in Mumbai that runs in the browser. It is plain HTML, CSS and JavaScript drawn on a canvas, with no build step and no dependencies.

## Play it on GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, then pick `main` and `/ (root)`. Save.
4. After a minute the game is live at `https://<your-username>.github.io/<repo-name>/`.

## Run it on your computer

Double-clicking `index.html` works. For the most reliable music playback, serve the folder instead:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Controls

| Action | Keys |
| --- | --- |
| Walk | WASD / arrow keys |
| PS5 controller | Plug in or pair a DualSense (works best in Chrome or Edge). Left stick walk/steer, right stick aim, R2 shoot (hold for automatic) or gas, L2 brake, hold ✕ sprint, R1 handbrake, △ interact/get in or out, ▢ melee, L1 weapon wheel, D-pad ↑ phone, touchpad map, Options pause, Create skip. Menus: D-pad, ✕ select, ◯ back. The full list is in the pause menu under CONTROLLER |
| Touch screens | Pause menu → TOUCH CONTROLS. Every touch control is off by default: JOYSTICK (drag in the bottom-left corner, push all the way to sprint), TAP TO INTERACT (phone, trunk, stalls, dialogue), TAP YOURSELF: WEAPONS, TAP MINIMAP: MAP. The taps listed below only work once turned on |
| Sprint | Hold Shift |
| Interact (phone, trunk) | E, Enter, or tap it |
| Leave or enter the house | Walk through the front door (bottom wall of the house) |
| Enter a station | Walk into a station's entrance (Dharavi Metro's steps, Govandi, or any mainland station). Every station is one building, laid out like Dharavi Metro: booking hall, fare gates, then a platform face for each direction of each line that stops there (an end of the line gets one face, an interchange has both lines with island platforms). A subway under the tracks joins every platform. Leave by the WAY OUT |
| Bunty's ₹10,000 | Until ₹10,000 is in your BuckMe savings the trains are suspended (gates chained, boards say SERVICES SUSPENDED, no trains running) and Bunty will not let you leave Dharavi, Govandi and the outskirts: head into the mainland and he drags you back. Once you have ₹10,000 and the machine pistol, Bunty rings again and tells you to move the ₹10,000 into a BuckMe savings account, kept apart from your spending money and locked there for the job; the moment it is in, both lift for good. Even then he only lets you use the Dharavi metro: walk up to Govandi station's gates and he turns you back. (Cheats: Free roam turns both off) |
| Ride a train | Trains run between the stations that exist, and nowhere else: Western (Dharavi, Juhu, Appa Heights), Central (Dharavi, M.G. Road, Filmi Nagar), Harbour (Govandi, Behrampada, Jari Mari) and Northern (Appa Heights, Filmi Nagar, Jari Mari). Past the fare gates, the boards over each platform count down to the next train. When it stops, walk into an open door. Inside is a packed coach you can walk round: pickpocket passengers, fight, shoot, it is just another place. The banner along the bottom shows the stop you are at or the next one, with a map of the line. Get off through the doors on the platform side while it is stopped. Trains wait longer at the ends of the line, then go back. Every line runs underground: out on the streets you only see the station entrances (dashed lines on the map), and out of the windows between stops there is just the tunnel wall going past |
| Change lines | At an interchange (Dharavi, Appa Heights, Filmi Nagar, Jari Mari) both lines are in the same building: take the subway to the other line's platform |
| Fare gates | Walk into the gates towards the platforms: LEFT / E pays ₹100, RIGHT / F tries to jump them (press Space when the marker is in the green; easier in Dharavi than Govandi, and getting caught costs a ₹250 fine). Walking out is free |
| Shoot or punch | Click or tap where to aim (F punches or swings straight ahead). Anyone you hit fights back. Shoot a vehicle (traffic, or a car parked in a lot, compound or porch) and it catches fire and blows up: a Glock takes 3 shots. The blast throws wreckage, knocks people down and can set off the cars next to it |
| Pickpocket | E next to someone, then press Space in the tiny green zone (yellow: you get the cash but he fights you; red: nothing, and he fights you). On a packed train it is much easier: a wide green zone and a slower marker |
| Walking in traffic | Cars, autos, bikes, buses and trucks are solid: you walk round them, not through. A driver stops for you if he sees you in time (stand in the road ahead of him), but step out right in front of a moving one and it hits you: it hurts and throws you aside. Traffic takes corners in a curve, easing off through the bend, and swings round in a U-turn at the end of a road |
| Roads and junctions | Every road is joined into one network: drivers pick a way at each junction (mostly straight on), indicate before they turn and keep left. Big roads crossing out in the open meet at roundabouts (a planted island with a fountain; traffic goes round clockwise and gives way to whoever is already on it); big roads crossing in town have traffic lights (they stop on red and amber, the queue waits, and they pull away on green); where a small road meets a big one, the small road has a STOP sign and its drivers stop, look, then go. The roads have paved footpaths, black-and-yellow kerbs, worn tarmac with manholes and patches, edge lines and a double yellow centre line (dashed white on small roads), zebra crossings, stop lines and lane arrows at every junction, and rounded kerbs at the corners. Roundabouts are on the map |
| Steal a vehicle | E beside a car, taxi, auto or motorbike in traffic (stand in the road ahead of one and it stops for you), then press Space in the green: easier than pickpocketing. Yellow: the driver comes after you. Red: he jumps out and fights you, and leaves it standing. Buses and trucks cannot be stolen |
| Drive | W/S gas and brake or reverse, A/D steer, Space handbrake, E get out (it stays parked; E again to get back in). Ramming breaks things: other vehicles crumple and wreck, bazaar stalls get smashed, people get knocked down. Your own vehicle dents, smokes and finally wrecks. Walls do not break |
| Weapons out | Nobody minds a weapon until you attack. Once you have fired a shot or hit someone (for 20 seconds after), anyone who sees you with a weapon out (anything but your fists) comes for you, even people on your side; people already running keep running and kids run. Switch to fists in the weapon wheel (Q) to put it away |
| Witnesses | People who see you shoot, or see you hit someone who was not after you, either come to help the victim or run. People who missed how a fight started side with whoever is backing off: run from someone chasing you and bystanders may fight him for you (blue dot); chase someone who is running away and they may come after you. Red dot: after you |
| Losing someone | Anyone after you gives up and goes back to what they were doing if 12 seconds pass without either of you landing a hit (or if you get far enough away) |
| Health | Comes back on its own (2 per second) once you are out of combat: nobody chasing you, not hit for 8 seconds, not attacking for 5. Food poisoning has to wear off first |
| Shop at a market stall (chai, vada pav, chemist, juice, chappals, hardware) | E, Enter, or tap the stall (prices in ₹; your cash shows next to the goal until your phone is on, then in its BuckMe app) |
| Gun shop | Ramu's back room, behind a key-cutting counter at a dead end in the gullies north-east of home. Sells a desi katta, a .32 revolver and a sawn-off shotgun, plus a machine pistol (hold the mouse or F to keep firing) once you have answered Bunty's call. Slum quality: each has a hidden catch, but none of them jam. Marked on the minimap and the map with a red pistol blip |
| Shop insides | Every gun and explosives shop has an inside: Ramu's back room in Dharavi (a key shop out front, a curtain, guns on the wall behind his counter), the back rooms of Munna and Khan in the mainland slums, Parle Arms (licensed: glass cases, rifle racks) and Sharma Explosives (display cases, hazard stripes, no smoking). So does every proper store in a building in the towns and the city: each mall's food court (three counters and tables), Apollo Pharmacy (shelves, a wall of drawers, the green cross) and sports store (a lit shoe wall, display plinths, a treadmill, mannequins), the two hospitals (reception, waiting chairs, beds behind curtains) Little Bengaluru's darshinis (a dosa tawa, steel standing tables, the menu board) and New Sai Mobile in Govandi, where you buy the phone (phones under a glass counter, posters, a repair bench with a cracked phone opened up) and the rest of Govandi's shopping centre, now open for business: Apna Medical (bandages, glucose, antacid), Gupta Sweets (jalebis frying in the kadhai, a glass counter of mithai), Xerox · Print, Patel Kirana (shelves to the ceiling, sacks of rice, dal and atta) and Style Hair Salon (red chairs at the mirrors: haircut, shave, a head massage that helps your stamina). The two highway dhabas have insides too: charpais for the truckers, a glowing tandoor and HORN OK PLEASE on the wall. Slum stalls stay open-air, and so do the Juhu beach stalls. And there are corner shops all round every part of the city that isn't a slum, about sixty of them: kiranas, chemists, sweet shops, bakeries, cafes, juice centres, salons and xerox shops in the middle-class towns, the roadside towns (Vile Parle, Marol, Saki Naka, Goregaon, Ghatkopar, Aarey), Little Bengaluru and Govandi, a village kirana in the outskirts, and in Appa Heights cafes, bakeries and boutiques in little pavilions by the road (all premium inside). Each has a signboard, an awning and a glass door on its street side, its own name and shopkeeper, and an inside. The boutiques sell clothes that change the colour of your shirt. Anything in Appa Heights, and every shop selling high-value goods (the sports stores, Parle Arms, Sharma Explosives), is premium inside: marble or polished wood, gold trim, a red runner to the counter, a chandelier, plants and a guard on the door; Appa's food court is THE APPA FOOD HALL, with white tablecloths and wine racks. E at the door takes you in; walk up to the counter and E to buy; out through the door. The first time you go into Ramu's he comes out to meet you, like Salim |
| Explosives | SHARMA EXPLOSIVES in Appa Heights (it used to sell guns) sells sutli bombs, pipe bombs, hand grenades, gelatin sticks, plastic explosive and sticky bombs. You can carry 16 of each. Pick one in the weapon wheel, then click or tap where to throw it (F throws it ahead of you). Each has its own blast radius and colour (pink, orange, red, green, blue, purple) on the same explosion as a vehicle's; the big ones reach you if you don't throw them far or run. A sticky bomb sticks to the first car it hits (parked or moving, even one that drives into it mid-air), rides along with it, and always takes that car out; it won't do anything to a train |
| Derailing a train | Set off a hand grenade, gelatin sticks or plastic explosive inside a train and it comes off the rails: you are thrown out wherever the train had got to on the line, next to the burning coaches, which have burst up out of the tunnel and lie in a crater in the street, and that line is closed for 3 minutes (no trains, every board on the line says CLOSED · DERAILMENT with a countdown). Smaller explosives won't stop a train |
| Storing guns | E at the trunk at home opens storage: Enter or tap moves a gun between you and the trunk. Stored guns leave the weapon wheel. You cannot leave the house without at least one gun on you: if all are stored, you walk back and take the Glock out |
| Your phone | M, once you have bought the smartphone at NEW SAI MOBILE in Govandi (a blue phone blip on the minimap and map; home has a gold house blip, the stations a train blip). It will not turn on until you also buy the 1-month prepaid plan there. Apps: Messages, Phone, BuckMe (your wallet: see your cash and send money to your contacts). Once it is on, your money only shows in BuckMe (no more counter on screen). Arrows or click to move, Enter to open, Esc to go back, M to put it away. (Before your phone is on, M mutes the sound.) |
| Bunty's call | The first time your phone is on, Bunty rings (M to answer). Before you head to Worli Dock he wants ₹10,000 in your BuckMe and the machine pistol from Ramu's back room; the goal line ticks off each one |
| The outskirts | North of Govandi, through the gates on its north roads, and well up the coast: a dirt coast road, mud tracks, fields, a village, salt pans, mangroves and the harbour. At the far north end, hidden in the mangroves, is Salim's chop shop: drive a stolen vehicle in through the roller shutter (it is its own area, and the vehicle comes with you), park it on the empty car lift (yellow lines) and press E to sell it (about ₹4,000 for a car, ₹3,000 a taxi, ₹2,500 a bike, ₹1,800 an auto; less if damaged, nothing for a wreck). The money goes into BuckMe; your car stays up on the lift while his mechanics strip it to a shell, next to other half-stripped cars, and is hauled away about a minute later (with both lifts busy, come back in a bit). Salim's old bike always waits outside for the ride back (leave it anywhere and it turns up back at his compound); it is his, so he will not buy it. His place appears on the map once Bunty has told you about him. The first time you go in, Salim Chacha, Bunty's old friend, comes out to meet you and tells you who he is |
| The mainland | North of Dharavi, through the four gates in its north wall: the whole map above Dharavi, following the big map's outline and stretched taller so there is open country between the towns. Juhu Beach on the west coast; Appa Heights, the rich end (glass towers with rooftop pools and helipads, villas, the Appa Club, palm-lined avenues, a walled gate); Filmi Nagar, built like Govandi (housing societies, chawls, the studios); the Jari Mari and Behrampada slums, gully mazes like Dharavi packed right up to the station door and out to their edges, with a bazaar lane through each; Little Bengaluru where the map has the airport, a packed, crowded middle-class city like Bangalore (housing societies, chawls and small houses squeezed tighter than Filmi Nagar, bazaar blocks under signboards and billboards, a couple of tech parks, crowds on every footpath, bumper-to-bumper traffic, the Silk Board flyover, potholes, tangled cables, a lake that foams, a burning rubbish dump, and smog); the Himshikhar hills with Barfi Gaon in the snow; Udyog Yard and the Himshikhar Lodge at the foot of the mountain trail (check in at the front desk for a ₹300 trail pass and the boom on the trail lifts); and farmland, scrub and roadside towns between them, joined by Link Road, L.B.S. Marg, the Eastern Express Highway and more, with traffic you can steal from. Every road is kept clear of obstacles (no pillars, piers, cows or parked bikes in the carriageway), so the only things in your way are other vehicles and people. Marked on the map: malls (food court, pharmacy, sports store), gun shops (licensed ones in Appa Heights and Vile Parle, back rooms in the slums), hospitals, highway dhabas and Bengaluru's darshinis. The Western, Central and Harbour lines run north underground, with the new Northern line (cyan) across the top; all six mainland stations (Appa Heights, Juhu, Filmi Nagar, M.G. Road, Jari Mari, Behrampada) can be walked into, and the interchanges ask which line you want |
| Start over | Pause menu → RESET GAME, then YES, ERASE MY GAME. Wipes all progress (your touch-control settings stay) and goes back to the title screen |
| Map (Dharavi and Mumbai) | N, the pause menu, or tap the minimap; Tab or N switches between them. The street map zooms (mouse wheel, pinch, + and − or the on-screen buttons, R2/L2 on a controller) and pans (drag, arrow keys or WASD, the left stick). It sharpens as you zoom in: area names, then road names, and close in the real streets themselves fade in. The corner shops' icons only show once you're zoomed in (the minimap shows them when they're close) |
| Weapon wheel | Q, Tab, or tap your character |
| Next line of dialogue | Enter, Space, or tap |
| Skip a call or cutscene | X |
| Swing a melee weapon | F |
| Mute | M |
| Pause | Esc, P, or the pause button |

Debug mode: type `//dev` on the title screen. Then the **`** key (or **DEBUG → CHEATS** in the pause menu) opens the cheats window while you keep playing (drag it by its title bar; red closes, yellow minimises it to a tab, green puts it back): infinite stamina, free shopping, and 17 teleports in four sections: Dharavi (your house, outside home, the bazaar, Dharavi Metro, the gun shop, the masjid), stations (Western Line, Central Line and Govandi platforms) and Govandi (the station, the phone shop, Nana-Nani Park, the BEST depot, the BMC school, a housing society) and the outskirts (Salim's yard, the coast road). Pick with the number keys or a click. **DEBUG** also has **RESET GAME** and **GIVE ₹1000**.

## Project layout

```
index.html        page shell; loads the scripts in order
css/style.css     full-screen canvas
assets/           music.mp3, favicon.svg and mumbai-map.webp (the city map)
js/engine.js      canvas, scaling (the render resolution drops automatically, down to half, if a slow machine cannot keep 60 fps), shared drawing helpers
js/title.js       title screen artwork
js/house.js       the player's house in Dharavi
js/phone-call.js  Chapter 1 phone call script
js/save.js        save/load (browser localStorage)
js/weapons.js     trunk, Glock 19, weapon wheel
js/dialogue.js    dialogue box, portraits, story triggers
js/chapter.js     Chapter 1 banner cutscene
js/movement.js    walking, collisions, stamina, landline
js/player.js      player drawing and movement input
js/pause.js       pause, controls and debug menus
js/country.js     the outskirts north of Govandi, the harbour coast and the outside of Salim's compound
js/mainland.js   the mainland north of Dharavi (following the city map's coast, stretched north): Juhu Beach, Appa Heights, Filmi Nagar, Little Bengaluru, Himshikhar and Barfi Gaon, the Jari Mari and Behrampada slums, Udyog Yard, farmland and scrub, malls, gun shops, hospitals and dhabas, the highways and their traffic, the metro lines carried north and their stations
js/garage.js      inside Salim's chop shop, where he buys stolen vehicles
js/dharavi.js     Dharavi at true scale (30 px per foot): the gully maze, houses, bazaar, metro, people, maps, front door
js/govandi.js     Govandi Town over Dharavi's east wall: housing societies, roads, Harbour Line, the mobile shop
js/shops.js       the stalls you can shop at: stock, prices, and each item's buff and its hidden catch (it is all junk)
js/effects.js     what bought items do in play: health, timed effects, footwear that wears out, melee weapons that break
js/phone.js       your smartphone: messages, calls and the BuckMe wallet (M)
js/guns.js        every gun (damage, fire rate, spread), Ramu's gun shop and the storage trunk at home
js/vehicles.js    stealing, driving and crashing cars and motorbikes
js/explosions.js  vehicles catching fire and blowing up, and the explosion itself (radius and colour per blast)
js/corners.js     the corner shops round the towns: which buildings become shops, their shopfronts and map icons
js/roads.js       the road network: junctions, roundabouts, traffic lights and stop signs, how traffic drives it, how the roads are painted, and the vehicle models
js/interiors.js   the insides of the shops and stores (premium ones in Appa Heights and for high-value goods), and meeting Ramu
js/lodge.js       the Himshikhar Lodge: the front-desk check-in, its guest register, and the gate on the mountain trail
js/bombs.js       explosives from Sharma's in Appa Heights: stack 16 of each, throw them, each with its own blast; sticky bombs that ride on cars; derailing trains
js/combat.js      fights, guns, people fighting back and pickpocketing
js/stations.js    inside the stations: one building per station, Dharavi Metro's layout everywhere, with a platform face for each line and direction that stops there and a subway under all the tracks
js/trains.js      the trains: one timetable for every line (between the existing stations only), trains pulling into the platforms, the walkable coach you ride in, the stop banner, and the tunnel outside the windows
js/gamepad.js     PS5 / standard controller support
js/main.js        main loop, music, input (must load last)
```

All scripts share one global scope, so a function in one file can call a function in another. Keep the `<script>` order in `index.html` and keep `main.js` last.

Progress is saved in the browser under the key `grandTheftIndia.save`.
