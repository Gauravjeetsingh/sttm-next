import { versesToGurbani } from "../../../util";
import { routes } from "../constants";

export const getGurbani = ({ data, routeValue }: { data: { verses: Array<{ mangalPosition?: string | null; [k: string]: unknown }> }; routeValue: number }) => {
  switch (routeValue) {
    case routes.sundarGutka: return versesToGurbani(data.verses.filter((v) => v.mangalPosition !== 'above'))
    case routes.amritKeertan: return data.verses;
  }
}
