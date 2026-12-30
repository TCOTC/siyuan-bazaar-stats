import { ref, shallowRef, watch } from 'vue'

export function useStatistics<T>(path: () => string, missingMessage: string) {
  const data = shallowRef<T>()
  const error = ref('')
  const request = ref(0)

  watch([path, request], async ([file], _, onCleanup) => {
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    error.value = ''
    data.value = undefined
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}data/${file}`, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })
      if (response.status === 404 || (response.ok && response.headers.get('content-type')?.includes('text/html'))) {
        error.value = missingMessage
      } else if (!response.ok) {
        error.value = `统计数据加载失败（HTTP ${response.status}）`
      } else {
        const result = await response.json() as T
        if (!controller.signal.aborted) data.value = result
      }
    } catch {
      if (!controller.signal.aborted) error.value = '统计数据加载失败，请稍后重试'
    }
  }, { immediate: true })

  function retry() {
    request.value++
  }

  return { data, error, retry }
}
