export const SITE_REPO_URL = 'https://github.com/TCOTC/siyuan-bazaar-stats'
export const DATA_LICENSE_URL = `${SITE_REPO_URL}/blob/main/data/LICENSE`
export const BAZAAR_INDEX_URL = 'https://bazaar.b3logfile.com/bazaar/index.json'
export const BAZAAR_OSS_SERVER = 'https://oss.b3logfile.com'
export const RHY_VERSION_URL = 'https://siyuan-sync.b3logfile.com/apis/siyuan/version?ver=3.8.0'
export const USER_AGENT = 'siyuan-bazaar-stats/1.0 (+https://github.com/TCOTC/siyuan-bazaar-stats)'
export const CDN_BUCKET_SECONDS = 5 * 60

export function bazaarIndexURL(now = Date.now()): string {
  const bucket = Math.floor(now / 1000 / CDN_BUCKET_SECONDS)
  return `${BAZAAR_INDEX_URL}?t=${bucket}`
}

export function bazaarStageURL(hash: string, type: string): string {
  return `${BAZAAR_OSS_SERVER}/bazaar@${hash}/stage/${type}.json`
}

export function packageIconURL(repoWithHash: string, icon: unknown = 'icon.png'): string | undefined {
  if (
    typeof icon !== 'string' || icon !== icon.trim() ||
    /[/\\\p{Cc}\p{Cs}]/u.test(icon) || !/\.(png|jpe?g|webp|avif)$/i.test(icon)
  ) {
    return undefined
  }
  return `${BAZAAR_OSS_SERVER}/package/${repoWithHash}/${encodeURIComponent(icon)}`
}
