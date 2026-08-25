import { sanitizeBaani } from "./sanitize-baani"
import type { SundarGutkaBaani } from "../use-sundar-gutka"

export const baaniNameToIdMapper = (
  baanies: SundarGutkaBaani[],
  baaniIdOrName: string
) => {
  const allBaanies = baanies.map((b) => {
    return {
      id: b.ID,
      name: sanitizeBaani(b.transliteration).split(' ').join('-'),
    }
  })

  for (let cntr = 0; cntr < allBaanies.length; ++cntr) {
    if (String(allBaanies[cntr].id) === baaniIdOrName ||
      allBaanies[cntr].name === baaniIdOrName) {
      return allBaanies[cntr].id;
    }
  }
}
