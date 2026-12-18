import { IndianMobileSchema, normalizeIndianMobile } from '@/lib/types/domain';

export interface VyaparBillRecord {
  invoiceNumber: string;
  billDate: string;
  customerMobile: string;
  grossAmountPaise: number;
}

export interface VyaparImportResult {
  imported: VyaparBillRecord[];
  duplicatesSkipped: string[];
  errors: Array<{ row: number; reason: string }>;
}

/**
 * Parses CSV exported from Vyapar (columns: InvoiceNo, Date, CustomerMobile, TotalAmountINR).
 * Does not invent undocumented Vyapar APIs or modify local Vyapar databases.
 */
export function parseVyaparCsv(
  csvContent: string,
  existingInvoiceNumbers: ReadonlySet<string> = new Set()
): VyaparImportResult {
  const lines = csvContent
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const imported: VyaparBillRecord[] = [];
  const duplicatesSkipped: string[] = [];
  const errors: Array<{ row: number; reason: string }> = [];
  const seenInBatch = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim());
    if (cols.length < 4) {
      errors.push({ row: i + 1, reason: 'Insufficient columns (expected 4)' });
      continue;
    }

    const [invoiceNumber, billDate, rawMobile, rawAmount] = cols;
    if (!invoiceNumber) {
      errors.push({ row: i + 1, reason: 'Missing invoice number' });
      continue;
    }

    if (existingInvoiceNumbers.has(invoiceNumber) || seenInBatch.has(invoiceNumber)) {
      duplicatesSkipped.push(invoiceNumber);
      continue;
    }

    const mobileCheck = IndianMobileSchema.safeParse(rawMobile);
    if (!mobileCheck.success) {
      errors.push({ row: i + 1, reason: `Invalid Indian mobile: ${rawMobile}` });
      continue;
    }

    const amountInr = Number(rawAmount);
    if (!Number.isFinite(amountInr) || amountInr <= 0) {
      errors.push({ row: i + 1, reason: `Invalid bill amount: ${rawAmount}` });
      continue;
    }

    seenInBatch.add(invoiceNumber);
    imported.push({
      invoiceNumber,
      billDate,
      customerMobile: normalizeIndianMobile(rawMobile),
      grossAmountPaise: Math.round(amountInr * 100),
    });
  }

  return { imported, duplicatesSkipped, errors };
}
