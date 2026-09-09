import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toNavURL, dateMath } from '../util';
import Chevron from './Icons/Chevron';
import Hour24 from './Icons/Hour24';

interface FootNavProps {
  info: { source?: { sourceId?: string } };
  type: string;
  nav: { next?: string | number; previous?: string | number; [key: string]: unknown };
}

const FootNav = ({ info, type, nav }: FootNavProps) => {
  const router = useRouter();
  const link = toNavURL({ info, type });
  const isHukamnama = type === 'hukamnama';
  const isSync = type === 'sync';

  const goToNextAng = () => {
    router.push(link + (nav.next ?? ''));
  };

  return (
    <div className={`pagination pagination-${type}`}>
      {/* Previous navigation */}
      {nav.previous ? (
        <div className="shabad-nav left">
          <Link href={link + nav.previous}>
            {isHukamnama ? (
              <Hour24 direction="previous" />
            ) : (
              <Chevron direction={Chevron.DIRECTIONS.LEFT} />
            )}
            <span>
              {isHukamnama
                ? dateMath.expand(String(nav.previous), false)
                : 'Previous'}
            </span>
          </Link>
        </div>
      ) : !isSync ? (
        <div className="shabad-nav left disabled-nav">
          <a>
            {isHukamnama ? (
              <Hour24 direction="previous" />
            ) : (
              <Chevron direction={Chevron.DIRECTIONS.LEFT} />
            )}
            <span>{isHukamnama ? '' : 'Previous'}</span>
          </a>
        </div>
      ) : (
        ''
      )}

      {/* Next navigation */}
      {nav.next ? (
        <div className="shabad-nav right">
          <a role="button" aria-label="next" onClick={goToNextAng}>
            <span>
              {isHukamnama ? dateMath.expand(String(nav.next), false) : 'Next'}
            </span>
            {isHukamnama ? (
              <Hour24 direction="Next" />
            ) : (
              <Chevron direction={Chevron.DIRECTIONS.RIGHT} />
            )}
          </a>
        </div>
      ) : !isSync ? (
        <div className="shabad-nav right disabled-nav">
          <a>
            <span>{isHukamnama ? '' : 'Next'}</span>
            {isHukamnama ? (
              <Hour24 direction="next" />
            ) : (
              <Chevron direction={Chevron.DIRECTIONS.RIGHT} />
            )}
          </a>
        </div>
      ) : (
        ''
      )}
    </div>
  );
};

export default FootNav;
