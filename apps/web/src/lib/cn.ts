import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));

export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Something went wrong';
