import React from 'react';
import MultiViewHomeButton from '@/components/MultiViewHomeButton';
import AskGurbaniBotQuestion from '@/components/AskGurbaniBotQuestion/AskGurbaniBotQuestion';
import { Icon, LabeledButton, ShortcutTray, IconProps } from '@sikhi-ui/core';

const appRoutes: Array<{
  icon: React.ReactNode | IconProps["name"];
  title: string;
  name?: string;
  to?: string;
}> = [{
  icon: <AskGurbaniBotQuestion />,
  title: 'Ask a Question'
}, {
  icon: "sundar-gutka",
  title: 'Sundar Gutka',
  name: 'Sundar Gutka',
  to: '/sundar-gutka'
}, {
  icon: "hukamnama",
  title: "Hukamnama",
  name: "Daily Hukamnama",
  to: '/hukamnama'
}, {
  icon: "random",
  title: "Random",
  name: "Random",
  to: '/random'
}, {
  icon: "rehat-maryada",
  title: "Rehat maryada",
  name: "Rehat",
  to: '/rehat-maryadha'
}, {
  icon: <MultiViewHomeButton />,
  title: "Multi-view",
}, {
  icon: "bani-index",
  title: "Bani Index",
  name: "Bani Index",
  to: '/index',
}, {
  icon: "sangat-sync",
  title: "Sangat Sync",
  name: "Sangat Sync",
  to: '/sync',
}, {
  icon: "bani-controller",
  title: "Bani Controller",
  name: "Bani Controller",
  to: '/control',
}];

const HomePageIcons = () => {
  return (
    <ShortcutTray className='shortcut-tray' title='SHORTCUTS TRAY'>
      {appRoutes.map(appRoute => (
        <LabeledButton
          key={appRoute.title}
          title={appRoute.title}
          icon={typeof appRoute.icon === 'string' ? <Icon name={appRoute.icon as IconProps["name"]} size={24} /> : appRoute.icon}
          aria-label={appRoute.title}
          onClick={() => {
            if (appRoute.to) {
              window.location.href = appRoute.to;
            }
          }}
        />
      ))}
    </ShortcutTray>
  )
}

export default HomePageIcons;
