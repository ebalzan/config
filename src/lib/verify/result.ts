export interface Result {
  area: string
  ok: boolean
  message: string
}

export const pass = (area: string, message: string): Result => ({ area, ok: true, message })
export const fail = (area: string, message: string): Result => ({ area, ok: false, message })
