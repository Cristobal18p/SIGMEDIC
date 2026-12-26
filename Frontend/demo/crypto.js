export default {
  randomInt: (max) => crypto.getRandomValues(new Uint32Array(1))[0] % max,
};
