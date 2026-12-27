import apiClient from './client'

export interface Market {
  stats: { market_cap?: number; volume?: number; btc?: number; eth?: number }
  fear_greed: { value?: number; label?: string }
  trending: { id: string; name: string; symbol: string }[]
}

const WATCHLIST = '/prices/user/watchlist/'
export const fetchMarket = () => apiClient.get<Market>('/prices/market/overview/').then((r) => r.data)
export const fetchWatchlist = () => apiClient.get<string[]>(WATCHLIST).then((r) => r.data)
export const addWatch = (slug: string) => apiClient.post<string[]>(WATCHLIST, { slug }).then((r) => r.data)
export const removeWatch = (slug: string) =>
  apiClient.delete<string[]>(WATCHLIST, { params: { slug } }).then((r) => r.data)
