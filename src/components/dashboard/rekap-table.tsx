import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const rekapOPD = [
  {
    nama: "Dinas Pendidikan dan Kebudayaan",
    total: 186,
    diterima: 132,
    menunggu: 26,
    revisi: 12,
    belum: 16,
    capaian: 71,
  },
  {
    nama: "Dinas Kesehatan",
    total: 154,
    diterima: 121,
    menunggu: 17,
    revisi: 7,
    belum: 9,
    capaian: 79,
  },
  {
    nama: "Dinas Pekerjaan Umum dan Penataan Ruang",
    total: 142,
    diterima: 96,
    menunggu: 22,
    revisi: 11,
    belum: 13,
    capaian: 68,
  },
  {
    nama: "Dinas Sosial",
    total: 118,
    diterima: 74,
    menunggu: 21,
    revisi: 9,
    belum: 14,
    capaian: 63,
  },
  {
    nama: "Dinas Pertanian dan Pangan",
    total: 104,
    diterima: 58,
    menunggu: 20,
    revisi: 12,
    belum: 14,
    capaian: 56,
  },
  {
    nama: "Sekretariat Daerah",
    total: 96,
    diterima: 61,
    menunggu: 15,
    revisi: 8,
    belum: 12,
    capaian: 64,
  },
]

export function RekapTable() {
  return (
    <Card className="gap-0 overflow-hidden rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)]">
      <CardHeader className="border-b border-[#e8eef4] px-5 py-4">
        <CardTitle className="text-[15px] font-semibold text-[#112438]">
          Rekapitulasi per Objek Pemeriksaan
        </CardTitle>
        <CardDescription className="text-[12.5px] text-[#6b7a88]">
          Capaian tindak lanjut rekomendasi berdasarkan OPD, periode 2026.
        </CardDescription>
        <CardAction>
          <Badge
            variant="outline"
            className="border-[#d3dce4] bg-[#f6f9fb] text-[11px] font-medium text-[#4a5a67]"
          >
            6 dari 34 OPD
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="px-0">
        <Table>
          <TableHeader className="bg-[#f6f9fb]">
            <TableRow className="border-[#e3eaf0] hover:bg-transparent">
              <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase first:pl-5">
                Objek Pemeriksaan
              </TableHead>
              <TableHead className="h-11 px-4 text-center text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase">
                Rekomendasi
              </TableHead>
              <TableHead className="hidden h-11 px-4 text-center text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase sm:table-cell">
                Diterima
              </TableHead>
              <TableHead className="hidden h-11 px-4 text-center text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase md:table-cell">
                Menunggu
              </TableHead>
              <TableHead className="hidden h-11 px-4 text-center text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase md:table-cell">
                Revisi
              </TableHead>
              <TableHead className="hidden h-11 px-4 text-center text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase lg:table-cell">
                Belum
              </TableHead>
              <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase last:pr-5">
                Capaian
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rekapOPD.map((row) => (
              <TableRow
                key={row.nama}
                className="border-[#edf1f5] hover:bg-[#f8fbfd]"
              >
                <TableCell className="px-4 py-3.5 text-[13px] font-medium whitespace-normal text-[#112438] first:pl-5">
                  {row.nama}
                </TableCell>
                <TableCell className="px-4 py-3.5 text-center text-[13px] font-semibold text-[#112438]">
                  {row.total}
                </TableCell>
                <TableCell className="hidden px-4 py-3.5 text-center text-[13px] text-[#2f7a4a] sm:table-cell">
                  {row.diterima}
                </TableCell>
                <TableCell className="hidden px-4 py-3.5 text-center text-[13px] text-[#a27b16] md:table-cell">
                  {row.menunggu}
                </TableCell>
                <TableCell className="hidden px-4 py-3.5 text-center text-[13px] text-[#b3473d] md:table-cell">
                  {row.revisi}
                </TableCell>
                <TableCell className="hidden px-4 py-3.5 text-center text-[13px] text-[#6b7a88] lg:table-cell">
                  {row.belum}
                </TableCell>
                <TableCell className="px-4 py-3.5 last:pr-5">
                  <div className="flex min-w-[120px] items-center gap-2.5">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#eef2f5]">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          row.capaian >= 70 ? "bg-[#2f7a4a]" : "bg-[#114898]"
                        )}
                        style={{ width: `${row.capaian}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-[12px] font-semibold text-[#112438]">
                      {row.capaian}%
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="flex flex-col gap-1 border-t border-[#e8eef4] px-5 py-3 text-[11.5px] text-[#6b7a88] sm:flex-row sm:items-center sm:justify-between">
          <span>Menampilkan 6 dari 34 objek pemeriksaan.</span>
          <span>Diperbarui 10 Desember 2026.</span>
        </div>
      </CardContent>
    </Card>
  )
}
