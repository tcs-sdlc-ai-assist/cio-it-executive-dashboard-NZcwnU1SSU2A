import {
  formatCurrency,
  formatCurrencyFull,
  formatPercentage,
  formatNumber,
  formatNumberAbbreviated,
  formatDate,
  formatMonth,
  computeVariance,
  computeVariancePercentage,
  formatVariance,
  formatHeadcount,
  formatCostPerHead,
  formatRagStatus,
  formatTrend,
  formatYoYChange,
  clampValue,
} from './formatters';

describe('formatCurrency', () => {
  describe('abbreviation for large values', () => {
    it('formats billions correctly', () => {
      expect(formatCurrency(1500000000)).toBe('$1.5B');
    });

    it('formats millions correctly', () => {
      expect(formatCurrency(1500000)).toBe('$1.5M');
    });

    it('formats exact millions correctly', () => {
      expect(formatCurrency(8500000)).toBe('$8.5M');
    });

    it('formats thousands correctly', () => {
      expect(formatCurrency(500000)).toBe('$500K');
    });

    it('formats exact thousands correctly', () => {
      expect(formatCurrency(1000)).toBe('$1K');
    });

    it('formats small values without abbreviation', () => {
      expect(formatCurrency(500)).toBe('$500');
    });

    it('formats zero correctly', () => {
      expect(formatCurrency(0)).toBe('$0');
    });
  });

  describe('negative values', () => {
    it('formats negative millions correctly', () => {
      expect(formatCurrency(-1500000)).toBe('-$1.5M');
    });

    it('formats negative thousands correctly', () => {
      expect(formatCurrency(-500000)).toBe('-$500K');
    });

    it('formats negative small values correctly', () => {
      expect(formatCurrency(-500)).toBe('-$500');
    });
  });

  describe('edge cases', () => {
    it('returns $0 for null', () => {
      expect(formatCurrency(null)).toBe('$0');
    });

    it('returns $0 for undefined', () => {
      expect(formatCurrency(undefined)).toBe('$0');
    });

    it('returns $0 for NaN', () => {
      expect(formatCurrency(NaN)).toBe('$0');
    });
  });

  describe('custom options', () => {
    it('uses custom prefix', () => {
      expect(formatCurrency(1500000, { prefix: '€' })).toBe('€1.5M');
    });

    it('uses custom decimals', () => {
      expect(formatCurrency(1234567, { decimals: 2 })).toBe('$1.23M');
    });

    it('disables abbreviation', () => {
      const result = formatCurrency(1500000, { abbreviate: false });
      expect(result).toBe('$1,500,000');
    });

    it('disables abbreviation for thousands', () => {
      const result = formatCurrency(1500, { abbreviate: false });
      expect(result).toBe('$1,500');
    });
  });
});

describe('formatCurrencyFull', () => {
  it('formats a large number with commas and decimals', () => {
    expect(formatCurrencyFull(1500000)).toBe('$1,500,000.00');
  });

  it('formats zero correctly', () => {
    expect(formatCurrencyFull(0)).toBe('$0.00');
  });

  it('formats negative values correctly', () => {
    expect(formatCurrencyFull(-500000)).toBe('-$500,000.00');
  });

  it('returns $0.00 for null', () => {
    expect(formatCurrencyFull(null)).toBe('$0.00');
  });

  it('returns $0.00 for undefined', () => {
    expect(formatCurrencyFull(undefined)).toBe('$0.00');
  });

  it('returns $0.00 for NaN', () => {
    expect(formatCurrencyFull(NaN)).toBe('$0.00');
  });

  it('uses custom prefix', () => {
    expect(formatCurrencyFull(1000, { prefix: '£' })).toBe('£1,000.00');
  });

  it('uses custom decimals', () => {
    expect(formatCurrencyFull(1000, { decimals: 0 })).toBe('$1,000');
  });
});

describe('formatPercentage', () => {
  it('formats a percentage value', () => {
    expect(formatPercentage(85.5)).toBe('85.5%');
  });

  it('formats zero correctly', () => {
    expect(formatPercentage(0)).toBe('0.0%');
  });

  it('formats 100 correctly', () => {
    expect(formatPercentage(100)).toBe('100.0%');
  });

  it('formats negative percentage', () => {
    expect(formatPercentage(-5.2)).toBe('-5.2%');
  });

  it('returns 0% for null', () => {
    expect(formatPercentage(null)).toBe('0%');
  });

  it('returns 0% for undefined', () => {
    expect(formatPercentage(undefined)).toBe('0%');
  });

  it('returns 0% for NaN', () => {
    expect(formatPercentage(NaN)).toBe('0%');
  });

  it('uses custom decimals', () => {
    expect(formatPercentage(85.567, { decimals: 2 })).toBe('85.57%');
  });

  it('converts decimal to percentage when isDecimal is true', () => {
    expect(formatPercentage(0.855, { isDecimal: true })).toBe('85.5%');
  });

  it('shows positive sign when showSign is true', () => {
    expect(formatPercentage(5.2, { showSign: true })).toBe('+5.2%');
  });

  it('does not show sign for negative values with showSign', () => {
    expect(formatPercentage(-5.2, { showSign: true })).toBe('-5.2%');
  });

  it('does not show sign for zero with showSign', () => {
    expect(formatPercentage(0, { showSign: true })).toBe('0.0%');
  });
});

