const path = require('path');

// Self-contained babel transform for Jest (previously sourced from the now
// removed webpack.config.js / babel.config.webpack.js). Targets a modern
// engine since this only runs the unit tests, and resolves the `@` alias the
// same way next.config.js does.
const presets = [
  ['@babel/preset-env', { targets: { browsers: ['chrome 70'] } }],
  '@babel/typescript',
  '@babel/preset-react',
];

const plugins = [
  '@babel/plugin-syntax-dynamic-import',
  '@babel/plugin-transform-object-rest-spread',
  '@babel/plugin-transform-class-properties',
  '@babel/transform-runtime',
];

module.exports = require('babel-jest').createTransformer({
  presets,
  plugins: [
    ...plugins,
    [
      'module-resolver',
      {
        root: ['./src'],
        alias: {
          '@': path.resolve(__dirname, '..', 'src', 'js'),
        },
      },
    ],
  ],
});
