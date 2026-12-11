import type { Rekomendasi } from "@/lib/api"

export interface TemuanGroup {
  temuan: Rekomendasi["temuan"]
  rekomendasi: Rekomendasi[]
}

export interface LhpGroup {
  pelaporan: Rekomendasi["pelaporan"]
  temuan: TemuanGroup[]
  totalRekomendasi: number
}

/**
 * Mengelompokkan daftar rekomendasi datar berdasarkan `pelaporan.id` lalu `temuan.id`
 * dengan mempertahankan urutan kemunculan pertama dari respons API.
 */
export function groupRekomendasiByLhp(items: Rekomendasi[]): LhpGroup[] {
  const lhpMap = new Map<
    string,
    {
      pelaporan: Rekomendasi["pelaporan"]
      temuanMap: Map<string, TemuanGroup>
      totalRekomendasi: number
    }
  >()

  for (const item of items) {
    let lhpEntry = lhpMap.get(item.pelaporan.id)
    if (!lhpEntry) {
      lhpEntry = {
        pelaporan: item.pelaporan,
        temuanMap: new Map<string, TemuanGroup>(),
        totalRekomendasi: 0,
      }
      lhpMap.set(item.pelaporan.id, lhpEntry)
    }

    let temuanEntry = lhpEntry.temuanMap.get(item.temuan.id)
    if (!temuanEntry) {
      temuanEntry = {
        temuan: item.temuan,
        rekomendasi: [],
      }
      lhpEntry.temuanMap.set(item.temuan.id, temuanEntry)
    }

    temuanEntry.rekomendasi.push(item)
    lhpEntry.totalRekomendasi += 1
  }

  return Array.from(lhpMap.values()).map((entry) => ({
    pelaporan: entry.pelaporan,
    temuan: Array.from(entry.temuanMap.values()),
    totalRekomendasi: entry.totalRekomendasi,
  }))
}
