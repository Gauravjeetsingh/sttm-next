import React, { useEffect } from 'react';
import { BrowserRouter as Router, Switch, Route } from 'react-router-dom';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import { Notifier } from '@/components/Notifier';
import { AppSidebar } from '@/components/AppSidebar';
import routes, { NotFound } from './routes';
import { LOCAL_STORAGE_KEY_FOR_GDPR_NOTICE, TEXTS } from './constants';
import { GlobalHandlers, GlobalShortcuts } from './Shortcuts';
import {
  getBooleanFromLocalStorage,
  showToast,
  saveToLocalStorage,
} from './util';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

const Root: React.FC = () => {
  useEffect(() => {
    const $a = document.querySelector('footer .version a');
    if ($a) {
      $a.innerHTML = `v${process.env.npm_package_version}`;
    }

    const hasNotAcknowledged =
      getBooleanFromLocalStorage(LOCAL_STORAGE_KEY_FOR_GDPR_NOTICE, false) === false;

    if (hasNotAcknowledged) {
      showToast(TEXTS.GDPR_NOTICE, Infinity).then(() => {
        saveToLocalStorage(LOCAL_STORAGE_KEY_FOR_GDPR_NOTICE, 'true');
      });
    }
  }, []);

  return (
    <Router>
      <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Switch>
            {routes.map((props, key) => (
              <Route key={key} {...props} />
            ))}
            <Route render={() => <NotFound />} />
          </Switch>
          <Notifier />
        </div>
        <AppSidebar />
      </GlobalHotKeys>
    </Router>
  );
};

export default Root;
