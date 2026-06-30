export const fmt = (n: number) => "Rp " + n.toLocaleString("id-ID")

export const pct = (o: number, p: number) => Math.round((1 - p/o)*100)