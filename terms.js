// The words for each term. A name here can be any spelling from the study list.
// is: what it means, in one breath. when: when to use it, and when it hurts.
// prompt: paste into a coding agent. The numbers are starting points to tune.
// versus: the terms it gets mixed up with, and why they differ.
const words={
'Coyote time':{
 is:'You can still jump for a split second after running off a ledge.',
 when:'Use it when players keep missing jumps by a few pixels. Too much grace lets them launch from empty air.',
 prompt:'Add coyote time. Allow a jump for 0.1 s (6 frames at 60 fps) after the player walks off a ledge. Start the timer only when they leave the ground without jumping, and use it up on takeoff so it can never give a second jump.',
 versus:{'Jump buffering':'forgives a press that comes too early, before landing. Coyote time forgives one that comes too late.'}},
'Jump buffering':{
 is:'Press jump just before you land, and the game remembers it and jumps the moment you touch down.',
 when:'Useful for chaining jumps. A long buffer can trigger a jump after you’ve changed your mind.',
 prompt:'Add jump buffering. Remember a jump press for 0.1 s (6 frames at 60 fps). If the player lands within that time, jump on the first grounded frame and clear the saved press.',
 versus:{'Coyote time':'forgives a late press, after leaving the edge.','Input buffering':'does the same for any action, not only jumping.'}},
'Input buffering':{
 is:'Press a button while the character is busy, and the game saves it and does it as soon as they are free.',
 when:'Use it for attacks, dashes and rolls, so quick players don’t feel ignored. Saving too much makes the character act on old presses.',
 prompt:'Add input buffering for attack, dash and roll. Save the latest press for 0.15 s (9 frames at 60 fps). Run it on the first frame the character can act, then clear it. A newer press replaces the saved one.',
 versus:{'Jump buffering':'is this same idea, used only for landing and jumping.','Animation cancelling':'cuts the busy time short instead of waiting for it to end.'}},
'Hitstop':{
 is:'The action freezes for a blink at the moment a hit lands, so the hit feels heavy.',
 when:'Give heavy blows a distinct beat. Long pauses on every strike can make a fast combo feel sluggish.',
 prompt:'Add hitstop. On a hit, freeze the attacker and the target for 0.05 s on light hits and 0.1 s on heavy ones. Keep the camera, effects and input reading running, and keep the knockback the same after the freeze.',
 versus:{'Hitstun':'is how long the target can’t act after being hit.','Impact frame':'changes the picture at the hit. Hitstop stops the motion.'}},
'Impact frame':{
 is:'For a frame or two at the moment of contact, the whole picture flips to a stark drawing of the hit.',
 when:'Save it for the biggest hits. On every punch it becomes noise, and rapid flashing can harm people with photosensitive epilepsy.',
 prompt:'Add impact frames for heavy hits only. For 2 frames at 60 fps, draw the fighters as flat silhouettes on a plain high-contrast background with lines bursting from the contact point. Allow at most one every 0.5 s and add a setting that turns flashes off.',
 versus:{'Hitstop':'stops the motion but leaves the picture alone. They are often used together.'}},
'Screen shake':{
 is:'The whole view jolts for a moment, so something big feels like it shook the world.',
 when:'Use a brief shake for heavy impacts. Sustained shake can hide targets and make people feel sick.',
 prompt:'Add screen shake driven by a trauma value from 0 to 1. Hits add 0.2 to 0.6. Trauma falls by 1.5 per second. Shake strength is trauma squared, using smooth noise, up to 2% of screen width and 2 degrees of roll. Add a shake strength setting from 0 to 100%.',
 versus:{'Hitstop':'freezes the action. Screen shake moves the view.'}},
'Air control':{
 is:'You can steer while you are in the air, instead of being locked to the jump you started.',
 when:'Helps players fix a bad jump. Too much makes jumps feel weightless and removes the commitment.',
 prompt:'Add air control. Let left and right input change horizontal speed in the air with 60% of ground acceleration and the same top speed. With no input, slow down at 20% of ground friction so jumps keep their momentum.',
 versus:{'Momentum preservation':'keeps the speed you already had. Air control lets you change it.'}},
'Fast fall':{
 is:'Hold down in the air to drop much faster and get back to the ground sooner.',
 when:'Great for quick platformers and fighters. In a slow, floaty game it can feel out of place.',
 prompt:'Add fast fall. When the player holds down and is at or past the top of a jump, multiply gravity by 2 and raise the maximum fall speed by 50%. Stop on landing. Add a small streak effect so the change is visible.',
 versus:{'Apex hang / gravity modulation':'changes gravity by itself. Fast fall is the player’s choice.'}},
'Ledge forgiveness':{
 is:'Miss a platform by a tiny bit, and the game lifts you onto it instead of letting you fall.',
 when:'Use it when a jump looks like it landed but the collision box says no. Too big a lift looks like teleporting.',
 prompt:'Add ledge forgiveness. When the player hits the side of a platform while moving toward it, and their feet are at most 6 px (or 10% of character height) below the top, move them up onto it over 0.05 s and keep their horizontal speed. First check that there is room to stand.',
 versus:{'Coyote time':'helps when you leave a ledge. Ledge forgiveness helps when you reach one.','Corner correction':'nudges you around a corner above your head.'}},
'Corner correction':{
 is:'Bump the edge of a ceiling while jumping, and the game slides you around it instead of stopping the jump.',
 when:'Use it where platforms sit close together. A large nudge can push players somewhere they didn’t aim.',
 prompt:'Add corner correction. When the player’s head hits a ceiling corner while rising and the overlap is at most 4 px (or 15% of character width), shift them sideways until clear and keep their upward speed. Otherwise stop the jump as normal.',
 versus:{'Ledge forgiveness':'lifts your feet over an edge below you.'}},
'Step-up / step offset':{
 is:'The character walks straight up small steps and kerbs without needing to jump.',
 when:'Needed in almost any game with stairs or rough ground. Set it too high and players climb walls you meant as barriers.',
 prompt:'Add step-up. When grounded movement is blocked by something at most 0.3 m tall (or 20% of character height), check for headroom and a walkable top, then move the character onto it. Smooth the visual model and camera over 0.1 s so stairs don’t jitter.',
 versus:{'Slope handling':'deals with ramps. Step-up deals with sharp edges.'}},
'Slope handling':{
 is:'The rules for ramps: which ones you can walk up, and how you stay stuck to the ground going down.',
 when:'Needed as soon as the ground isn’t flat. Without it, characters bounce down ramps or creep while standing still.',
 prompt:'Add slope handling. Let the player walk on slopes up to 45 degrees at normal speed by moving along the surface. Snap to the ground when walking downhill, within 0.3 m. Don’t slide while standing still. Slide down anything steeper.',
 versus:{'Step-up / step offset':'handles sharp edges such as stairs.'}},
'Variable jump height':{
 is:'Tap jump for a small hop, hold it for a full jump.',
 when:'Fits most platformers. Skip it when every jump should cover the same distance.',
 prompt:'Add variable jump height. If the player lets go of jump while still rising, multiply upward speed by 0.5 once. Holding the button gives the full height.',
 versus:{'Apex hang / gravity modulation':'changes how long you float at the top, not how high you go.'}},
'Apex hang / gravity modulation':{
 is:'Gravity eases off at the top of a jump, giving you a moment to aim, then pulls harder on the way down.',
 when:'Makes jumps easier to steer and snappier to land. Too much hang feels like the moon.',
 prompt:'Shape gravity during jumps. Near the top, while vertical speed is under 10% of jump speed and jump is held, use 0.5x gravity. While falling, use 1.6x gravity with a capped fall speed.',
 versus:{'Fast fall':'only happens when the player asks for it.','Variable jump height':'changes how high the jump goes.'}},
'Acceleration curves':{
 is:'How quickly a character goes from standing still to full speed.',
 when:'Short feels sharp, long feels heavy. Match it to what the character is.',
 prompt:'Give the player an acceleration curve. Reach top speed in 0.1 s on the ground, starting fast and easing in. Turn around twice as quickly as starting from rest. Put the time and curve somewhere easy to tune.',
 versus:{'Deceleration / friction curves':'covers the other half: how you stop.'}},
'Deceleration / friction curves':{
 is:'How quickly a character stops after you let go of the controls.',
 when:'A short stop helps precise platforming. A long one suits ice, vehicles and heavy bodies.',
 prompt:'Give the player a deceleration curve. Stop from top speed in 0.08 s on normal ground when there is no input. Let each surface scale it, for example 0.2x friction on ice.',
 versus:{'Acceleration curves':'covers how you get up to speed.'}},
'Momentum preservation':{
 is:'Speed you have earned carries over into your next move instead of being thrown away.',
 when:'Rewards skill in movement games. In tight spaces it can make the character hard to place.',
 prompt:'Preserve momentum. When the player is above normal top speed from a dash, slope or launch, don’t clamp them. Bring the extra speed down over 0.5 s on the ground and barely at all in the air. Carry horizontal speed into jumps.',
 versus:{'Air control':'lets you change direction in the air.'}},
'Animation cancelling':{
 is:'You can cut one move short by starting another, instead of waiting for it to finish.',
 when:'Makes combat quick and expressive. If everything cancels, no move has a cost.',
 prompt:'Add animation cancelling. Give each attack a cancel window that opens after its active frames. During the window, dodge and jump can interrupt it, and another attack can only follow after a hit. Store the windows as data per move.',
 versus:{'Input buffering':'waits for the move to end, then acts.'}},
'Camera look-ahead':{
 is:'The camera shifts in the direction you are moving, so you see more of what’s coming.',
 when:'Helps in fast side-scrollers. If you turn often, it can swing back and forth.',
 prompt:'Add camera look-ahead. Shift the camera target up to 15% of the screen width in the movement direction, easing over 0.4 s. Wait 0.15 s after a change of direction before moving to the other side.',
 versus:{'Camera damping / smoothing':'makes the camera trail behind. Look-ahead puts it in front.'}},
'Camera damping / smoothing':{
 is:'The camera glides after the player instead of copying every tiny movement.',
 when:'Hides jitter and feels calm. Too slow, and the player runs off the screen.',
 prompt:'Smooth the follow camera with a critically damped spring and a 0.15 s smoothing time, independent of frame rate. Add a small dead zone of 5% of the screen, and never let the player leave the middle 60%.',
 versus:{'Camera look-ahead':'moves in front of the player on purpose.'}},
'Easing curves':{
 is:'Movement that speeds up or slows down along the way, instead of going at one flat speed.',
 when:'Use it for menus, cameras and moving props. Slow starts on player controls feel like lag.',
 prompt:'Add shared easing functions and use them for UI and camera moves. Things that arrive use ease-out cubic over 0.2 s. Things that leave use ease-in over 0.15 s. Keep direct player movement out of this.',
 versus:{'Acceleration curves':'does this for the player’s own speed, in response to input.'}},
'Animation principles (anticipation, follow-through, overshoot)':{
 is:'Wind up before a move, stretch into it, and wobble to a stop after, so movement looks alive.',
 when:'Use them on nearly everything that moves. Keep wind-ups short on player actions, or controls feel slow.',
 prompt:'Apply animation principles to the player’s jump, visuals only. Squash to 80% height for 0.05 s at takeoff, stretch to 115% while rising, squash to 75% on landing, then overshoot once and settle within 0.2 s. Don’t delay the jump or change the collision shape.',
 versus:{'Juice':'is all the extra feedback together, including sound and particles.'}},
'Squash & stretch':{
 is:'A shape flattens when it lands and stretches when it moves fast, so it feels soft and alive.',
 when:'Great for cartoon characters and bouncy things. It makes hard materials look like rubber.',
 prompt:'Add squash and stretch to the character sprite. Flatten to 75% height on landing and stretch to 115% at high vertical speed. Widen or narrow to keep the same area, return within 0.15 s, and leave the collision shape alone.',
 versus:{'Follow-through':'is about parts that keep moving after the body stops.'}},
'Anticipation':{
 is:'A small wind-up before a move, which tells you what is about to happen.',
 when:'Essential for enemy attacks. On player actions keep it very short, because it delays the result.',
 prompt:'Add anticipation to enemy attacks. Pull back in the opposite direction for 0.4 s before a heavy attack and 0.2 s before a light one, with a clear pose and sound. For the player, show the wind-up without delaying the action.',
 versus:{'Follow-through':'comes after the move.','Readability / telegraphing':'is the goal. Anticipation is one way to reach it.'}},
'Follow-through':{
 is:'Loose parts such as hair, tails and weapons keep moving for a moment after the body stops.',
 when:'Adds life and weight. If it is long, make sure it doesn’t stop the player from acting.',
 prompt:'Add follow-through to the character’s loose parts, such as tail, cape and weapon. Drive them with damped springs that lag about 0.1 s and settle in 0.4 s. Visual only: the player can act straight away.',
 versus:{'Anticipation':'comes before the move.'}},
'Juice':{
 is:'All the extra feedback that makes a simple action feel great: pops, shakes, sounds and sparks.',
 when:'Add it once the action itself works. It can’t save a dull action, and too much hides what matters.',
 prompt:'Add juice to the main action. On success, play a sound with slight pitch variation, burst 8 to 12 particles, scale the target to 115% and back over 0.15 s, and add a light screen shake. Make each part switchable so I can compare.',
 versus:{'Feedback layering (sound + visual + haptic)':'is about lining up the senses. Juice is the whole pile.'}},
'Feedback layering (sound + visual + haptic)':{
 is:'One event speaks to several senses at once: you see it, hear it and feel it in the same instant.',
 when:'Use it for events that matter. If every event uses every layer, nothing stands out.',
 prompt:'Layer feedback for hits, damage and pickups. Fire one event that starts the visual, sound and vibration on the same frame. Give each event a strength from light to heavy that scales all three, and let players turn off each layer.',
 versus:{'Juice':'is the wider idea of adding lots of feedback.'}},
'Haptics / rumble':{
 is:'The controller shakes in your hands to match what happens on screen.',
 when:'Good for hits, engines and landings. Constant rumble goes numb and drains the battery.',
 prompt:'Add controller rumble. Light hit: weak motor at 30% for 0.08 s. Heavy hit: strong motor at 70% for 0.15 s. Fade out rather than cutting off, let the strongest request win, stop when paused, and add a strength setting.',
 versus:{'Adaptive triggers':'push back against your finger instead of shaking.'}},
'Adaptive triggers':{
 is:'The controller’s triggers push back, so drawing a bow feels stiffer than pressing a button.',
 when:'Works for bows, brakes and guns, on controllers that support it. It tires fingers if overused.',
 prompt:'Add adaptive trigger effects for controllers that support them. Bow: resistance grows with the draw. Gun: a firm click at half travel. Do nothing on other controllers, reset when the weapon changes or the game pauses, and add an off setting.',
 versus:{'Haptics / rumble':'shakes the whole controller.'}},
'Responsive controls':{
 is:'The character reacts the instant you press, so it feels like an extension of your hand.',
 when:'Almost always. Heavy characters can move slowly, but should still show at once that they heard you.',
 prompt:'Make the controls responsive. Read input every frame, start a visible reaction within 1 frame of the press, and let movement interrupt recovery and idle animations. Measure the delay from press to first visible change and report it before and after.',
 versus:{'Input buffering':'is one of the tools that gets you there.'}},
'Aim assist / magnetism':{
 is:'The game quietly helps your aim, by slowing or pulling the crosshair near a target.',
 when:'Mostly for thumbsticks. Strong assist feels like the game is playing for you, and mouse players rarely want it.',
 prompt:'Add aim assist for gamepads only. Within 3 degrees of a visible target, cut look speed to 60%. While the player is moving or aiming, follow the target at up to 30% of its angular speed. Never aim through walls, and add a strength setting.',
 versus:{'Input dead zones / response curves':'shapes the stick itself, whatever you are aiming at.'}},
'Input dead zones / response curves':{
 is:'Ignore tiny stick wobbles, then decide how strongly the rest of the push counts.',
 when:'Every game with thumbsticks needs it. Too large a dead zone makes small aim changes impossible.',
 prompt:'Add stick processing. Use a radial dead zone of 0.15 and an outer limit of 0.95, and rescale what’s left to 0 to 1 so there is no jump. Apply a power curve of 1.5 for looking and 1.0 for moving. Make the dead zones adjustable.',
 versus:{'Turn rate / sensitivity curves':'sets how fast the view turns for a given push.'}},
'Turn rate / sensitivity curves':{
 is:'How fast the view turns for a given push, often slow for small pushes and quick for big ones.',
 when:'Needed for stick aiming. Don’t bend mouse movement unless the player asks for it.',
 prompt:'Add look sensitivity for gamepad. Turn at up to 180 degrees per second sideways and 120 up and down. After 0.2 s at full push, speed up to 270 over 0.3 s. Keep mouse input linear, with separate settings.',
 versus:{'Input dead zones / response curves':'cleans up the stick signal first.'}},
'Readability / telegraphing':{
 is:'You can tell what is about to happen in time to do something about it.',
 when:'Needed whenever the game can hurt you. Too much warning takes the tension away.',
 prompt:'Telegraph enemy attacks. Give each attack its own pose, sound and ground marker, shown at least 0.4 s before it can hit, and longer for heavier attacks. The marker must match the real hit area, and must not rely on colour alone.',
 versus:{'Anticipation':'is the wind-up animation, one of the ways to do it.'}},
'Weight / heft':{
 is:'Things feel as heavy as they look, from how they start, land and push other things.',
 when:'Use it for big weapons, large characters and vehicles. Get it from motion and impact before slowing the controls.',
 prompt:'Make the heavy weapon feel heavy. Use a 0.25 s wind-up, a fast swing, 0.1 s of hitstop and a 0.35 s recovery. Add a low impact sound, a small camera kick and dust. Keep input reading immediate and buffer the next attack.',
 versus:{'Hitstop':'is one of the tricks that creates weight.'}},
'Inverse kinematics (IK) / foot planting':{
 is:'The legs bend to reach the ground, so feet rest on stairs and slopes instead of floating.',
 when:'Worth it when the camera sees feet on uneven ground. Skip it for distant or tiny characters.',
 prompt:'Add foot IK. Cast a ray down from each foot, place it on the surface within 0.4 m and turn it to match the slope. Lower the hips to suit the lowest foot. Blend over 0.1 s, only for the planted foot, and turn it off in the air.',
 versus:{'Procedural animation':'is the wider idea of making movement with code.'}},
'Procedural animation':{
 is:'Movement worked out by code as it happens, instead of played back from a recording.',
 when:'Great for spiders, tails and things that react to the world. Hand-made clips are better for acting.',
 prompt:'Add procedural walking to the many-legged enemy. When a foot is more than 0.5 m from its rest point, step it there over 0.15 s along an arc. Move opposite groups of legs in turn and set body height from the average foot height.',
 versus:{'Inverse kinematics (IK) / foot planting':'only solves how a limb reaches a point.'}},
'Ragdoll / active ragdoll':{
 is:'A body goes limp and tumbles with physics. An active one also tries to keep its balance.',
 when:'Good for knockouts and falls. Results are unpredictable, so don’t rely on them for exact gameplay.',
 prompt:'Add ragdolls on death. Switch from animation to physics while keeping each bone’s current speed, apply the hit force to the struck bone, and set joint limits. After 5 s, or once still, freeze the body. Allow at most 8 at once.',
 versus:{'Procedural animation':'moves on purpose. A plain ragdoll just falls.'}},
'Vignette':{
 is:'The edges of the picture get darker, which draws your eye to the middle.',
 when:'Draw attention inward. A strong vignette can hide threats at the edge of the screen.',
 prompt:'Add a vignette after tone mapping. Darken the corners by 25%, starting 60% of the way out from the centre with a soft falloff. Leave the centre and the HUD untouched, and add a setting to turn it off.',
 versus:{'Bloom':'adds light around bright spots.'}},
'Bloom':{
 is:'Bright things glow, spilling soft light onto the pixels around them.',
 when:'Use it to suggest intense light. Too much washes out detail.',
 prompt:'Add bloom. Take only pixels brighter than 1.0 in HDR, blur them over 5 half-size steps, and add them back before tone mapping at 5% strength. The bright source itself should keep its size.',
 versus:{'Lens flare':'makes streaks and spots away from the light.'}},
}
