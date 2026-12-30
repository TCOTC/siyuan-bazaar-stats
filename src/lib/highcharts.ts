import Highcharts from 'highcharts'
import 'highcharts/modules/accessibility'

Highcharts.setOptions({
  time: { timezone: 'Asia/Shanghai' },
  chart: {
    backgroundColor: 'transparent',
    style: { fontFamily: 'inherit' },
  },
  lang: {
    resetZoom: '重置缩放',
    thousandsSep: ',',
    shortMonths: Array.from({ length: 12 }, (_, index) => `${index + 1}月`),
  },
  title: { text: undefined },
  tooltip: {
    backgroundColor: '#17272f',
    borderWidth: 0,
    borderRadius: 8,
    style: { color: '#ffffff', fontFamily: 'inherit' },
    xDateFormat: '%Y-%m-%d %H:%M',
  },
  plotOptions: {
    series: {
      animation: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 280 },
      states: { inactive: { opacity: 1 } },
    },
  },
  credits: { href: 'https://www.highcharts.com', text: 'Highcharts' },
})

export default Highcharts
