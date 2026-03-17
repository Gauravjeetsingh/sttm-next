import { ACTIONS } from "../util/analytics";
import { ROUTES } from '@/routes';

export interface IBAANI_LINK {
  name: string;
  startTimeInMinutes: number;
  endTimeInMinutes: number;
  link: string;
  action: string;
}

export const TIMED_BAANI_LINKS: IBAANI_LINK[] = [{
  name: 'Rehraas sahib',
  startTimeInMinutes: 1020, // timeMath.calcTimeInMinutes(17, 0),
  endTimeInMinutes: 1200, // timeMath.calcTimeInMinutes(20, 0),
  link: `${ROUTES.SUNDAR_GUTKA}/raharaas-saahib`,
  action: ACTIONS.REHRAAS_SAHIB_LINK,
},
{
  name: 'Japji sahib',
  startTimeInMinutes: 300, // timeMath.calcTimeInMinutes(5, 0),
  endTimeInMinutes: 480, // timeMath.calcTimeInMinutes(8, 0),
  link: `${ROUTES.SUNDAR_GUTKA}/japujee-saahib`,
  action: ACTIONS.JAPJI_SAHIB_LINK
},
{
  name: 'Sohilaa Sahib',
  startTimeInMinutes: 1260, //timeMath.calcTimeInMinutes(21, 0),
  endTimeInMinutes: 1380, //timeMath.calcTimeInMinutes(23, 0),
  link: `${ROUTES.SUNDAR_GUTKA}/sohilaa-saahib`,
  action: ACTIONS.SOHILAA_SAHIB_LINK
}];
