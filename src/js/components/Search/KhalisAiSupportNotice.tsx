import React from 'react';

import type { SupportResources } from '@/util/khalis-ai-api';

interface KhalisAiSupportNoticeProps {
  support: SupportResources;
}

// Shown above a turn's answer when the safety check read the question as a
// crisis (see the 'support_resources' event). The answer still arrives; this
// makes sure the reader sees where to get help first, with the contact links
// usable directly (tel:/sms: open the phone's dialler and messages).
export const KhalisAiSupportNotice: React.FC<KhalisAiSupportNoticeProps> = ({ support }) => {
  const { notice, resources } = support;
  return (
    <aside className="khalis-ai-support" role="note" aria-labelledby="khalis-ai-support-heading">
      <h3 id="khalis-ai-support-heading" className="khalis-ai-support__heading">
        {notice.heading}
      </h3>
      <p className="khalis-ai-support__text">{notice.immediateDanger}</p>
      <p className="khalis-ai-support__text">{notice.professionalHelp}</p>
      {resources.length > 0 && (
        <ul className="khalis-ai-support__resources">
          {resources.map((resource) => (
            <li key={resource.id}>
              <a
                className="khalis-ai-support__link"
                href={resource.action}
                // A web resource opens beside the chat; a phone link needs no window.
                {...(/^https?:/u.test(resource.action)
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                {resource.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
};
