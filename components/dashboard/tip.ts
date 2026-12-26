/** The plain meaning behind a wizarding word: shown on hover and focus (styles/dashboard.css), read out by screen readers. */
export const tip = (plain: string) => ({ "data-tip": plain, "aria-description": plain });
