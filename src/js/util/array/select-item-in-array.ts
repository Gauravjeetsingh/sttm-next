export const selectItemInArray = (item: string | number, arr: string[] | number[]) =>
  (arr as (string | number)[]).includes(item)
    ? (arr as (string | number)[]).filter(k => k !== item)
    : [...arr, item];
