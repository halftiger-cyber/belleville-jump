// The playable characters. `look` drives the pixel-art sprite (see src/art/kids.js).
// `portraitImage` (optional) is a ready-made pixel portrait (used online; the photos stay private).
// `photo` (optional, local only) is turned into a pixel-art portrait for the select screen;
// `crop` picks the face area as fractions of the photo: { x, y, w, h } (0..1).
// `portrait` tweaks the conversion, e.g. { gamma: 0.8 } to brighten a face in shade.
// Both looks are based on their photos: matching cream flower-girl dresses with a
// blue-and-pink print, flutter sleeves and lace trim.
const DRESS = {
  topStyle: 'floral',
  top: '#f3ecdc',
  pattern: ['#7f9ccb', '#c4878a'],
  trim: '#ffffff',
  topStripes: null,
  bottomStyle: 'dress',
  bottom: '#f3ecdc',
};

export const CHARACTERS = [
  {
    key: 'amelie',
    name: 'Amelie',
    portraitImage: 'portraits/amelie.png',
    photo: 'photos/amelie.JPG',
    crop: { x: 0.41, y: 0.155, w: 0.42, h: 0.315 },
    portrait: { gamma: 0.92 },
    look: {
      ...DRESS,
      hairStyle: 'long',          // long, dark-blonde, worn down
      hair: '#a8834f',
      hairLight: '#c9a66b',
      skin: '#f3cdb0',
      cheeks: '#eb9a8f',
      eyes: '#4a2f1f',            // brown eyes
      legs: '#f3cdb0',
      shoes: '#c7a07a',
      accessory: 'pinkStrand',    // the pink strand in her hair
      accessoryColor: '#f27bb6',
    },
  },
  {
    key: 'florence',
    name: 'Florence',
    portraitImage: 'portraits/florence.png',
    photo: 'photos/florence.JPG',
    crop: { x: 0.39, y: 0.04, w: 0.44, h: 0.33 },
    portrait: { gamma: 0.72 }, // her face is in shade in the photo, so brighten it
    look: {
      ...DRESS,
      hairStyle: 'wavy',          // lighter, shoulder-length wavy blonde
      hair: '#e3c88f',
      hairLight: '#f6e7bf',
      skin: '#f6d3bd',
      cheeks: '#f0998f',
      eyes: '#5b4636',
      legs: '#f6d3bd',
      shoes: '#e9e1d0',
      accessory: null,
      accessoryColor: null,
    },
  },
];

export const getCharacter = (key) => CHARACTERS.find((c) => c.key === key) || CHARACTERS[0];
