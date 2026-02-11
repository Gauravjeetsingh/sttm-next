import React from 'react';

interface DoodleProps {
  href?: string;
  src?: string;
}

const Doodle: React.FC<DoodleProps> = ({ href, src }) => (
  <a
    className="doodle"
    href={href}
    target="_blank"
    rel="noopener noreferrer"
  >
    <img src={`/assets/images/doodles/${src}`} alt="doodle" />
  </a>
);

export default Doodle;
