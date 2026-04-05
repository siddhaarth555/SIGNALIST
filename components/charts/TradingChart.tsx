'use client'
import { useEffect, useRef } from 'react'

interface CandleData {
  time: string
  open: number
  high: number
  low: number
  close: number
  volume?: number
}

interface Props {
  ticker: string
  data?: CandleData[]
}

export default function TradingChart({ ticker, data }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<any>(null)

  useEffect(() => {
    if (!containerRef.current || !data || data.length === 0) return

    let chart: any
    let candleSeries: any
    let volumeSeries: any

    const init = async () => {
      try {
        // Remove old chart if exists
        if (chartRef.current) {
          chartRef.current.remove()
          chartRef.current = null
        }

        const { createChart } = await import('lightweight-charts')

        const isDark = document.documentElement.classList.contains('dark')
        const bg = isDark ? '#111827' : '#ffffff'
        const gridColor = isDark ? '#1e293b' : '#f1f5f9'
        const textColor = isDark ? '#94a3b8' : '#64748b'
        const borderColor = isDark ? '#1e293b' : '#e2e8f0'

        chart = createChart(containerRef.current!, {
          width: containerRef.current!.clientWidth,
          height: 340,
          layout: {
            background: { color: bg },
            textColor,
          },
          grid: {
            vertLines: { color: gridColor },
            horzLines: { color: gridColor },
          },
          rightPriceScale: {
            borderColor,
            scaleMargins: { top: 0.1, bottom: 0.2 },
          },
          timeScale: {
            borderColor,
            timeVisible: true,
            secondsVisible: false,
          },
          crosshair: { mode: 1 },
          handleScroll: true,
          handleScale: true,
        })

        chartRef.current = chart

        // Candlestick series
        candleSeries = chart.addCandlestickSeries({
          upColor: '#00c076',
          downColor: '#ff4757',
          borderUpColor: '#00c076',
          borderDownColor: '#ff4757',
          wickUpColor: '#00c076',
          wickDownColor: '#ff4757',
        })

        // Volume series
        volumeSeries = chart.addHistogramSeries({
          priceFormat: { type: 'volume' },
          priceScaleId: 'volume',
          scaleMargins: { top: 0.85, bottom: 0 },
        })

        chart.priceScale('volume').applyOptions({
          scaleMargins: { top: 0.85, bottom: 0 },
        })

        // Sort and set data
        const sorted = [...data].sort((a, b) => a.time.localeCompare(b.time))
        
        candleSeries.setData(sorted.map(d => ({
          time: d.time,
          open: d.open,
          high: d.high,
          low: d.low,
          close: d.close,
        })))

        volumeSeries.setData(sorted.map(d => ({
          time: d.time,
          value: d.volume || 0,
          color: d.close >= d.open ? 'rgba(0,192,118,0.4)' : 'rgba(255,71,87,0.4)',
        })))

        chart.timeScale().fitContent()

        const handleResize = () => {
          if (containerRef.current && chart) {
            chart.applyOptions({ width: containerRef.current.clientWidth })
          }
        }
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
      } catch (e) {
        console.error('Chart error:', e)
      }
    }

    init()

    return () => {
      if (chartRef.current) {
        try { chartRef.current.remove() } catch {}
        chartRef.current = null
      }
    }
  }, [data, ticker])

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div
        ref={containerRef}
        style={{ width: '100%', height: '340px', borderRadius: '8px', overflow: 'hidden' }}
      />
      {(!data || data.length === 0) && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          color: 'var(--text-muted)', fontSize: '13px'
        }}>
          Loading chart…
        </div>
      )}
    </div>
  )
}