/* eslint-disable react/prop-types */

import React from 'react';
import {
  toAngURL,
  getQueryParams,
  getParameterByName,
  throwError,
} from './util';
import { Redirect } from 'react-router-dom';

import RenderPromise from './components/RenderPromise';
import Layout from './components/Layout';
import RedirectExternal from './components/RedirectExternal';

import WebControllerPage from './pages/WebController';
import { updateSmartAppBannerMetaTags } from '@/util';
import {
  DEFAULT_SEARCH_SOURCE,
  DEFAULT_SEARCH_TYPE,
  DEFAULT_SEARCH_WRITER,
  SEARCH_TYPES,
  SOURCES,
  TEXTS,
} from './constants';

// TODO: Rely on `../../seo/` for titles.

export function NotFound() {
  return (
    <Layout title="Page not found - SikhiToTheMax">
      <RenderPromise
        promise={() =>
          import(/* webpackChunkName: "NotFound" */ './pages/NotFound')
        }
      >
        {({ pending, resolved: { default: NotFoundLayout } = {}, rejected }) =>
          pending ? null : NotFoundLayout ? (
            <NotFoundLayout />
          ) : (
            throwError(
              `We are having trouble in rendering this route.`,
              rejected
            )
          )
        }
      </RenderPromise>
    </Layout>
  );
}

export default [
  {
    path: '/',
    exact: true,
    render() {
      // Home page migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace('/');
      }
      return null;
    },
  },
  {
    path: '/terms-of-service',
    render() {
      // Terms of Service page migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace('/terms-of-service');
      }
      return null;
    },
  },
  {
    path: '/about',
    render() {
      // About page migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace('/about');
      }
      return null;
    },
  },
  {
    path: '/rehat-maryadha',
    render() {
      // Rehat Maryadha page migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace('/rehat-maryadha');
      }
      return null;
    },
  },
  {
    path: '/ang',
    render() {
      // Ang page migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace('/ang' + window.location.search);
      }
      return null;
    },
  },
  {
    path: '/index/sri-guru-granth-sahib',
    render() {
      if (typeof window !== 'undefined') {
        window.location.replace('/index/sri-guru-granth-sahib');
      }
      return null;
    },
  },
  {
    path: '/index/sri-dasam-granth-sahib',
    render() {
      if (typeof window !== 'undefined') {
        window.location.replace('/index/sri-dasam-granth-sahib');
      }
      return null;
    },
  },
  {
    path: '/index/bhai-nand-lal-vaaran',
    render() {
      if (typeof window !== 'undefined') {
        window.location.replace('/index/bhai-nand-lal-vaaran');
      }
      return null;
    },
  },
  {
    path: '/index/amrit-keertan',
    render() {
      if (typeof window !== 'undefined') {
        window.location.replace('/index/amrit-keertan');
      }
      return null;
    },
  },
  {
    path: '/index',
    render(props) {
      // update the meta tags to display banner for amrit-keertan
      updateSmartAppBannerMetaTags({
        appIdApple: 1393849213,
        appIdGoogle: 'com.KhalisFoundation.AmritKeertan',
        appIconPath: '/assets/images/amrit-keertan-icon.png',
      });

      return (
        <Layout title="Index - SikhiToTheMax" {...props}>
          <RenderPromise
            promise={() =>
              import(/* webpackChunkName: "BaniIndex" */ './pages/BaniIndex')
            }
          >
            {({ pending, resolved: { default: Index } = {}, rejected }) =>
              pending ? null : Index ? (
                <Index {...props} />
              ) : (
                throwError(
                  `We are having trouble in rendering this route.`,
                  rejected
                )
              )
            }
          </RenderPromise>
        </Layout>
      );
    },
  },

  {
    path: '/sundar-gutka',
    render() {
      if (typeof window !== 'undefined') {
        window.location.replace('/sundar-gutka');
      }
      return null;
    },
  },
  {
    path: '/amrit-keertan/shabads/:shabadId',
    render(props) {
      return (
        <Layout title="Amrit Keertan shabads - SikhiToTheMax" {...props}>
          <RenderPromise
            promise={() =>
              import(
                /* webpackChunkName: "AmritKeertan" */ './pages/AmritKeertanShabads'
              )
            }
          >
            {({ pending, resolved: { AmritKeertanShabads } = {}, rejected }) =>
              pending ? null : AmritKeertanShabads ? (
                <AmritKeertanShabads {...props} />
              ) : (
                throwError(
                  `We are having trouble in rendering this route.`,
                  rejected
                )
              )
            }
          </RenderPromise>
        </Layout>
      );
    },
  },
  {
    path: '/help',
    render() {
      // Help page migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace('/help');
      }
      return null;
    },
  },
  {
    path: '/hukamnama',
    render() {
      // Hukamnama page migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace('/hukamnama' + window.location.search);
      }
      return null;
    },
  },
  {
    path: '/sync',
    render() {
      // Sync page migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace('/sync');
      }
      return null;
    },
  },
  {
    path: '/search',
    render() {
      // Search page migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace('/search' + window.location.search);
      }
      return null;
    },
  },
  {
    path: '/shabad',
    render(props) {
      const {
        location: { search },
      } = props;

      if (location.search === '') {
        return <Redirect to="/random" />;
      }

      const [random, id, q, type, highlight] = [
        'random',
        'id',
        'q',
        'type',
        'highlight',
      ].map((v) => getParameterByName(v, search));

      const otherProps = {
        id,
        q,
        type,
        random: random !== undefined && random === '' ? true : false,
        highlight:
          highlight === undefined
            ? undefined
            : highlight.includes(',')
            ? highlight
            : parseInt(highlight, 10),
      };

      return (
        <Layout defaultQuery={q} title="Shabad - SikhiToTheMax" {...props}>
          <RenderPromise
            promise={() =>
              import(/* webpackChunkName: "Shabad" */ './pages/Shabad')
            }
          >
            {({ pending, resolved: { default: Shabad } = {}, rejected }) =>
              pending ? null : Shabad ? (
                <Shabad {...otherProps} {...props} />
              ) : (
                throwError(
                  `We are having trouble in rendering this route.`,
                  rejected
                )
              )
            }
          </RenderPromise>
        </Layout>
      );
    },
  },
  {
    path: '/random',
    render() {
      // Migrated to next.config.js redirect
      if (typeof window !== 'undefined') {
        window.location.replace('/shabad?random');
      }
      return null;
    },
  },
  {
    path: ['/control/:namespaceString', '/control'],
    render() {
      // Control page migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace(window.location.pathname);
      }
      return null;
    },
  },
  {
    path: '/search.asp',
    render() {
      // Migrated to next.config.js redirect
      if (typeof window !== 'undefined') {
        window.location.replace('/');
      }
      return null;
    },
  },
  {
    path: '/page.asp',
    render() {
      // Migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace('/page.asp' + window.location.search);
      }
      return null;
    },
  },
  {
    path: '/rehat.asp',
    render() {
      // Migrated to next.config.js redirect
      if (typeof window !== 'undefined') {
        window.location.replace('/rehat.asp');
      }
      return null;
    },
  },
  {
    path: '/tabla.asp',
    render() {
      // Migrated to next.config.js redirect
      if (typeof window !== 'undefined') {
        window.location.replace('/tabla.asp');
      }
      return null;
    },
  },
  {
    path: '/user/favourite-shabads',
    render() {
      // Favourite Shabads page migrated to Next.js — force full-page navigation
      if (typeof window !== 'undefined') {
        window.location.replace('/user/favourite-shabads');
      }
      return null;
    },
  },
];