describe('formatNumber', () => {
  it('formats a number with commas', () => {
    expect(formatNumber(1500000)).toBe('1,500,000');
  });

  it('formats zero correctly', () => {
    expect(formatNumber(0)).toBe('0');
  });

  it('formats small numbers without commas', () => {
    expect(formatNumber(500)).toBe('500');
  });

  it('returns 0 for null', () => {
    expect(formatNumber(null)).toBe('0');
  });

  it('returns 0 for undefined', () => {
    expect(formatNumber(undefined)).toBe('0');
  });

  it('returns 0 for NaN', () => {
    expect(formatNumber(NaN)).toBe('0');
  });

  it('uses custom decimals', () => {
    expect(formatNumber(1234.567, { decimals: 2 })).toBe('1,234.57');
  });

  it('formats with zero decimals by default', () => {
    expect(formatNumber(1234.567)).toBe('1,235');
  });
});

describe('formatNumberAbbreviated', () => {
  it('formats billions', () => {
    expect(formatNumberAbbreviated(2500000000)).toBe('2.5B');
  });

  it('formats millions', () => {
    expect(formatNumberAbbreviated(1500000)).toBe('1.5M');
  });

  it('formats thousands', () => {
    expect(formatNumberAbbreviated(1500)).toBe('1.5K');
  });

  it('formats small values without abbreviation', () => {
    expect(formatNumberAbbreviated(500)).toBe('500');
  });

  it('formats zero correctly', () => {
    expect(formatNumberAbbreviated(0)).toBe('0');
  });

  it('formats negative millions', () => {
    expect(formatNumberAbbreviated(-1500000)).toBe('-1.5M');
  });

  it('returns 0 for null', () => {
    expect(formatNumberAbbreviated(null)).toBe('0');
  });

  it('returns 0 for undefined', () => {
    expect(formatNumberAbbreviated(undefined)).toBe('0');
  });

  it('returns 0 for NaN', () => {
    expect(formatNumberAbbreviated(NaN)).toBe('0');
  });

  it('uses custom decimals', () => {
    expect(formatNumberAbbreviated(1234567, 2)).toBe('1.23M');
  });
});

