import { getToken, TOKEN_KEY } from "./token"

export { TOKEN_KEY }

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"

export interface User {
  id: string
  nama_lengkap: string
  username: string
  email: string | null
  roles: string[]
  objek_pengawasan_id: string | null
}

export interface LoginResponse {
  token: string
  user: User
}

export interface CaptchaChallenge {
  key: string
  img: string
}

export type TindakLanjutStatus =
  | "DIKIRIM"
  | "MENUNGGU_VERIFIKASI"
  | "DITERIMA"
  | "DITOLAK"

export interface Bukti {
  id: string
  tindak_lanjut_id: string
  original_name: string
  mime_type: string
  file_size: number
  download_url: string
  created_at: string
}

export interface RiwayatTindakLanjut {
  id: string
  tindak_lanjut_id: string
  status: TindakLanjutStatus
  alasan: string | null
  aktor_id: string
  created_at: string
  updated_at: string
  aktor?: {
    id: string
    nama_lengkap: string
  } | null
}

export interface TindakLanjut {
  id: string
  rekomendasi_id: string
  uraian: string
  status: TindakLanjutStatus
  tenggat: string | null
  created_by: string
  verified_by: string | null
  verified_at: string | null
  alasan_penolakan: string | null
  bukti: Bukti[]
  riwayat?: RiwayatTindakLanjut[]
  created_at: string
  updated_at: string
  rekomendasi: {
    id: string
    uraian_rekomendasi: string
    temuan: {
      id: string
      judul_temuan: string
      pelaporan_penugasan: {
        rencana_penugasan: {
          judul_rencana_penugasan: string
          objek_pengawasan: {
            id: string
            kode: string
            nama: string
          }
        }
      }
    }
  }
}

export interface Paginated<T> {
  current_page: number
  data: T[]
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface PelaporanLhp {
  id: string
  rencana_penugasan_id: string
  nomor_lhp: string
  tanggal_lhp: string
  judul_penugasan: string
  no_st: string
  objek_pengawasan: string
  jenis_penugasan: string
  temuan_count: number
  rekomendasi_count: number
}

export type PelaporanLhpDetail = Omit<
  PelaporanLhp,
  "temuan_count" | "rekomendasi_count"
>

export interface RekomendasiLhp {
  id: string
  uraian_rekomendasi: string
  created_by: string
  created_at: string
  tindak_lanjut: {
    id: string
    status: TindakLanjutStatus
    alasan_penolakan: string | null
  } | null
}

export interface TemuanLhp {
  id: string
  judul_temuan: string
  uraian: string
  created_by: string
  created_at: string
  rekomendasi: RekomendasiLhp[]
}

export interface DokumenLhp {
  original_name: string
  versi: number
  tanggal_surat: string
  is_signed: boolean
  stream_url: string
  download_url: string
}

export interface PelaporanLhpDetailResponse {
  pelaporan: PelaporanLhpDetail
  dokumen?: DokumenLhp | null
  temuan: TemuanLhp[]
}

export interface DokumenNhp {
  id: string
  versi: number
  tanggal_surat: string | null
  original_name: string
  keterangan: string | null
  is_signed: boolean
  stream_url: string
  download_url: string
}

export interface Nhp {
  id: string
  rencana_penugasan_id: string | null
  no_st: string | null
  tanggal_no_st: string | null
  judul_penugasan: string | null
  objek_pengawasan: string | null
  jenis_penugasan: string | null
  tanggal_nhp: string | null
  status: string
  status_label: string
  tenggat_tanggapan: string | null
  sisa_hari_tanggapan: number
  is_tenggat_expired: boolean
  is_dianggap_setuju: boolean
  can_kirim_tanggapan: boolean
  has_berita_acara: boolean
  has_tanggapan: boolean
}

export interface NhpDetailResponse {
  rencana: {
    id: string
    no_st: string | null
    tanggal_no_st_keluar: string | null
    judul_penugasan: string | null
    objek_pengawasan: string | null
    jenis_penugasan: string | null
  }
  pelaporan: {
    id: string
    status: string
    status_label: string
    tanggal_nhp: string | null
    catatan_terakhir: string | null
    tenggat_tanggapan: string | null
    sisa_hari_tanggapan: number
    is_tenggat_expired: boolean
    is_dianggap_setuju: boolean
  }
  dokumen: DokumenNhp
  berita_acara: DokumenNhp | null
  tanggapan: DokumenNhp | null
  can_kirim_tanggapan: boolean
}

export interface RekomendasiTindakLanjut {
  id: string
  status: TindakLanjutStatus
  alasan_penolakan: string | null
}

export interface Rekomendasi {
  id: string
  uraian_rekomendasi: string
  temuan: {
    id: string
    judul_temuan: string
    uraian: string
  }
  pelaporan: {
    id: string
    nomor_lhp: string
    tanggal_lhp: string
    judul_penugasan: string
  }
  tindak_lanjut: RekomendasiTindakLanjut | null
}

export interface TindakLanjutInput {
  uraian: string
}

export type VerifikasiHasil = "diterima" | "ditolak"

export interface VerifikasiTindakLanjutInput {
  hasil: VerifikasiHasil
  alasan?: string
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors?: Record<string, string[]>,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export class NetworkError extends Error {
  constructor(message = "Tidak dapat terhubung ke server.") {
    super(message)
    this.name = "NetworkError"
  }
}

interface RequestOptions {
  method?: string
  body?: unknown
}

function readError(data: unknown, status: number): ApiError {
  const message =
    data !== null &&
    typeof data === "object" &&
    typeof (data as { message?: unknown }).message === "string"
      ? (data as { message: string }).message
      : `Request failed with status ${status}`

  const errors =
    data !== null &&
    typeof data === "object" &&
    typeof (data as { errors?: unknown }).errors === "object" &&
    (data as { errors: unknown }).errors !== null
      ? ((data as { errors: Record<string, string[]> }).errors)
      : undefined

  return new ApiError(status, message, errors)
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response: Response

  const token = getToken()
  const isFormData = options.body instanceof FormData
  const headers: Record<string, string> = { Accept: "application/json" }
  if (!isFormData) {
    headers["Content-Type"] = "application/json"
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body:
        options.body === undefined
          ? undefined
          : isFormData
            ? (options.body as FormData)
            : JSON.stringify(options.body),
    })
  } catch {
    throw new NetworkError()
  }

