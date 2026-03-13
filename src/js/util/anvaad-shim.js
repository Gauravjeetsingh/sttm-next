// Server-side shim for anvaad-js (its UMD bundle references `self` which doesn't exist in Node.js)
module.exports = {
  unicode: (s) => s,
  ascii: (s) => s,
  translit: (s) => s,
  firstLetters: (s) => s,
  mainLetters: (s) => s,
  alphabetize: (arr) => arr,
};
