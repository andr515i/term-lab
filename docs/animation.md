# What should a Term Lab animation teach?

Guide for [the Coyote time comparison](https://github.com/andr515i/term-lab/issues/1). After one loop, can you point to the input and explain what happened with and without the feature?

## Explain it without sentences

On a tile, one watch should be enough. Put the key on the character at the moment it is pressed. Yellow means pressed, mint means the game is holding on to it, and a grey crossed-out key was ignored. Where timing is the point, add the frame counter with one-word marks. Save sentences for the term page. When the rule changes where something ends up, show a pale ghost doing what would have happened without it, with a trail. When the rule changes how the picture looks, switch it on partway and label it Without, then With.

When a term is felt or heard, draw the thing that makes it: the controller in your hands, its trigger, or a speaker. Put it beside the event that sets it off, and let both react at the same instant. (A guess, not tried yet.)

When the term is a fault, such as ghosting, With shows the fault and Without shows the clean picture. The sentence says that it is a fault, and the prompt fixes it.

## Explain first, then draw, then test it on someone new

The first DDGI animation showed the result and skipped the explaining. Nobody noticed, because whoever makes a scene already knows the answer.

1. **Write the steps first.** Explain the term the way you would in a chat, before you draw. What goes wrong without it? What is the trick? How does the trick reach what you see? What happens when something changes? Leave out questions that don't fit the term. For DDGI: the lamp only lights one wall, one ball looks around and remembers, the floor asks the nearest balls, the room glows, the lamp changes and the glow follows.
2. **Give every step its own moment.** Show one example of the trick before showing it everywhere. A step you can only find in the text is missing. If 4.8 seconds is too short, give the scene a longer `loop`.
3. **Check that Without is true.** Draw what a game really looks like without the feature, not a broken picture.
4. **Test it on someone new.** `tools/blind.js` makes pictures of the term page without its name or sentences. Give only the picture to a fresh Sonnet, and ask it to tell what happens and why, and what is unclear. Don't tell it the term or the steps. Then let it read the text file and name every sentence that uses something not explained.
5. **Compare with your steps.** If it misses one, or gets the reason wrong, change the page and use another fresh helper. After two failed tries, stop and ask the learner.
6. **Write down the result** in `tools/watched.json`, under the full name of the term: the `fingerprint` that `blind.js` prints, your `steps`, and what the helper `told` back, misses included. `tools/check.js` fails for a changed term without it, and again when the term changes afterwards.

A helper knows more than the learner, so this only catches the bad ones. The real test is still the learner explaining it back.

## Start with the difference

Before drawing, finish this sentence. “When ___ happens, watch ___ because ___.” For coyote time, when the fox presses jump in midair, watch its feet because a short grace period can still turn a fall into a jump.

1. **Change one rule.** Reuse the same input, route, speed, camera and framing. Both foxes should reach the same pixel at the same instant. If one jumps higher or runs faster, the learner has another explanation for the result.
2. **Give the eye a target.** Put the cue near the action without covering it. Keep the ledge, feet and gap clear of scenery and text. A bright spark that appears on only one side can accidentally teach “spark” instead of “freeze.”
3. **Show the cause before the payoff.** Establish the run, mark the instant the feet leave the ledge, show the press, then hold the landing or fall. Give the outcome enough time to read before the loop resets.
4. **Keep the clock honest.** Slow both panels together. Label game time separately from playback speed. Derive the pose, caption, input marker and result from the same clock. A scrub back to any instant should reproduce the same picture.
5. **Show one fixed example.** For timing terms, number the frames relative to the event. In [the reference](https://topgamedevelopmentcompany.com/glossary/coyote-time/), the character leaves the ledge on frame 0 and presses jump on frame 4. Mark the six grace frames only on the With side. Show whether each press counted.
6. **Make the difference inspectable.** Pause, replay, slow down or scrub the same example one frame at a time. Leave a useful still when motion is reduced. Use words and position as well as color. Keep the explanation available outside the canvas.

## Choose the comparison that fits

| Term | Hold fixed | Look here | Test the idea |
| --- | --- | --- | --- |
| Coyote time | One late press, identical jump physics | The feet after leaving the ledge | Which fox jumps on frame 4? |
| Jump buffering | One early press, identical fall | The first grounded frame | Would the same press work if the fall lasted longer? |
| Hitstop | Impact pose, flash and final distance | The gap between fighters right after contact | Does a longer freeze increase knockback? |
| Bloom | Bright core, background and exposure | Pixels just outside the light | Does the core get bigger or does light spill around it? |
| Frame pacing | Same route, duration and frame count | Distance traveled between displayed frames | Can identical average frame rates feel different? |

Keep the With and Without views synchronized. For a subtle surface effect, show the same surface under identical lighting. For an invisible process, add a timeline or diagram tied to the action. If motion adds no evidence, use a pair of stills.

## Before adding a lesson

- Hide the title. Can you point to the difference and say when it starts? If the caption is doing all the work, change the scene.
- Pause just before, at and just after the event. Check the boundary on both sides. Verify the numbers against the example and the suggested implementation.
- Check the small catalog tile, a narrow phone and a desktop. Try the controls by keyboard and with reduced motion. Check that the labels still fit and the subject stays visible.
- Check that the input timing distinguishes neighboring terms. For coyote time the press is **after leaving**. For jump buffering it is **before landing**.

## Checking your work

- `tools/sheet.sh` draws scenes at several moments, without and with. Look at the picture before showing the learner. Without names it draws everything in `changed`.
- `tools/check.js` hovers every tile and opens every term page in Chrome, at desktop and phone width. It runs its parts side by side.
- On a tile, keep the top right corner clear for the hover label, the top left for With or Without, and the bottom for the frame counter when a term has one.
- Effects on the finished picture go through `develop` in `scenes.js`. Make them stronger than a real game would, so they show on a small tile. The prompt keeps normal values.
- When an effect has no visible event of its own, set `plainFirst`, so the tile starts without it.
- For light, `lightUp` lights a painted scene spot by spot, `glaze` does it to one thing on see-through ground, `bounced` gives the light that comes back from a lit patch, and `ray` draws an arrow that grows. Wrap a part that never moves in `still`, so it is painted only once.
