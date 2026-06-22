import React from 'react';
import { Checkbox } from '@sikhi-ui/core';
import { TEXTS } from '@/constants';

export interface Collection {
  options: any,
  action: (attr: any) => {},
  label: string,
  tooltip: string,
  checked: any,
  children?: {}
}

interface CheckboxesProps {
  collections: Collection[]
}

const Checkboxes = (props: CheckboxesProps) => {
  const { collections } = props;

  const childrenCollectionsMarkup = (collection: any) => {
    const { options, action, label, checked } = collection;
    return (
      <ul key={label} className="checkbox-child-container">
        {options.map((option: any, index: number) => (
          <li className="item" key={`${option}-${index}`}>
            <Checkbox
              label={(TEXTS.TRANSLATION_SOURCES as Record<string, string>)[option] || option}
              checked={checked.includes(option)}
              onChange={() => action(option)}
            />
          </li>
        ))}
      </ul>
    );
  };

  const collectionsMarkup = collections.map((c) => {
    const { options, action, label, checked, children } = c;

    return (
      <ul key={label} className="checkbox-container">
        {options.map((option: string) => {
          const childUl =
            children && Object.prototype.hasOwnProperty.call(children, option)
              ? childrenCollectionsMarkup((children as any)[option])
              : null;
          return (
            <li key={option} className="checkbox-item">
              <Checkbox
                label={option}
                checked={checked.includes(option)}
                onChange={() => action(option)}
              />
              {childUl}
            </li>
          );
        })}
      </ul>
    );
  });

  return <>{collectionsMarkup}</>;
};

export default Checkboxes;