  const data: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    throw readError(data, response.status)
  }

  return data as T
}

async function fetchBlob(url: string, accept: string): Promise<Blob> {
  const token = getToken()
  const headers: Record<string, string> = { Accept: accept }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(url, { headers })
  } catch {
    throw new NetworkError()
  }

  if (!response.ok) {
    throw readError(await response.json().catch(() => null), response.status)
  }

  return response.blob()
}

export async function downloadBuktiTindakLanjut(
  tindakLanjutId: string,
  buktiId: string,
): Promise<Blob> {
  return fetchBlob(
    `${API_BASE_URL}/tindak-lanjut/${encodeURIComponent(tindakLanjutId)}/bukti/${encodeURIComponent(buktiId)}`,
    "application/json",
  )
}

export async function fetchDokumenLhpBlob(url: string): Promise<Blob> {
  return fetchBlob(url, "application/pdf")
}

export async function getCaptcha(): Promise<CaptchaChallenge> {
  return request<CaptchaChallenge>("/captcha")
}

export async function login(credentials: {
  login: string
  password: string
  captcha_key: string
  captcha: string
}): Promise<LoginResponse> {
  return request<LoginResponse>("/login", {
    method: "POST",
    body: credentials,
  })
}

export async function me(): Promise<User> {
  const data = await request<{ user: User }>("/me")
  return data.user
}

export async function getTindakLanjutList(): Promise<TindakLanjut[]> {
  const data = await request<{ data: TindakLanjut[] }>("/tindak-lanjut")
  return data.data
}

export async function logout(): Promise<void> {
  await request<{ message: string }>("/logout", { method: "POST" })
}

export async function getPelaporanLhpList(
  params: { search?: string; page?: number; per_page?: number } = {},
): Promise<Paginated<PelaporanLhp>> {
  const query = new URLSearchParams()
  if (params.search) query.set("search", params.search)
  if (params.page) query.set("page", String(params.page))
  if (params.per_page) query.set("per_page", String(params.per_page))

  const suffix = query.toString()
  return request<Paginated<PelaporanLhp>>(
    `/pelaporan-penugasan${suffix ? `?${suffix}` : ""}`,
  )
}

export async function getPelaporanLhpDetail(
  id: string,
): Promise<PelaporanLhpDetailResponse> {
  return request<PelaporanLhpDetailResponse>(
    `/pelaporan-penugasan/${encodeURIComponent(id)}`,
  )
}

export async function getNhpList(
  params: { search?: string; page?: number; per_page?: number } = {},
): Promise<Paginated<Nhp>> {
  const query = new URLSearchParams()
  if (params.search) query.set("search", params.search)
  if (params.page) query.set("page", String(params.page))
  if (params.per_page) query.set("per_page", String(params.per_page))

  const suffix = query.toString()
  return request<Paginated<Nhp>>(`/nhp${suffix ? `?${suffix}` : ""}`)
}

