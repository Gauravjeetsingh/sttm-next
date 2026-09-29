import React from 'react';
import { VISRAAM } from '../constants';
import { clearVisraamClass } from '../util';
import { QUICK_SETTINGS, ADVANCED_SETTINGS, CONTROLLER_SETTINGS, CONTROLLER_ADVANCED_SETTINGS } from '../constants/settings';
import { Divider } from '@khalisfoundation/sikhi-ui';
import { MultiSelect } from './MultiSelect';
interface ShabadControlsProps {
  visraams?: boolean;
  visraamSource?: string;
  visraamStyle?: string;
  isBaniController?: boolean;
  updateSettings?: (...args: unknown[]) => void;
  toggleAdvancedOptions?: (...args: unknown[]) => void;
  desktopSettings?: unknown;
  showAdvancedOptions?: boolean;
  sgBaani?: string;
  [key: string]: unknown;
}

class ShabadControls extends React.PureComponent<ShabadControlsProps> {
  bakeSettings = (settingsObj: any) => {
    let controlsMarkup, options, Icon;
    const isBetaFeature = settingsObj.stage === 'beta';
    switch (settingsObj.type) {
      case 'multiselect_checkbox':
        return (
          <MultiSelect
            collections={settingsObj.collections}
            dropdownLabel={settingsObj.label}
          />
        )
      case 'text-option':
        return (
          <span onClick={settingsObj.action}>{settingsObj.label}</span>
        )
      case 'toggle-option':
        return (
          <>
            <p className="toggle-text">
              {settingsObj.label}
            </p>
            <span style={{ position: 'relative' }}>
              <input type='checkbox'
                id={`${settingsObj.label}-control`}
                checked={settingsObj.checked}
                className="toggle-checkbox"
                onChange={settingsObj.action} />
              <label
                className="toggle-label"
                htmlFor={`${settingsObj.label}-control`} >
              </label>
              {isBetaFeature && <span className="feature-stage-text">beta</span>}
            </span>
          </>
        )
      case 'icon-toggle':
        controlsMarkup = settingsObj.controlsList.map((c: any, idx: number) => {
          const { icon, control, controlOptions, value, action, actionType } = c;
          const CustomControl = icon || control;
          const isOnChange = actionType === 'change';
          const isOnClick = actionType !== 'change';

          return (
            <CustomControl
              options={controlOptions}
              value={value}
              key={'icon-toggle' + idx}
              onClick={isOnClick ? action : undefined}
              onChange={isOnChange ? action : undefined}
            />
          );
        });
        return (
          <>
            <p className="toggle-text">{settingsObj.label}</p>
            {controlsMarkup}
          </>
        )
      case 'separator':
        return <Divider variant="fade" />;
      case 'dropdown':
        options = Object
          .keys(settingsObj.options)
          .map(key =>
            <option key={key} value={key}>{settingsObj.options[key]}</option>
          )
        return (
          <>
            <p className="toggle-text">{settingsObj.label}</p>
            <select
              value={settingsObj.value}
              onChange={(e) => {
                settingsObj.action(e.currentTarget.value);
              }}>
              {options}
            </select>
          </>
        )
      case 'icon-text-toggle':
        Icon = settingsObj.icon;
        return (
          <>
            <Icon value={settingsObj.value} onClick={settingsObj.action} />
            <span
              onClick={settingsObj.action}
              className={`icon-label ${settingsObj.value ? 'enabled' : ''}`}>
              {settingsObj.label}
            </span>
          </>
        )
    }
  }

  componentDidUpdate() {
    clearVisraamClass();
    document.body.classList[this.props.visraams ? 'add' : 'remove'](
      VISRAAM.CLASS_NAME,
      VISRAAM.getSourceClass(this.props.visraamSource ?? ''),
      VISRAAM.getTypeClass(this.props.visraamStyle ?? '')
    );
  }

  render() {
    const { isBaniController, updateSettings, desktopSettings } = this.props;
    let settings = [];
    let advanced = [];

    if (isBaniController) {
      settings = desktopSettings && updateSettings ? CONTROLLER_SETTINGS(updateSettings, desktopSettings) : [];
      advanced = CONTROLLER_ADVANCED_SETTINGS();
    } else {
      settings = QUICK_SETTINGS(this.props as any);
      advanced = ADVANCED_SETTINGS(this.props as any);
    }

    const quickSettingsPanel = (
      <>
        {settings.map((element, i) => {
          if (element.type) {
            return (
              <div data-cy={element.label} key={`settings-${i}`}
                className={`qs-option controller-option controller-multiselect ${element.type}`}>
                {this.bakeSettings(element)}
              </div>
            )
          }
          return null;
        })}
      </>
    );

    return (
      <React.Fragment>
        <div id="shabad-controllers" className={isBaniController ? 'bani-controller-settings' : 'sttm-settings'}>
          <div className="quick-settings">
            {quickSettingsPanel}
          </div>
          {this.props.showAdvancedOptions && (
            <div className="advanced-options">
              <button className="advanced-options--close" onClick={this.props.toggleAdvancedOptions}> X </button>
              {advanced.map((element, i) => {
                if (element.type) {
                  return (
                    <div
                      data-cy={element.label}
                      key={`settings-${i}`}
                      className={`controller-option ${element.type}`}>
                      {this.bakeSettings(element)}
                    </div>
                  )
                }
                return null;
              })}
              {quickSettingsPanel}
            </div>
          )}
        </div>
      </React.Fragment>
    );
  }
}

export default ShabadControls;
