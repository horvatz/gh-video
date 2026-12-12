export function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim()
}
export function slugify(value: string) {
  return normalize(value).replace(/[^a-z0-9]+/g, '-')
}
export function countLabel(n: number) {
  const last = n % 100
  return (
    n +
    ' ' +
    (last === 1 ? 'film' : last === 2 ? 'filma' : last === 3 || last === 4 ? 'filmi' : 'filmov')
  )
}
export function duration(value: string) {
  const [, h, m, s] = value.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/) ?? []
  return (
    (h ? h + ':' : '') + (m ?? '0').padStart(h ? 2 : 1, '0') + ':' + (s ?? '0').padStart(2, '0')
  )
}
export function embed(id: string) {
  return 'https://www.youtube-nocookie.com/embed/' + id
}
