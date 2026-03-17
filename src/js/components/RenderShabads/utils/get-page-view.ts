import { IUtilArguments } from "./types";
import { routes } from "../constants";
import { ROUTES } from '@/routes';

export const getPageView = ({
  id,
  routeValue
}: IUtilArguments) => {
  switch (routeValue) {
    case routes.sundarGutka: `${ROUTES.SUNDAR_GUTKA}/${id}`
    case routes.amritKeertan: `${ROUTES.AMRIT_KEERTAN}/shabads/${id}`
  }
}
