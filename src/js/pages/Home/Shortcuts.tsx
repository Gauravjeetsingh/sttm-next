import React from 'react';
import { useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Icon, LabeledButton, ShortcutTray, IconProps } from '@sikhi-ui/core';
import { Multiview } from '@/components/Icons/Multiview';
import { TIMED_BAANI_LINKS, TEXTS, IBAANI_LINK } from '@/constants';
import { toAngURL, readAng, timeMath } from '@/util';
import { ACTIONS, clickEvent } from '@/util/analytics';
import { setMultiViewPanel } from '@/features/actions';

interface AppRoute {
  icon: React.ReactNode | IconProps["name"];
  title: string;
  name?: string;
  to?: string;
  onClick?: () => void;
}

export const Shortcuts = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const showMultiViewPanel = useSelector((state: { showMultiViewPanel: boolean }) => state.showMultiViewPanel);
  const previouslyReadAng = readAng();
  const hasPreviouslyReadAng = !Number.isNaN(previouslyReadAng) && previouslyReadAng > 0;

  const shortcutTrayOptions: AppRoute[] = [
    // Sehaj Paath - Continue reading (conditional)
    ...(hasPreviouslyReadAng ? [{
      icon: "pothi",
      title: TEXTS.SEHAJ_PAATH(String(previouslyReadAng)),
      onClick: () => {
        clickEvent({
          action: ACTIONS.SEHAJ_PAATH_LINK,
          label: String(previouslyReadAng),
        });
        history.push(toAngURL({ ang: previouslyReadAng, source: 'G', highlight: '' }));
      },
    }] : []),
    // Standard routes
    {
      icon: "sundar-gutka",
      title: 'Sundar Gutka',
      to: '/sundar-gutka'
    }, {
      icon: "hukamnama",
      title: "Hukamnama",
      to: '/hukamnama'
    }, {
      icon: "random",
      title: "Random",
      to: '/random'
    }, {
      icon: "rehat-maryada",
      title: "Rehat Maryada",
      to: '/rehat-maryadha'
    }, {
      icon: "bani-index",
      title: "Bani Index",
      to: '/index',
    }, {
      icon: "sangat-sync",
      title: "Sangat Sync",
      to: '/sync',
    }, {
      icon: "bani-controller",
      title: "Bani Controller",
      to: '/control',
    }, {
      icon: <Multiview />,
      title: "Multi-view",
      onClick: () => dispatch(setMultiViewPanel(!showMultiViewPanel)),
    }
  ];

  const handleBaaniLinkClick = (baani: IBAANI_LINK) => () => {
    clickEvent({
      action: baani.action,
      label: `timed baani - ${baani.name}`,
    });
    history.push(baani.link);
  };

  // Get active timed baani links
  const activeTimedBaanis = TIMED_BAANI_LINKS.filter((baani) => {
    const timeRange = timeMath.parseTime(baani.startTimeInMinutes, baani.endTimeInMinutes);
    return timeMath.isInRange(timeRange[0], timeRange[1]);
  });

  return (
    <ShortcutTray className='shortcut-tray' title='SHORTCUTS'>
      {/* Timed Baani Links */}
      {activeTimedBaanis.map((baani, index) => (
        <LabeledButton
          key={`baani-${index}`}
          title={baani.name}
          icon={<Icon name="notification" size={24} />}
          aria-label={baani.name}
          onClick={handleBaaniLinkClick(baani)}
        />
      ))}

      {/* Standard app routes */}
      {shortcutTrayOptions.map(appRoute => (
        <LabeledButton
          key={appRoute.title}
          title={appRoute.title}
          icon={typeof appRoute.icon === 'string' ? <Icon name={appRoute.icon as IconProps["name"]} size={24} /> : appRoute.icon}
          aria-label={appRoute.title}
          onClick={appRoute.onClick ?? (() => appRoute.to && history.push(appRoute.to))}
        />
      ))}
    </ShortcutTray>
  )
}
