import { IUtilArguments } from "./types"
import { routes } from "../constants"

export const getBaaniUrl = ({
  id,
  routeValue
}: IUtilArguments) => {
  switch (routeValue) {
    case routes.sundarGutka: return `${process.env.BANIS_API_URL}/${id}`
    case routes.amritKeertan: return `${process.env.AMRIT_KEERTAN_SHABADS_API_URL}/${id}`
  }
}
