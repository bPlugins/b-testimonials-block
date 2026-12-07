import { setGoogleFonts } from "../../../../bpl-tools/utils/googleFonts";

// Google Fonts load only after the site owner turns them on in Settings.
// bpl-tools keeps them off until told, so pass the setting on before any
// typography CSS or Typography control renders.
export const syncGoogleFonts = () => {
  const on = !!window.bpbtbGoogleFonts;
  setGoogleFonts(on);
  return on;
};
