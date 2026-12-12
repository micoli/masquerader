export const formatRate = (bytesPerSecond: number): string => `${(bytesPerSecond / 1024).toFixed(1)} kB/s`
