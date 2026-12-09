---
name: cinematic-motion
description: Choreograph the workstation, display states, and HTML transitions in THE SETUP.
---

## Scene timing

Use the native scroll position and the chapter anchors as the source of truth. The story controller publishes a normalized blend between two scene poses. Camera framing, the display pages, lighting, and readable HTML share that progress. Each chapter has a stationary reading pose. Compact layouts use inline camera views and reduced motion uses direct changes between poses.

The frozen Fuji intro supplies its existing exit callback. The receiving scene opens on the center monitor's glass and pulls back over roughly 760 ms on wide screens or 600 ms on compact screens. The center display illuminates before the side displays. A late scene enters at the current resting pose. A visitor who scrolls during the reveal can move straight into the current chapter.

The résumé brings the left display forward. Selected Work takes the camera from the left monitor to the center and then right. The Skills shot drops to the hardware, Competition Results warms the room around the center display, and Contact pulls back to the full workstation.

## Movement and interaction

Use small movements to give the room depth. The coffee steam curls upward, the liquid catches ripples, and the PC fan and its indicator move subtly. The desk lighting control changes both the lamp and the wall wash. The project controls update the actual monitor graphics. HTML provides equivalent access to every action and readout.

Keep R3F in demand mode. Scroll, entry, settings, and demo changes invalidate the scene. Ambient frames are scheduled only when a relevant shot is visible. Respect the device's reduced-motion preference, the visitor's Pause motion setting, and page visibility. Keep CSS transitions short, allow the visitor to navigate immediately, and preserve the keyboard reading order.
