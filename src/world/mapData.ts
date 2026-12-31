export type MapData = typeof import('../../public/data/bosphorus.json')
export async function loadMap(): Promise<MapData> {
  const r = await fetch('./data/bosphorus.json')
  if (!r.ok) throw Error('Map')
  return r.json()
}
