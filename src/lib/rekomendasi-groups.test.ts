import { describe, expect, it } from "vitest"

import type { Rekomendasi } from "./api"
import { groupRekomendasiByLhp } from "./rekomendasi-groups"

function makeItem(
  id: string,
  pelaporanId: string,
  temuanId: string,
): Rekomendasi {
  return {
    id,
    uraian_rekomendasi: `Uraian ${id}`,
    temuan: {
      id: temuanId,
      judul_temuan: `Temuan ${temuanId}`,
      uraian: `Detail temuan ${temuanId}`,
    },
    pelaporan: {
      id: pelaporanId,
      nomor_lhp: `LHP-${pelaporanId}`,
      tanggal_lhp: "10/12/2026",
      judul_penugasan: `Penugasan ${pelaporanId}`,
    },
    tindak_lanjut: null,
  }
}

describe("groupRekomendasiByLhp", () => {
  it("mengembalikan array kosong untuk input kosong", () => {
    expect(groupRekomendasiByLhp([])).toEqual([])
  })

  it("mengelompokkan rekomendasi ke dua LHP dan satu LHP dengan dua temuan", () => {
    const items = [
      makeItem("r1", "lhp-1", "t1"),
      makeItem("r2", "lhp-1", "t2"),
      makeItem("r3", "lhp-1", "t1"),
      makeItem("r4", "lhp-2", "t3"),
    ]

    const groups = groupRekomendasiByLhp(items)

    expect(groups).toHaveLength(2)
    expect(groups[0].pelaporan.id).toBe("lhp-1")
    expect(groups[0].totalRekomendasi).toBe(3)
    expect(groups[0].temuan).toHaveLength(2)
    expect(groups[0].temuan[0].temuan.id).toBe("t1")
    expect(groups[0].temuan[0].rekomendasi.map((r) => r.id)).toEqual(["r1", "r3"])
    expect(groups[0].temuan[1].temuan.id).toBe("t2")
    expect(groups[0].temuan[1].rekomendasi.map((r) => r.id)).toEqual(["r2"])

    expect(groups[1].pelaporan.id).toBe("lhp-2")
    expect(groups[1].totalRekomendasi).toBe(1)
    expect(groups[1].temuan[0].temuan.id).toBe("t3")
  })

  it("mempertahankan urutan grup LHP dan temuan sesuai kemunculan pertama", () => {
    const items = [
      makeItem("r1", "lhp-b", "t2"),
      makeItem("r2", "lhp-a", "t1"),
      makeItem("r3", "lhp-b", "t3"),
      makeItem("r4", "lhp-b", "t2"),
    ]

    const groups = groupRekomendasiByLhp(items)

    expect(groups.map((g) => g.pelaporan.id)).toEqual(["lhp-b", "lhp-a"])
    expect(groups[0].temuan.map((t) => t.temuan.id)).toEqual(["t2", "t3"])
  })
})
