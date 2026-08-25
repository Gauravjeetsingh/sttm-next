declare const ga: (command: string, ...args: unknown[]) => void;

interface IEventArguments {
  category?: string,
  action: string,
  // Callers pass boolean-ish toggles as 1/0 as well as string labels.
  label?: string | number | boolean
}

export const CATEGORIES = {
  CLICK: 'click',
  ERROR: 'error',
};

// Basic event
export const event = ({ category = '-', action = '-', label = '-' }: IEventArguments) =>
  requestAnimationFrame(() =>
    ga('send', {
      hitType: 'event',
      eventCategory: category,
      eventAction: action,
      eventLabel: label,
    })
  );

//Sets category as click
export const clickEvent = ({ action, label }: IEventArguments) =>
  event({ category: CATEGORIES.CLICK, action, label });

//Sets category as error
export const errorEvent = ({ action, label }: IEventArguments) =>
  event({ category: CATEGORIES.ERROR, action, label });
