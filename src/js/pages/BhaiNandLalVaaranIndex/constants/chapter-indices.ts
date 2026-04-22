import { ROUTES } from '@/routes';

export interface IChapterIndices {
  [chapter: string] : { path: string }
}
export const chapterIndices: IChapterIndices = {
  'Divan-e-Goya: Ghazals' : {
    path: `${ROUTES.SHABAD}?id=30000`
  },
  'Rubaayee' : {
    path: `${ROUTES.SHABAD}?id=30063`
  },
  'Zindginama' : {
    path: `${ROUTES.SHABAD}?id=32001`
  },
  'Ganjnama' : {
    path: `${ROUTES.SHABAD}?id=30065`
  },
  'Jot Bikas' : {
    path: `${ROUTES.SHABAD}?id=30081`
  },
  'Rahit Nama' : {
    path: `${ROUTES.SHABAD}?id=31020`
  },
  'Tankah Nama' : {
    path: `${ROUTES.SHABAD}?id=31000`
  },
}