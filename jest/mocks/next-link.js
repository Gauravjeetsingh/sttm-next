const React = require('react');

const Link = React.forwardRef(({ href, children, ...rest }, ref) => {
  return React.createElement('a', { href, ref, ...rest }, children);
});

Link.displayName = 'NextLink';
module.exports = Link;
module.exports.default = Link;
