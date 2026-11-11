/** Select Note rules and empty archive defaults without moving actual host records. */
export function noteResources(materials: Map<string, Buffer>): Map<string, Buffer> {
  return new Map([...materials].filter(([path]) => path.startsWith('.agents/notes/')));
}
