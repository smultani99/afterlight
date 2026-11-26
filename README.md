# Afterlight

Afterlight is a personal website by **eren2k4**. A rocket launch cuts to a night street and a reflection. The reflection leads to an interactive orb that opens work, stills, and an introduction.

## Run locally

No dependencies or build step are required. Serve the repository root over HTTP so the browser can load its JavaScript modules.

```sh
python3 -m http.server 3000
```

Open [localhost:3000](http://localhost:3000/).

## Explore

- Scroll through the opening or use the scrubber and shot buttons to move to a frame.
- Drag the orb sideways to rotate it. Use the rotate button to turn to the next point without dragging.
- Select a point on the orb or use the Builds, Stills, and About buttons. Stills returns to the last frame you were viewing.
- Escape closes a detail panel. Reduced-motion settings disable smooth scrolling and the continuous camera push.

## Edit the site

| File | What to change |
| --- | --- |
| `index.html` | Intro, social links, and the detail panels |
| `app.js` | Shot captions, transition timing, and chapter navigation |
| `orb.js` | Orb geometry, projected destinations, and drag behavior |
| `style.css` | Typography, colors, imagery framing, and responsive layout |
| `assets/` | Resized WebP copies of the photographs listed below |

Appointment Helper has a project entry under Builds. To connect the project, update the `builds-content` template in `index.html` with its repository URL, a brief description, and a demo link if one is available.

## Photo credits

| Shot | Photographer and source | License |
| --- | --- | --- |
| Launch | NASA / Cory S. Huston, [Blue Ghost Mission 1 launch streak](https://commons.wikimedia.org/wiki/File:CLPS_Firefly_Blue_Ghost_Mission_1_Launch_Streak_(KSC-20250115-PH-CSH01_0001).jpg) | U.S. public domain, as documented on Wikimedia Commons |
| Street | Tom (@tom1tk), [Rainy street in Cambridge](https://unsplash.com/photos/a-wet-street-at-night-with-street-lights-W2_OWzZheiw) | [Unsplash License](https://unsplash.com/license) |
| Reflection | Ghessyka Schmidt (@kahschmidt), [A group of lights sitting on top of a puddle of water](https://unsplash.com/photos/a-group-of-lights-sitting-on-top-of-a-puddle-of-water-Fua27r9z5Ng) | [Unsplash License](https://unsplash.com/license) |

The photos are resized and reframed in the browser. The orb is drawn from geometry and gradients in Canvas 2D.