export async function getNhpDetail(id: string): Promise<NhpDetailResponse> {
  return request<NhpDetailResponse>(`/nhp/${encodeURIComponent(id)}`)
}

export async function kirimTanggapanNhp(
  id: string,
  input: { file_tanggapan: File; catatan?: string },
): Promise<NhpDetailResponse> {
  const form = new FormData()
  form.append("file_tanggapan", input.file_tanggapan)
  if (input.catatan) {
    form.append("catatan", input.catatan)
  }

  return request<NhpDetailResponse>(
    `/nhp/${encodeURIComponent(id)}/tanggapan`,
    { method: "POST", body: form },
  )
}

export async function getRekomendasiList(
  params: { page?: number; per_page?: number } = {},
): Promise<Paginated<Rekomendasi>> {
  const query = new URLSearchParams()
  if (params.page) query.set("page", String(params.page))
  if (params.per_page) query.set("per_page", String(params.per_page))

  const suffix = query.toString()
  return request<Paginated<Rekomendasi>>(
    `/rekomendasi${suffix ? `?${suffix}` : ""}`,
  )
}

const REKOMENDASI_PER_PAGE = 50

export async function getAllRekomendasi(): Promise<Rekomendasi[]> {
  const first = await getRekomendasiList({ page: 1, per_page: REKOMENDASI_PER_PAGE })
  const items = [...first.data]

  for (let page = 2; page <= first.last_page; page++) {
    const next = await getRekomendasiList({
      page,
      per_page: REKOMENDASI_PER_PAGE,
    })
    items.push(...next.data)
  }

  return items
}

export async function getTindakLanjutDetail(id: string): Promise<TindakLanjut> {
  const data = await request<{ data: TindakLanjut }>(
    `/tindak-lanjut/${encodeURIComponent(id)}`,
  )
  return data.data
}

function toBuktiFormData(files: File[], fields: Record<string, string> = {}): FormData {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    form.append(key, value)
  }
  for (const file of files) {
    form.append("bukti[]", file)
  }
  return form
}

export async function createTindakLanjut(
  input: TindakLanjutInput & { rekomendasi_id: string; bukti?: File[] },
): Promise<void> {
  const { bukti, ...fields } = input
  if (bukti && bukti.length > 0) {
    await request<unknown>("/tindak-lanjut", {
      method: "POST",
      body: toBuktiFormData(bukti, fields),
    })
    return
  }
  await request<unknown>("/tindak-lanjut", { method: "POST", body: fields })
}

export async function updateTindakLanjut(
  id: string,
  input: TindakLanjutInput,
): Promise<void> {
  await request<unknown>(`/tindak-lanjut/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: input,
  })
}

export async function deleteTindakLanjut(id: string): Promise<void> {
  await request<null>(`/tindak-lanjut/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}

export async function kirimUlangTindakLanjut(
  id: string,
  input: { uraian?: string; bukti?: File[] } = {},
): Promise<void> {
  const path = `/tindak-lanjut/${encodeURIComponent(id)}/kirim-ulang`
  if (input.bukti && input.bukti.length > 0) {
    await request<unknown>(path, {
      method: "POST",
      body: toBuktiFormData(input.bukti, input.uraian ? { uraian: input.uraian } : {}),
    })
    return
  }
  await request<unknown>(path, {
    method: "POST",
    body: input.uraian ? { uraian: input.uraian } : undefined,
  })
}

export async function uploadBuktiTindakLanjut(
  id: string,
  files: File[],
): Promise<void> {
  await request<unknown>(`/tindak-lanjut/${encodeURIComponent(id)}/bukti`, {
    method: "POST",
    body: toBuktiFormData(files),
  })
}

export async function deleteBuktiTindakLanjut(
  tindakLanjutId: string,
  buktiId: string,
): Promise<void> {
  await request<null>(
    `/tindak-lanjut/${encodeURIComponent(tindakLanjutId)}/bukti/${encodeURIComponent(buktiId)}`,
    { method: "DELETE" },
  )
}

export async function verifikasiTindakLanjut(
  id: string,
  input: VerifikasiTindakLanjutInput,
): Promise<TindakLanjut> {
  const data = await request<{ data: TindakLanjut }>(
    `/tindak-lanjut/${encodeURIComponent(id)}/verifikasi`,
    {
      method: "POST",
      body: input,
    },
  )
  return data.data
}
