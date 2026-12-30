import { describe, expect, it } from 'vitest'
import { packageIconURL } from './constants.ts'

describe('packageIconURL', () => {
  const repo = 'owner/repo@abc1234'
  const base = 'https://oss.b3logfile.com/package/owner/repo@abc1234/'

  it('uses the legacy PNG only when the stage omits icon', () => {
    expect(packageIconURL(repo, undefined)).toBe(base + 'icon.png')
    expect(packageIconURL(repo, '')).toBeUndefined()
  })

  it.each(['icon-0.7.1.png', 'logo.jpg', 'logo.JPEG', 'icon.webp', 'logo.AVIF'])(
    'preserves the declared filename %s',
    (icon) => expect(packageIconURL(repo, icon)).toBe(base + icon),
  )

  it('encodes the filename as a single path segment', () => {
    expect(packageIconURL(repo, '图 #1+%.webp')).toBe(base + '%E5%9B%BE%20%231%2B%25.webp')
  })

  it.each([null, 42, 'icon.svg', ' icon.png', 'icon.png ', '../icon.png', 'dir\\icon.jpg', '\0.png', '\ud800.png'])(
    'omits invalid icon %j',
    (icon) => expect(packageIconURL(repo, icon)).toBeUndefined(),
  )
})
