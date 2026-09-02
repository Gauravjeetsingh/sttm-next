import React, { type ReactNode } from 'react';
import { SHORT_DOMAIN } from '../../constants';

export interface HelpQA {
  /** URL-safe slug derived from the question, used as the section anchor. */
  slug: string;
  question: string;
  answer: ReactNode;
}

export interface HelpSection {
  heading: string;
  items: HelpQA[];
}

const slugify = (question: string): string =>
  question
    .split(' ')
    .join('-')
    .toLowerCase()
    .replace(/[^a-z.-]/g, '')
    .substring(0, 50);

const QWERTY_KEYBOARD_MAP: string[][] = [
  ['a', 'A', 'e', 's', 'h'],
  ['k', 'K', 'g', 'G', '|'],
  ['c', 'C', 'j', 'J', '\\'],
  ['t', 'T', 'f', 'F', 'x'],
  ['q', 'Q', 'd', 'D', 'n'],
  ['p', 'P', 'b', 'B', 'm'],
  ['X', 'r', 'l', 'v', 'V'],
];

const rawSections: Array<[string, Array<[string, ReactNode]>]> = [
  [
    'General',
    [
      [
        'How do I use a QWERTY keyboard to type Gurmukhi?',
        <>
          Please reference the following keyboard map:
          <img
            src="/assets/images/help/web-desktop-keyboard-map.png"
            alt="How do I use a QWERTY keyboard to type Gurmukhi?"
          />
        </>,
      ],
      [
        'Why are there differences between my Gutka Sahib and this website, especially in padchedd and some spellings?',
        <>
          SikhiToTheMax is powered by{' '}
          <a href="http://banidb.com/" target="_blank" rel="noopener noreferrer">
            BaniDB
          </a>
          , which follows SGPC&apos;s standardized versions of all Baani. Scholars
          at SGPC have worked for years to come to a conclusion on padchedd
          spacing and spelling, which is now accepted by the Panth. In order
          to stay consistent with the Panth and not be biased towards any
          Jathebandi interpretations, BaniDB and the apps it powers follow
          SGPC approved padchedd and spelling. In case you find any
          discrepancy, feel free to share your{' '}
          <a
            href="http://support.khalisfoundation.org/support/tickets/new"
            target="_blank"
            rel="noopener noreferrer"
          >
            feedback
          </a>{' '}
          along with sources.
        </>,
      ],
    ],
  ],
  [
    'Web',
    [
      [
        'Why does SikhiToTheMax Website use cookies and localStorage?',
        <>
          SikhiToTheMax website uses two web technologies to store your
          preferences.
          <ol>
            <li>
              <h5>
                <a
                  href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Cookies
                </a>
              </h5>
              If you choose &quot;Dark Mode&quot;, we save that preference in a cookie so
              as to serve dark mode website to you from the server itself.
              This preference is naturally shared with our servers.
            </li>
            <li>
              <h5>
                <a
                  href="https://developer.mozilla.org/en-US/docs/Web/API/Storage/LocalStorage"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  LocalStorage
                </a>
              </h5>
              LocalStorage (not shared with our servers at all) is also used
              to save your display and font preferences, and other things
              like previous read page.
            </li>
          </ol>
        </>,
      ],
      [
        'How do I search for a shabad?',
        <>
          After launching SikhiToTheMax, by default you can search for a
          shabad by entering the first letter of each word. For example, if
          the shabad is{' '}
          <code>ਗੁਰੁ ਮੇਰੈ ਸੰਗਿ ਸਦਾ ਹੈ ਨਾਲੇ</code>, you would enter &quot;gmsshn&quot;.
          Alternatively, you can click on the gurmukhi keyboard icon and
          type in the letters manually.
        </>,
      ],
      [
        'Can I separate the Gurbani from the English translations?',
        'When viewing a shabad or ang, click "Display Options" and then the "Split View" button in the drop down menu.',
      ],
      [
        'What does the unicode button do?',
        'Unicode allows the Gurmukhi text to be viewed without needing a pre-installed font. It will also allow you to copy and paste the text into vast variety of applications that you normally wouldn’t be able to do.',
      ],
      [
        'How to type Gurmukhi with keyboard?',
        <>
          <p>
            In order to search using qwerty based keyboard, you need to refer
            to following key mappings between Gurmukhi letters and English
            letters.
          </p>
          <table>
            <tbody>
              {QWERTY_KEYBOARD_MAP.map((keys) => (
                <tr key={keys.join('')}>
                  {keys.map((key) => (
                    <React.Fragment key={key}>
                      <td>
                        <strong>{key}</strong>
                      </td>
                      <td>
                        <span className="gurbani-font">{key}</span>
                      </td>
                    </React.Fragment>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>,
      ],
      [
        'What is Split View?',
        <>
          Split view separates the gurmukhi, transliteration, and translations
          into individual sections on the page. To access this option, open
          display settings, and choose “Split View”
          <img
            src="/assets/images/help/web-split-view.png"
            alt="What is Split View?"
          />
        </>,
      ],
      [
        'How do I share a shabad and use the link shortener?',
        <>
          Each shabad has a unique URL that can be shared online. Rather than
          copying a long URL, we automatically shorten it to something more
          shareable. You can do this by clicking any of the social media
          icons in the shabad view, or pressing the last icon to copy the
          link to your clipboard
          <img
            src="/assets/images/help/web-share-link-shortener.png"
            alt="How do I share a shabad and use the link shortener?"
          />
          Additionally, for more advanced ways of using the link shortener,
          you have the following options:
          <ul>
            <li>
              In case of a shabad, say{' '}
              <code>
                ਮੇਰੇ ਸਾਹਾ ਮੈ ਹਰਿ ਦਰਸਨ ਸੁਖੁ ਹੋਇ ॥ ਹਮਰੀ ਬੇਦਨਿ ਤੂ ਜਾਨਤਾ ਸਾਹਾ
                ਅਵਰੁ ਕਿਆ ਜਾਨੈ ਕੋਇ ॥ ਰਹਾਉ ॥
              </code>
              , the shabad id is <code>2555</code>, and the short URL is{' '}
              <a href={`http://${SHORT_DOMAIN}/s/2555`}>
                http://{SHORT_DOMAIN}/s/2555
              </a>
            </li>
            <li>
              In case of ang, for example ang <code>12</code> of Guru Granth
              Sahib Jee, the short URL is{' '}
              <a href={`http://${SHORT_DOMAIN}/a/12`}>
                http://{SHORT_DOMAIN}/a/12
              </a>
            </li>
            <li>
              In case of hukamnama, the short URL is{' '}
              <a href={`http://${SHORT_DOMAIN}/h`}>
                http://{SHORT_DOMAIN}/h
              </a>
            </li>
            <li>
              In case of random shabad, the short URL is{' '}
              <a href={`http://${SHORT_DOMAIN}/r`}>
                http://{SHORT_DOMAIN}/r
              </a>
            </li>
            <li>
              In case of going to Sundar Gutka, the short URL is{' '}
              <a href={`http://${SHORT_DOMAIN}/sg`}>
                http://{SHORT_DOMAIN}/sg
              </a>
            </li>
            <li>
              In case of going to the Index, the short URL is{' '}
              <a href={`http://${SHORT_DOMAIN}/i`}>
                http://{SHORT_DOMAIN}/i
              </a>
            </li>
          </ul>
        </>,
      ],
    ],
  ],
  [
    'Desktop',
    [
      [
        'Video Tutorial',
        <div key="video-tutorial" className="help-page__video">
          <iframe
            width="560"
            height="315"
            src="https://www.youtube.com/embed/ZDX8nPkDBSc"
            title="SikhiToTheMax desktop tutorial"
            frameBorder="0"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
        </div>,
      ],
      [
        'How do I install the desktop application?',
        <>
          You can install SikhiToTheMax (STTM) by visiting{' '}
          <a href="https://khalisfoundation.org/portfolio/sikhitothemax/">
            this website
          </a>{' '}
          and choosing the Windows or macOS download link. After that, open
          the installer and follow the steps that are displayed.
          <img
            src="/assets/images/help/desktop-download.png"
            alt="How do I install the desktop application?"
          />
        </>,
      ],
      [
        'How do I search for a shabad?',
        <>
          After launching STTM, by default you can search for a shabad by
          entering the first letter of each word. For example, if the shabad
          is ਗੁਰੁ ਮੇਰੈ ਸੰਗਿ ਸਦਾ ਹੈ ਨਾਲੇ , you would enter{' '}
          <code>gmsshn</code>.
          <img
            src="/assets/images/help/desktop-search-ex.png"
            alt="desktop search example"
          />
          Alternatively, you can click on the gurmukhi keyboard icon and
          type in the letters manually.
          <img
            src="/assets/images/help/desktop-keyboard.png"
            alt="desktop search keyboard"
          />
        </>,
      ],
      [
        'What do the different search types do?',
        <ul key="search-types">
          <li>
            First Letter (Start)
            <ul>
              <li>
                The letters you input must be from the START of a line in a
                shabad.
              </li>
            </ul>
          </li>
          <li>
            First Letter (Anywhere)
            <ul>
              <li>
                The letters you input can be from any part of the line. For
                example, you can start your search by typing in the first
                letter of every word in the second half of a shabad’s line.
              </li>
            </ul>
          </li>
          <li>
            Full Word (Gurmukhi)
            <ul>
              <li>
                You can type in the full word(s) in gurmukhi that you are
                searching for.
              </li>
            </ul>
          </li>
          <li>
            English Translation (Full Word)
            <ul>
              <li>
                You can search for shabads via the english translations. For
                example, type in the word <code>bird</code> and the results
                will show all shabads that include a translation for &quot;bird&quot;.
              </li>
            </ul>
          </li>
        </ul>,
      ],
      [
        "I can't find my shabad.",
        <ul key="cannot-find-shabad">
          <li>
            STTM&apos;s database includes shabads from Sri Guru Granth Sahib Ji,
            Sri Dasam Granth Sahib, Bhai Gurdas Jee, Bhai Gurdas Singh Jee,
            Bhai Nand Lal Jee, and various rehatnamas and thankhanamas. If
            your shabad is not from one of those sources, it will not appear.
          </li>
          <li>
            If you verified your shabad should be in the database and it is
            still not coming up, make sure you are typing in the correct
            letters for search. If you aren’t sure about a letter, or are
            still having difficulties, try using one of the different search
            types to locate the shabad.
          </li>
        </ul>,
      ],
      [
        'How do I connect STTM to a projector?',
        <>
          Plug in your computer to the projector or TV. Once you do this, go
          to your computer&apos;s display settings and change it to &quot;Extended
          Desktop&quot; (NOT mirroring). After that, launch STTM and turn on
          &quot;Presenter View&quot; in the settings!
          <img
            src="/assets/images/help/desktop-extend-pc.png"
            alt="connect STTM to a projector on PC"
          />
          <img
            src="/assets/images/help/desktop-extend-mac.png"
            alt="connect STTM to a projector on Mac"
          />
        </>,
      ],
      [
        'How do I change the background color?',
        <>
          After launching STTM, click the icon for settings, and choose your
          theme.
          <img
            src="/assets/images/help/desktop-theme.png"
            alt="Theme options"
          />
        </>,
      ],
      [
        'Can you view the Gurbani in Larivaar?',
        <>
          Yes! After launching STTM, click the icon for settings, and choose
          the Larivaar option.
          <img
            src="/assets/images/help/desktop-larivaar.png"
            alt="Gurbani in Larivaar"
          />
        </>,
      ],
      [
        'How can I make the fonts on the screen smaller?',
        <>
          After launching STTM, click the icon for settings, and scroll down
          for options to adjust the font size.
          <img
            src="/assets/images/help/desktop-font-size.png"
            alt="How can I make the fonts on the screen smaller?"
          />
        </>,
      ],
      [
        'Where can I see my previous shabads?',
        <>
          When using STTM in “Presenter View”, your history will appear in
          the bottom right quadrant. You can click any of the shabads in the
          list to bring them back up as your primary one.
          <img
            src="/assets/images/help/desktop-history.png"
            alt="Where can I see my previous shabads?"
          />
        </>,
      ],
      [
        'What is Akhand Paatth view?',
        <>
          Akhand Paatth view is currently a beta feature we have added to
          the desktop application. You can enable it in the settings under
          Display Options. When enabled, it allows you to scroll infinitely
          past the Shabad you started with. Additionally, you can press the
          arrows in the menu bar to quickly go to the next/previous Shabad
          without having to scroll at all.
          <img
            src="/assets/images/help/desktop-akhand-paatth-view-toggle.png"
            alt="Akhand Paatth view toggle button"
          />
          <img
            src="/assets/images/help/desktop-akhand-paatth-view.png"
            alt="Akhand Paatth view"
          />
        </>,
      ],
      [
        'How do I show a custom slide?',
        <>
          You are now able to add a custom slide when using SikhiToTheMax.
          We currently support options for:
          <ul>
            <li>Empty Slide: this will display a blank slide</li>
            <li>
              Add Waheguru Slide: this will show a blank slide with only
              &quot;Waheguru&quot; on it
            </li>
            <li>
              Add Dhan Guru ___: this will show a blank slide with &quot;Dhan
              Guru&quot; followed by the Guru you choose from the dropdown
            </li>
            <li>
              Additionally, you can create a custom announcement slide. By
              default, it will be written in English, however, there is a
              toggle for Gurmukhi if you&apos;d like to use that instead.
            </li>
          </ul>
          <img
            src="/assets/images/help/desktop-custom-slide-button.png"
            alt="Custom slide button"
          />
          <img
            src="/assets/images/help/desktop-custom-slide-controller.png"
            alt="Custom slide controller"
          />
          To get to the &quot;Custom Slides&quot; feature, click on slides icon on the
          top right when viewing a Shabad.
        </>,
      ],
      [
        'How do I report a mistake?',
        <>
          Visit <a href="https://sikhitothemax.org">SikhiToTheMax.org</a> and
          click &quot;<a href="https://goo.gl/plk23h">Feedback</a>&quot; at the bottom
          of the page.
        </>,
      ],
    ],
  ],
];

export const HELP_SECTIONS: HelpSection[] = rawSections.map(
  ([heading, items]) => ({
    heading,
    items: items.map(([question, answer]) => ({
      slug: slugify(question),
      question,
      answer,
    })),
  }),
);
