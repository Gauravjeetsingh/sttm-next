import React, { useEffect } from 'react';
import { Box } from '@khalisfoundation/sikhi-ui';

import { pageView } from '../../util/analytics';
import { ROUTES } from '@/routes';

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: 'Acceptance of terms',
    body: (
      <>
        <p>
          The Khalis Foundation and Affiliates (the &quot;Service&quot;) is freely accessible
          worldwide to anyone with Internet access. Access to and use of the Service is subject
          to the terms below and all applicable laws and regulations, including those governing
          copyright and trademark.
        </p>
        <p>
          <strong>
            By accessing the Service, and/or submitting information or data to the Service, you
            accept, without limitation or qualification, all of the terms and conditions below.
          </strong>
        </p>
        <p>
          The Khalis Foundation and its affiliates reserve the right to change these terms and
          conditions at any time. The changes will appear on this page. By continuing to use the
          Service, you agree in advance to accept any changes.
        </p>
      </>
    ),
  },
  {
    title: 'Intellectual property',
    body: (
      <p>
        The materials used and displayed on the Service — including text, software, photographs,
        graphics, illustrations and artwork, video, music, sounds, names, logos, trademarks and
        service marks — are the property of The Khalis Foundation or its affiliates or licensors
        and are protected by copyright, trademark and other laws. Any such content may be
        displayed solely for your personal, non-commercial use. You agree not to modify,
        reproduce, re-transmit, distribute, disseminate, sell, publish, broadcast or circulate
        any such material without the written permission of The Khalis Foundation or the
        appropriate affiliate.
      </p>
    ),
  },
  {
    title: 'No warranties',
    body: (
      <p>
        The Service may contain information, facts and opinions from various individuals and
        organizations.{' '}
        <strong>
          The Service is provided on an &quot;as is&quot; basis without warranties of any kind,
          either express or implied
        </strong>
        , including but not limited to warranties of title or implied warranties of
        merchantability or fitness for a particular purpose, other than those warranties which
        are imposed by and incapable of exclusion, restriction or modification under the laws
        applicable to this agreement. Neither The Khalis Foundation nor its affiliates endorse
        or are responsible for the accuracy or reliability of any opinion, advice or statement on
        the Service.
      </p>
    ),
  },
  {
    title: 'User-generated content',
    body: (
      <>
        <p>
          The Service includes member-generated content which allows you and other users to post
          information, provide feedback, and interact in real-time. You agree not to post or
          transmit any unlawful, harmful, threatening, abusive, harassing, defamatory, vulgar,
          obscene, profane, hateful, racially, ethnically or otherwise objectionable material —
          including material that encourages conduct that would constitute a criminal offense,
          violate the rights of others, or otherwise violate any applicable local, state,
          national or international law.
        </p>
        <p>
          You will be responsible for, and indemnify and hold harmless The Khalis Foundation, its
          subsidiaries, divisions, affiliates, agents and representatives against, any claim
          arising from any material that you post or transmit. The Khalis Foundation may
          monitor or review user-generated content from time to time, but is under no obligation
          to do so, and reserves the right (in its sole discretion) to edit, refuse to post, or
          remove any images or material submitted.
        </p>
      </>
    ),
  },
  {
    title: 'Limitation of liability',
    body: (
      <p>
        Your use of the Service is at your own risk.{' '}
        <strong>
          Neither The Khalis Foundation nor any of its subsidiaries, divisions, affiliates,
          agents, representatives or licensors shall be liable
        </strong>{' '}
        to you or anyone else for any loss or injury or any direct, indirect, incidental,
        consequential, special, punitive or similar damages arising out of your access or use of,
        or your inability to access or use, the Service and the information available on the
        Service, or arising out of any action taken in response to or as a result of any
        information available on the Service. You hereby waive any and all claims against The
        Khalis Foundation arising out of your use of the Service. You assume sole responsibility
        and liability for submitting any images, text or content that violate any privacy,
        copyright or trademark laws.
      </p>
    ),
  },
  {
    title: 'License to submitted content',
    body: (
      <p>
        Any communication or material you post or transmit to the Service is, and will be
        treated as, non-confidential and non-proprietary. You assume full responsibility for
        anything you post or transmit, and you grant The Khalis Foundation and its affiliates the
        right to edit, copy, publish and distribute any information or content you post or
        transmit for any purpose. The Khalis Foundation shall have the right to edit or modify
        any submitted images to improve operation of the Service. By accepting these terms, you
        consent to any such editing or modification.
      </p>
    ),
  },
  {
    title: 'Third-party websites & privacy',
    body: (
      <p>
        The Khalis Foundation does not review or monitor any websites linked to the Service and
        is not responsible for the content of any such linked websites. Your linking to such
        websites is at your own risk. You should also be aware that if you voluntarily disclose
        personal information (e.g. username, email address) on a user- or member-generated page,
        that information can be collected and used by others and may result in unsolicited
        messages from other parties.
      </p>
    ),
  },
  {
    title: 'Governing law',
    body: (
      <p>
        These terms and any disputes arising out of or related to the Service shall be governed
        by, and construed and enforced in accordance with, the laws of the State of California.
      </p>
    ),
  },
  {
    title: 'Copyright infringement (DMCA)',
    body: (
      <p>
        In accordance with the Digital Millennium Copyright Act of 1998 (the text of which may
        be found on the{' '}
        <a
          className="tos-page__link"
          href="http://lcweb.loc.gov/copyright/"
          target="_blank"
          rel="noopener noreferrer"
        >
          U.S. Copyright Office website
        </a>
        ), The Khalis Foundation will respond expeditiously to claims of copyright infringement
        committed using the Service. If you are a copyright owner, or authorized to act on behalf
        of an owner of the copyright or of any exclusive right under the copyright, please report
        your notice of infringement by contacting The Khalis Foundation.
      </p>
    ),
  },
];

const TermsOfService: React.FC = () => {
  useEffect(() => {
    pageView(ROUTES.TERMS);
  }, []);

  return (
    <div className="tos-page">
      <header className="tos-page__header">
        <h1 className="tos-page__heading">Terms of Service</h1>
        <p className="tos-page__subheading">
          This document is subject to change at any time without notice. Use of this website
          implies agreement to these terms and conditions.
        </p>
      </header>

      {SECTIONS.map((section) => (
        <Box key={section.title} variant="glass" className="tos-page__section">
          <h2 className="tos-page__section-title">{section.title}</h2>
          <div className="tos-page__section-body">{section.body}</div>
        </Box>
      ))}

      <Box variant="glass" className="tos-page__section" id="copyright">
        <h2 className="tos-page__section-title">Copyright</h2>
        <p className="tos-page__section-body">
          All images and assets not covered under other licenses are covered under full Copyright
          © {new Date().getFullYear()} Khalis Foundation.
        </p>
      </Box>

      <Box variant="glass" className="tos-page__section" id="acknowledgements">
        <h2 className="tos-page__section-title">Legal acknowledgements</h2>
        <p className="tos-page__section-body">
          <a
            className="tos-page__link"
            href="https://fontawesome.com/license"
            target="_blank"
            rel="noopener noreferrer"
          >
            FontAwesome
          </a>{' '}
          for beautiful icons.
        </p>
      </Box>
    </div>
  );
};

export default TermsOfService;
