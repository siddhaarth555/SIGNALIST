export interface OHLCV {
  time: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export function calcSMA(data: number[], period: number): (number | null)[] {
  return data.map((_, i) => {
    if (i < period - 1) return null
    const slice = data.slice(i - period + 1, i + 1)
    return slice.reduce((a, b) => a + b, 0) / period
  })
}

export function calcEMA(data: number[], period: number): (number | null)[] {
  const k = 2 / (period + 1)
  const result: (number | null)[] = new Array(data.length).fill(null)
  if (data.length < period) return result
  let ema = data.slice(0, period).reduce((a, b) => a + b, 0) / period
  result[period - 1] = ema
  for (let i = period; i < data.length; i++) {
    ema = data[i] * k + ema * (1 - k)
    result[i] = ema
  }
  return result
}

export function calcRSI(closes: number[], period = 14): (number | null)[] {
  const result: (number | null)[] = new Array(closes.length).fill(null)
  if (closes.length < period + 1) return result
  let avgGain = 0, avgLoss = 0
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1]
    if (diff > 0) avgGain += diff
    else avgLoss -= diff
  }
  avgGain /= period
  avgLoss /= period
  result[period] = 100 - 100 / (1 + (avgLoss === 0 ? 100 : avgGain / avgLoss))
  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1]
    avgGain = (avgGain * (period - 1) + (diff > 0 ? diff : 0)) / period
    avgLoss = (avgLoss * (period - 1) + (diff < 0 ? -diff : 0)) / period
    result[i] = 100 - 100 / (1 + (avgLoss === 0 ? 100 : avgGain / avgLoss))
  }
  return result
}

export function calcMACD(closes: number[], fast = 12, slow = 26, signal = 9) {
  const emaFast = calcEMA(closes, fast)
  const emaSlow = calcEMA(closes, slow)
  const macdLine = closes.map((_, i) =>
    emaFast[i] != null && emaSlow[i] != null
      ? (emaFast[i] as number) - (emaSlow[i] as number)
      : null
  )
  const macdValues = macdLine.filter(v => v !== null) as number[]
  const signalRaw = calcEMA(macdValues, signal)
  const signalLine: (number | null)[] = new Array(closes.length).fill(null)
  const offset = closes.length - macdValues.length
  signalRaw.forEach((v, i) => { signalLine[offset + i] = v })
  const histogram = closes.map((_, i) =>
    macdLine[i] != null && signalLine[i] != null
      ? (macdLine[i] as number) - (signalLine[i] as number)
      : null
  )
  return { macdLine, signalLine, histogram }
}

export function calcBollingerBands(closes: number[], period = 20, multiplier = 2) {
  const sma = calcSMA(closes, period)
  return closes.map((_, i) => {
    if (sma[i] == null) return { upper: null, middle: null, lower: null }
    const slice = closes.slice(i - period + 1, i + 1)
    const mean = sma[i] as number
    const std = Math.sqrt(slice.reduce((a, b) => a + (b - mean) ** 2, 0) / period)
    return { upper: mean + multiplier * std, middle: mean, lower: mean - multiplier * std }
  })
}

export function calcOBV(closes: number[], volumes: number[]): number[] {
  const obv: number[] = [0]
  for (let i = 1; i < closes.length; i++) {
    const prev = obv[i - 1]
    if (closes[i] > closes[i - 1]) obv.push(prev + volumes[i])
    else if (closes[i] < closes[i - 1]) obv.push(prev - volumes[i])
    else obv.push(prev)
  }
  return obv
}

export function calcVWAP(data: OHLCV[]): number[] {
  let cumTPV = 0, cumVol = 0
  return data.map(d => {
    const tp = (d.high + d.low + d.close) / 3
    cumTPV += tp * d.volume
    cumVol += d.volume
    return cumVol === 0 ? d.close : cumTPV / cumVol
  })
}

export function getSignals(closes: number[], volumes: number[]) {
  if (closes.length < 30) return { rsi: null, macd: null, bb: null, overall: 'Neutral' }
  const rsiArr = calcRSI(closes)
  const rsi = rsiArr[rsiArr.length - 1]
  const { macdLine, signalLine } = calcMACD(closes)
  const lastMACD = macdLine[macdLine.length - 1]
  const lastSignal = signalLine[signalLine.length - 1]
  const bbArr = calcBollingerBands(closes)
  const lastBB = bbArr[bbArr.length - 1]
  const lastClose = closes[closes.length - 1]
  let bullish = 0, bearish = 0
  let rsiSignal = 'Neutral'
  if (rsi != null) {
    if (rsi < 30) { rsiSignal = 'Strong Buy'; bullish += 2 }
    else if (rsi < 45) { rsiSignal = 'Buy'; bullish++ }
    else if (rsi > 70) { rsiSignal = 'Strong Sell'; bearish += 2 }
    else if (rsi > 55) { rsiSignal = 'Sell'; bearish++ }
  }
  let macdSignal = 'Neutral'
  if (lastMACD != null && lastSignal != null) {
    if (lastMACD > lastSignal) { macdSignal = 'Buy'; bullish++ }
    else { macdSignal = 'Sell'; bearish++ }
  }
  let bbSignal = 'Neutral'
  if (lastBB.lower != null && lastBB.upper != null) {
    if (lastClose <= lastBB.lower) { bbSignal = 'Buy'; bullish++ }
    else if (lastClose >= lastBB.upper) { bbSignal = 'Sell'; bearish++ }
  }
  let overall = 'Neutral'
  if (bullish > bearish + 1) overall = 'Strong Buy'
  else if (bullish > bearish) overall = 'Buy'
  else if (bearish > bullish + 1) overall = 'Strong Sell'
  else if (bearish > bullish) overall = 'Sell'
  return {
    rsi: { value: rsi, signal: rsiSignal },
    macd: { value: lastMACD, signal: macdSignal },
    bb: { signal: bbSignal, upper: lastBB.upper, lower: lastBB.lower },
    overall,
  }
}