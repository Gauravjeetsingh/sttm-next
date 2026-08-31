import { toast, type ToastPosition, type ToastVariant } from '@khalisfoundation/sikhi-ui';

// Legacy className strings the existing call sites pass for positioning.
// Anything else is treated as a variant hint ('success', 'error', etc).
const POSITION_BY_CLASS: Record<string, ToastPosition> = {
  'toast-top-right': 'top-right',
};

const VARIANT_HINTS: ToastVariant[] = ['info', 'success', 'error', 'warning'];

const classToVariant = (className: string): ToastVariant => {
  if (VARIANT_HINTS.includes(className as ToastVariant)) return className as ToastVariant;
  return 'info';
};

/**
 * Show a toast notification.
 *
 * Thin shim around the `toast` API from `@khalisfoundation/sikhi-ui` so the
 * existing app call sites keep working with the legacy positional
 * className convention.
 *
 * @param text     Message to display.
 * @param delay    Auto-dismiss after N ms. Pass `Infinity` to keep until
 *                 the user clicks the close button.
 * @param className Legacy positional/variant hint. Recognised values:
 *                 - `'toast-top-right'` → top-right position
 *                 - `'success' | 'error' | 'warning' | 'info'` → variant
 *                 Empty string defaults to info + bottom-center.
 */
export const showToast = (
  text: string,
  delay: number = 2500,
  className: string = '',
): Promise<void> =>
  new Promise((resolve) => {
    toast.show({
      message: text,
      duration: delay,
      variant: classToVariant(className),
      position: POSITION_BY_CLASS[className] ?? 'bottom-center',
    });
    // Match the legacy contract: the Promise resolves around the time
    // the toast goes away. Infinity → never resolves (no caller awaits
    // an Infinity toast today).
    if (delay !== Infinity) {
      setTimeout(resolve, delay + 200);
    }
  });
