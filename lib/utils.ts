import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price)
}

export function formatChange(change: number, percent: number): string {
  const sign = change >= 0 ? '+' : ''
  return `${sign}${change.toFixed(2)} (${sign}${percent.toFixed(2)}%)`
}

export function formatMarketCap(value: number): string {
  if (value >= 1e12) return `₹${(value / 1e12).toFixed(2)}L Cr`
  if (value >= 1e7)  return `₹${(value / 1e7).toFixed(2)} Cr`
  if (value >= 1e5)  return `₹${(value / 1e5).toFixed(2)} L`
  return `₹${value.toFixed(2)}`
}

export function formatVolume(volume: number): string {
  if (volume >= 1e7) return `${(volume / 1e7).toFixed(2)} Cr`
  if (volume >= 1e5) return `${(volume / 1e5).toFixed(2)} L`
  if (volume >= 1e3) return `${(volume / 1e3).toFixed(2)}K`
  return volume.toString()
}

export function isPositive(value: number): boolean {
  return value >= 0
}