describe('formatDate', () => {
  it('formats a date string in medium format by default', () => {
    const result = formatDate('2024-03-15');
    expect(result).toContain('Mar');
    expect(result).toContain('15');
    expect(result).toContain('2024');
  });

  it('formats a Date object', () => {
    const date = new Date(2024, 2, 15);
    const result = formatDate(date);
    expect(result).toContain('Mar');
    expect(result).toContain('15');
    expect(result).toContain('2024');
  });

  it('formats in short format', () => {
    const result = formatDate('2024-03-15', { format: 'short' });
    expect(result).toContain('15');
  });

  it('formats in long format', () => {
    const result = formatDate('2024-03-15', { format: 'long' });
    expect(result).toContain('March');
    expect(result).toContain('15');
    expect(result).toContain('2024');
  });

  it('returns empty string for null', () => {
    expect(formatDate(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(formatDate(undefined)).toBe('');
  });

  it('returns empty string for empty string', () => {
    expect(formatDate('')).toBe('');
  });

  it('returns the original string for an invalid date', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });
});

describe('formatMonth', () => {
  it('formats a month string in short format by default', () => {
    const result = formatMonth('2024-03');
    expect(result).toContain('Mar');
    expect(result).toContain('2024');
  });

  it('formats a month string in long format', () => {
    const result = formatMonth('2024-03', { short: false });
    expect(result).toContain('March');
    expect(result).toContain('2024');
  });

  it('formats January correctly', () => {
    const result = formatMonth('2024-01');
    expect(result).toContain('Jan');
    expect(result).toContain('2024');
  });

  it('formats December correctly', () => {
    const result = formatMonth('2024-12');
    expect(result).toContain('Dec');
    expect(result).toContain('2024');
  });

  it('returns empty string for null', () => {
    expect(formatMonth(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(formatMonth(undefined)).toBe('');
  });

  it('returns empty string for empty string', () => {
    expect(formatMonth('')).toBe('');
  });

  it('returns original string for invalid format', () => {
    expect(formatMonth('invalid')).toBe('invalid');
  });

  it('returns original string for invalid month number', () => {
    expect(formatMonth('2024-13')).toBe('2024-13');
  });

  it('returns original string for month 00', () => {
    expect(formatMonth('2024-00')).toBe('2024-00');
  });
});

describe('computeVariance', () => {
  it('computes positive variance', () => {
    expect(computeVariance(100, 80)).toBe(20);
  });

  it('computes negative variance', () => {
    expect(computeVariance(80, 100)).toBe(-20);
  });

  it('computes zero variance', () => {
    expect(computeVariance(100, 100)).toBe(0);
  });

  it('returns 0 for null actual', () => {
    expect(computeVariance(null, 100)).toBe(0);
  });

  it('returns 0 for null target', () => {
    expect(computeVariance(100, null)).toBe(0);
  });

  it('returns 0 for undefined actual', () => {
    expect(computeVariance(undefined, 100)).toBe(0);
  });

  it('returns 0 for NaN actual', () => {
    expect(computeVariance(NaN, 100)).toBe(0);
  });

  it('rounds to 2 decimal places', () => {
    expect(computeVariance(100.555, 100.111)).toBe(0.44);
  });
});

describe('computeVariancePercentage', () => {
  it('computes positive variance percentage', () => {
    expect(computeVariancePercentage(120, 100)).toBe(20);
  });

  it('computes negative variance percentage', () => {
    expect(computeVariancePercentage(80, 100)).toBe(-20);
  });

  it('computes zero variance percentage', () => {
    expect(computeVariancePercentage(100, 100)).toBe(0);
  });

  it('returns 0 for zero target', () => {
    expect(computeVariancePercentage(100, 0)).toBe(0);
  });

  it('returns 0 for null target', () => {
    expect(computeVariancePercentage(100, null)).toBe(0);
  });

  it('returns 0 for null actual', () => {
    expect(computeVariancePercentage(null, 100)).toBe(0);
  });

  it('returns 0 for undefined actual', () => {
    expect(computeVariancePercentage(undefined, 100)).toBe(0);
  });

  it('returns 0 for NaN target', () => {
    expect(computeVariancePercentage(100, NaN)).toBe(0);
  });
});

describe('formatVariance', () => {
  it('formats positive currency variance with + sign', () => {
    const result = formatVariance(500000);
    expect(result).toContain('+');
    expect(result).toContain('$');
  });

  it('formats negative currency variance', () => {
    const result = formatVariance(-500000);
    expect(result).toContain('-');
    expect(result).toContain('$');
  });

  it('formats zero variance', () => {
    const result = formatVariance(0);
    expect(result).toBe('$0');
  });

  it('formats percentage variance', () => {
    const result = formatVariance(5.2, { isPercentage: true });
    expect(result).toContain('+5.2%');
  });

  it('formats negative percentage variance', () => {
    const result = formatVariance(-5.2, { isPercentage: true });
    expect(result).toContain('-5.2%');
  });

  it('formats non-currency, non-percentage variance', () => {
    const result = formatVariance(500, { isCurrency: false });
    expect(result).toBe('+500');
  });

  it('returns $0 for null', () => {
    expect(formatVariance(null)).toBe('$0');
  });

  it('returns $0 for undefined', () => {
    expect(formatVariance(undefined)).toBe('$0');
  });

  it('returns $0 for NaN', () => {
    expect(formatVariance(NaN)).toBe('$0');
  });

  it('returns 0 for null when not currency', () => {
    expect(formatVariance(null, { isCurrency: false })).toBe('0');
  });
});

describe('formatHeadcount', () => {
  it('formats a headcount number', () => {
    expect(formatHeadcount(185)).toBe('185');
  });

  it('formats a large headcount with commas', () => {
    expect(formatHeadcount(1500)).toBe('1,500');
  });

  it('formats zero correctly', () => {
    expect(formatHeadcount(0)).toBe('0');
  });

  it('returns 0 for null', () => {
    expect(formatHeadcount(null)).toBe('0');
  });

  it('returns 0 for undefined', () => {
    expect(formatHeadcount(undefined)).toBe('0');
  });

  it('returns 0 for NaN', () => {
    expect(formatHeadcount(NaN)).toBe('0');
  });

  it('rounds decimal headcount', () => {
    expect(formatHeadcount(185.7)).toBe('186');
  });
});

describe('formatCostPerHead', () => {
  it('formats cost per head with currency and suffix', () => {
    expect(formatCostPerHead(100000)).toBe('$100K/head');
  });

  it('formats small cost per head', () => {
    expect(formatCostPerHead(500)).toBe('$500/head');
  });

  it('formats zero correctly', () => {
    expect(formatCostPerHead(0)).toBe('$0/head');
  });

  it('returns $0/head for null', () => {
    expect(formatCostPerHead(null)).toBe('$0/head');
  });

  it('returns $0/head for undefined', () => {
    expect(formatCostPerHead(undefined)).toBe('$0/head');
  });

  it('returns $0/head for NaN', () => {
    expect(formatCostPerHead(NaN)).toBe('$0/head');
  });
});

describe('formatRagStatus', () => {
  it('returns On Track for Green', () => {
    expect(formatRagStatus('Green')).toBe('On Track');
  });

  it('returns At Risk for Amber', () => {
    expect(formatRagStatus('Amber')).toBe('At Risk');
  });

  it('returns Critical for Red', () => {
    expect(formatRagStatus('Red')).toBe('Critical');
  });

  it('returns the original string for unknown status', () => {
    expect(formatRagStatus('Unknown')).toBe('Unknown');
  });

  it('returns Unknown for null', () => {
    expect(formatRagStatus(null)).toBe('Unknown');
  });

  it('returns Unknown for undefined', () => {
    expect(formatRagStatus(undefined)).toBe('Unknown');
  });

  it('returns Unknown for empty string', () => {
    expect(formatRagStatus('')).toBe('Unknown');
  });
});

describe('formatTrend', () => {
  it('returns arrow and label for improving', () => {
    expect(formatTrend('improving')).toBe('↑ Improving');
  });

  it('returns arrow and label for stable', () => {
    expect(formatTrend('stable')).toBe('→ Stable');
  });

  it('returns arrow and label for declining', () => {
    expect(formatTrend('declining')).toBe('↓ Declining');
  });

  it('returns arrow and label for increasing', () => {
    expect(formatTrend('increasing')).toBe('↑ Increasing');
  });

  it('returns arrow and label for decreasing', () => {
    expect(formatTrend('decreasing')).toBe('↓ Decreasing');
  });

  it('returns the original string for unknown trend', () => {
    expect(formatTrend('unknown')).toBe('unknown');
  });

  it('returns Unknown for null', () => {
    expect(formatTrend(null)).toBe('Unknown');
  });

  it('returns Unknown for undefined', () => {
    expect(formatTrend(undefined)).toBe('Unknown');
  });

  it('returns Unknown for empty string', () => {
    expect(formatTrend('')).toBe('Unknown');
  });
});

describe('formatYoYChange', () => {
  it('formats positive YoY change with + sign', () => {
    expect(formatYoYChange(5.2)).toBe('+5.2% YoY');
  });

  it('formats negative YoY change', () => {
    expect(formatYoYChange(-1.2)).toBe('-1.2% YoY');
  });

  it('formats zero YoY change', () => {
    expect(formatYoYChange(0)).toBe('0.0% YoY');
  });

  it('returns 0% YoY for null', () => {
    expect(formatYoYChange(null)).toBe('0% YoY');
  });

  it('returns 0% YoY for undefined', () => {
    expect(formatYoYChange(undefined)).toBe('0% YoY');
  });

  it('returns 0% YoY for NaN', () => {
    expect(formatYoYChange(NaN)).toBe('0% YoY');
  });

  it('formats large positive YoY change', () => {
    expect(formatYoYChange(15.3)).toBe('+15.3% YoY');
  });

  it('formats large negative YoY change', () => {
    expect(formatYoYChange(-10.5)).toBe('-10.5% YoY');
  });
});

describe('clampValue', () => {
  it('returns the value when within range', () => {
    expect(clampValue(50)).toBe(50);
  });

  it('clamps to minimum when below range', () => {
    expect(clampValue(-10)).toBe(0);
  });

  it('clamps to maximum when above range', () => {
    expect(clampValue(150)).toBe(100);
  });

  it('returns minimum for zero', () => {
    expect(clampValue(0)).toBe(0);
  });

  it('returns maximum for 100', () => {
    expect(clampValue(100)).toBe(100);
  });

  it('uses custom min and max', () => {
    expect(clampValue(5, 10, 20)).toBe(10);
    expect(clampValue(25, 10, 20)).toBe(20);
    expect(clampValue(15, 10, 20)).toBe(15);
  });

  it('returns min for null', () => {
    expect(clampValue(null)).toBe(0);
  });

  it('returns min for undefined', () => {
    expect(clampValue(undefined)).toBe(0);
  });

  it('returns min for NaN', () => {
    expect(clampValue(NaN)).toBe(0);
  });

  it('returns custom min for NaN with custom range', () => {
    expect(clampValue(NaN, 10, 20)).toBe(10);
  });

  it('handles decimal values', () => {
    expect(clampValue(33.33)).toBe(33.33);
  });

  it('clamps negative values to 0 by default', () => {
    expect(clampValue(-50)).toBe(0);
  });
});