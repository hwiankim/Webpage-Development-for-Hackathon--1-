import { format, parseISO, differenceInDays, isBefore, isAfter } from 'date-fns';
import { ko } from 'date-fns/locale';

export function formatDate(dateString: string): string {
  try {
    const date = parseISO(dateString);
    return format(date, 'yyyy.MM.dd HH:mm', { locale: ko });
  } catch {
    return dateString;
  }
}

export function formatDateShort(dateString: string): string {
  try {
    const date = parseISO(dateString);
    return format(date, 'yyyy.MM.dd', { locale: ko });
  } catch {
    return dateString;
  }
}

export function getDaysRemaining(dateString: string): number {
  try {
    const date = parseISO(dateString);
    const now = new Date();
    return differenceInDays(date, now);
  } catch {
    return 0;
  }
}

export function getDaysUntilStart(dateString: string): number {
  try {
    const date = parseISO(dateString);
    const now = new Date();
    return differenceInDays(date, now);
  } catch {
    return 0;
  }
}

// Calculate actual status based on dates
export function calculateStatus(startAt: string | undefined, submissionDeadline: string, endDate: string): 'upcoming' | 'ongoing' | 'ended' {
  try {
    const now = new Date();
    const end = parseISO(endDate);
    
    // If end date has passed, it's ended
    if (isAfter(now, end)) {
      return 'ended';
    }
    
    // If there's a start date and it hasn't started yet, it's upcoming
    if (startAt) {
      const start = parseISO(startAt);
      if (isBefore(now, start)) {
        return 'upcoming';
      }
    }
    
    // Otherwise, it's ongoing
    return 'ongoing';
  } catch {
    return 'ongoing';
  }
}

export function getStatusText(status: string): string {
  switch (status) {
    case 'upcoming':
      return '예정';
    case 'ongoing':
      return '진행중';
    case 'ended':
      return '종료';
    default:
      return status;
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'upcoming':
      return 'bg-blue-100 text-blue-700';
    case 'ongoing':
      return 'bg-green-100 text-green-700';
    case 'ended':
      return 'bg-gray-100 text-gray-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ko-KR').format(amount);
}