import { useWindowVirtualizer, type Virtualizer } from '@tanstack/vue-virtual'
import { computed, nextTick, onActivated, onDeactivated, onMounted, onUnmounted, ref, watch, type Ref } from 'vue'
import type { SummaryPackage } from '../lib/types.ts'

export function usePackageRows(body: Ref<HTMLTableSectionElement | null>, packages: () => SummaryPackage[]) {
  const active = ref(false)
  const scrollMargin = ref(0)
  const compact = window.matchMedia('(max-width: 840px)')
  let viewportWidth = window.innerWidth
  let centerIndex: number | undefined
  let activationFrame: number

  const virtualizer = useWindowVirtualizer<HTMLTableRowElement, string>(computed(() => {
    const items = packages()
    return {
      count: items.length,
      getScrollElement: () => active.value ? window : null,
      getItemKey: (index: number) => items[index].name,
      estimateSize: () => compact.matches ? 100 : 70,
      measureElement: (row: HTMLTableRowElement, entry: ResizeObserverEntry | undefined) =>
        entry?.borderBoxSize?.[0]?.blockSize ?? row.getBoundingClientRect().height,
      onChange(list: Virtualizer<Window, HTMLTableRowElement, string>) {
        if (!active.value || viewportWidth !== window.innerWidth) return
        const y = list.scrollOffset ?? 0
        centerIndex = y > scrollMargin.value ? list.getVirtualItemForOffset(y + window.innerHeight / 2)?.index : undefined
      },
      scrollMargin: scrollMargin.value,
      overscan: 8,
    }
  }))

  async function updateLayout() {
    if (!body.value?.isConnected) return
    scrollMargin.value = body.value.getBoundingClientRect().top + window.scrollY
    if (viewportWidth === window.innerWidth) return
    const anchor = centerIndex
    viewportWidth = window.innerWidth
    virtualizer.value.measure()
    if (anchor !== undefined) {
      await nextTick()
      virtualizer.value.scrollToIndex(anchor, { align: 'center' })
    }
  }

  function activate() {
    active.value = true
    updateLayout()
    window.addEventListener('resize', updateLayout)
  }

  function deactivate() {
    cancelAnimationFrame(activationFrame)
    active.value = false
    window.removeEventListener('resize', updateLayout)
  }

  onMounted(activate)
  onActivated(() => {
    if (!active.value) activationFrame = requestAnimationFrame(activate)
  })
  onDeactivated(deactivate)
  onUnmounted(deactivate)

  watch(packages, () => {
    if (window.scrollY > scrollMargin.value) virtualizer.value.scrollToOffset(0)
  })

  function measureRow(node: unknown) {
    virtualizer.value.measureElement(node instanceof HTMLTableRowElement ? node : null)
  }

  const rows = computed(() => {
    const items = packages()
    const visible = virtualizer.value.getVirtualItems()
    const total = virtualizer.value.getTotalSize()
    const last = visible.at(-1)
    return {
      before: visible.length ? visible[0].start - scrollMargin.value : 0,
      after: last ? total - (last.end - scrollMargin.value) : total,
      entries: visible.map(({ index }) => ({ index, pkg: items[index] })),
    }
  })

  return { rows, measureRow }
}
