import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DownArrowIcon } from '@/components/Icons/CustomIcons';

interface Collection {
  options: string[];
  action: (option: string) => void;
  label: string;
  checked: string[];
}

interface MultiSelectProps {
  collections: Collection[];
  dropdownLabel: string;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({ collections, dropdownLabel }) => {
  const [collapsed, setCollapsed] = useState(true);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<HTMLSpanElement>(null);

  const closeMultiSelect = useCallback(() => setCollapsed(true), []);

  useEffect(() => {
    const handleBodyClick = (e: MouseEvent) => {
      if (!collapsed) {
        const isInside =
          wrapperRef.current?.contains(e.target as Node) ||
          controllerRef.current?.contains(e.target as Node);
        if (!isInside) closeMultiSelect();
      }
    };
    document.body.addEventListener('click', handleBodyClick);
    return () => document.body.removeEventListener('click', handleBodyClick);
  }, [collapsed, closeMultiSelect]);

  return (
    <>
      <span ref={controllerRef} onClick={() => setCollapsed((c) => !c)}>
        {dropdownLabel} <DownArrowIcon />
      </span>
      <div
        ref={wrapperRef}
        className={`${collapsed ? 'collapsed' : 'expanded'} list-wrapper`}
      >
        {collections.map((c) => (
          <ul key={c.label}>
            <p>{c.label}</p>
            {c.options.map((option) => (
              <li key={option}>
                <input
                  id={`checkbox-${c.label}-${option}`}
                  type="checkbox"
                  value={option}
                  onChange={() => c.action(option)}
                  checked={c.checked.includes(option)}
                />
                <span
                  className={`fake-checkbox check-${option}`}
                  onClick={() => c.action(option)}
                />
                <label htmlFor={`checkbox-${c.label}-${option}`}> {option} </label>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </>
  );
};
