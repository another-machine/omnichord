import { readImage } from "./cartridge.js";

/**
 * The presets that ship with the instrument, and the sheet they are picked
 * from.
 *
 * Each PNG is a stegassette carrying its own `omnichord.json` — the same file
 * a save writes, so a preset and a setup you made are the same kind of thing.
 * Nothing here restates a preset's chords, voices, tempo or theme: the picture
 * is the only copy of those, and it is read when you tap it.
 *
 * A preset is a palette and a sound, not a transcription. The names say what
 * each one was chosen to sit under.
 *
 * They come from the `omnichord` job in another-machine/stegassette-jobs,
 * which encodes the settings into a screenshot of the instrument holding them.
 * To change one: load it, edit it, save the image, and put it back through
 * that job. To add one: drop the PNG in `presets/` and give it a line below.
 */
export const PRESETS = [
  { name: "pyramid song", url: url("01-pyramid-song") },
  { name: "the moldau", url: url("02-the-moldau") },
  { name: "raindrop", url: url("03-raindrop") },
  { name: "suzanne", url: url("04-suzanne") },
  { name: "right place", url: url("05-right-place") },
  { name: "music for 18", url: url("06-music-for-18") },
  { name: "so what", url: url("07-so-what") },
  { name: "giant steps", url: url("08-giant-steps") },
  { name: "gymnopedie", url: url("09-gymnopedie") },
  { name: "roygbiv", url: url("10-roygbiv") },
  { name: "sinnerman", url: url("11-sinnerman") },
  { name: "spiegel im spiegel", url: url("12-spiegel-im-spiegel") },
];

/**
 * Resolved against this module rather than against the page, so the list keeps
 * working from a sub-path and does not depend on where the document lives.
 */
function url(slug) {
  return new URL(`./presets/${slug}.png`, import.meta.url).href;
}

/**
 * The sheet. A full-screen overlay of every preset, picture and name.
 *
 * Tapping a picture reads that picture — the one on screen, not a second copy
 * fetched for the purpose — so what you get is the thing you pointed at. They
 * are same-origin, which is what keeps the canvas clean enough to read from.
 *
 * `onParams` gets the decoded settings. A picture that cannot be read says so
 * on its own tile and leaves the sheet up, rather than dismissing as though
 * something had happened.
 */
export function openPresets(onParams) {
  const wrapper = document.createElement("div");
  wrapper.id = "presets-overlay";

  const grid = document.createElement("div");
  grid.className = "grid";

  PRESETS.forEach((preset) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "preset";

    const image = document.createElement("img");
    image.src = preset.url;
    image.alt = preset.name;
    // Twelve pictures decoded on the frame the sheet opens would be a stall
    // where the point is that it comes up.
    image.decoding = "async";
    // Settled when the picture is here, either way. A tap that lands before
    // then waits for it rather than reporting a picture it has not seen yet.
    const arrived = new Promise((resolve) => {
      if (image.complete) return resolve();
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", resolve, { once: true });
    });

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = preset.name;

    tile.append(image, name);
    tile.addEventListener("click", async (event) => {
      event.stopPropagation();
      await arrived;
      const params = image.naturalWidth ? await readImage(image) : null;
      if (!params) {
        name.textContent = "unreadable";
        return;
      }
      wrapper.remove();
      onParams(params);
    });
    grid.appendChild(tile);
  });

  const close = document.createElement("button");
  close.type = "button";
  close.className = "done";
  close.textContent = "close";

  const hint = document.createElement("p");
  hint.textContent = "tap a preset to load it · tap outside to dismiss";

  // A column inside the scroller rather than the scroller itself. Centring a
  // flex container that also scrolls puts the first row above its own top with
  // no way back to it; a full-height child centres its contents and grows past
  // that height when there are more presets than fit.
  const sheet = document.createElement("div");
  sheet.className = "sheet";
  sheet.append(grid, hint, close);
  wrapper.append(sheet);
  // The backdrop dismisses, the same way the save overlay does. The tiles stop
  // their own clicks, so only a press on the surround gets here.
  wrapper.addEventListener("click", () => wrapper.remove());
  document.body.appendChild(wrapper);
  return wrapper;
}
