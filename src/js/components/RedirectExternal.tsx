import React, { useEffect } from 'react';
import { TEXTS } from '../constants';
import { pageView } from '../util/analytics';

interface RedirectExternalProps {
  to: string;
  name: string;
}

const RedirectExternal: React.FC<RedirectExternalProps> = ({ to, name }) => {
  useEffect(() => {
    pageView(to);
    location.href = to;
  }, [to]);

  return (
    <div className="error-message">
      <div>
        <h3>
          {TEXTS.REDIRECTING} <a href={to}>{name}</a>.
        </h3>
        <section>
          {TEXTS.REDIRECTING_DESCRIPTION}{' '}
          <code style={{ wordBreak: 'break-word' }}>{to}</code>.
        </section>
      </div>
    </div>
  );
};

export default RedirectExternal;
