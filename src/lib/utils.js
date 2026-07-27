import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Home, HeartPulse, Tv, Car, BookOpen, Utensils, Smile, CreditCard, Circle, Wifi, Dumbbell, ShieldCheck, Building2, Zap, Music } from 'lucide-react'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0)
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  const [year, month, day] = dateStr.split('-')
  return `${day}/${month}/${year}`
}

export function getDaysUntil(dateStr) {
  if (!dateStr) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr + 'T00:00:00')
  return Math.round((target - today) / (1000 * 60 * 60 * 24))
}

export function getStatusFromDays(days, paid) {
  if (paid) return 'paid'
  if (days === null) return 'ok'
  if (days < 0) return 'overdue'
  if (days <= 5) return 'warning'
  return 'ok'
}

export function getNextDueDate(c) {
  if (c.recurrence === 'mensal') {
    const today = new Date()
    const d = new Date(today.getFullYear(), today.getMonth(), c.dueDay || 1)
    if (d < today) d.setMonth(d.getMonth() + 1)
    return d.toISOString().split('T')[0]
  }
  return c.dueDate || null
}

export function getDaysLabel(days) {
  if (days === null) return ''
  if (days < 0) return `${Math.abs(days)}d atrás`
  if (days === 0) return 'Hoje'
  if (days === 1) return 'Amanhã'
  return `${days} dias`
}

export const CATEGORIES = [
  { value: 'moradia',     label: 'Moradia',     color: '#6366f1', icon: Home },
  { value: 'saude',       label: 'Saúde',       color: '#22c55e', icon: HeartPulse },
  { value: 'assinatura',  label: 'Assinatura',  color: '#a855f7', icon: Tv },
  { value: 'transporte',  label: 'Transporte',  color: '#f59e0b', icon: Car },
  { value: 'educacao',    label: 'Educação',    color: '#3b82f6', icon: BookOpen },
  { value: 'alimentacao', label: 'Alimentação', color: '#f97316', icon: Utensils },
  { value: 'lazer',       label: 'Lazer',       color: '#ec4899', icon: Smile },
  { value: 'financeiro',  label: 'Financeiro',  color: '#14b8a6', icon: CreditCard },
  { value: 'outros',      label: 'Outros',      color: '#94a3b8', icon: Circle },
]

export const RECURRENCE = [
  { value: 'unica',  label: 'Única' },
  { value: 'mensal', label: 'Mensal' },
  { value: 'anual',  label: 'Anual' },
]

export const MONTH_NAMES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
export const DAY_NAMES_SHORT = ['DOM','SEG','TER','QUA','QUI','SEX','SÁB']
