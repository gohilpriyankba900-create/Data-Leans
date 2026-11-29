export const SAMPLE_SALES_FILE_NAME = 'global_hardware_sales_2025.csv';

const REGIONS = ['North America', 'Europe', 'Asia Pacific', 'Latin America'] as const;
const PRODUCTS: Array<{ name: string; unitPrice: number; baseQty: number }> = [
  { name: 'Sensor Array X4', unitPrice: 185, baseQty: 14 },
  { name: 'Optic Gateway Pro', unitPrice: 320, baseQty: 9 },
  { name: 'Edge Compute Node', unitPrice: 540, baseQty: 6 },
  { name: 'Thermal Telemetry Kit', unitPrice: 125, baseQty: 22 },
  { name: 'Carbon Relay Hub', unitPrice: 245, baseQty: 11 },
  { name: 'Power Bus Module', unitPrice: 95, baseQty: 28 },
];

function buildSampleSalesCsv(): string {
  const lines: string[] = ['date,region,product,quantity,revenue'];
  const startDate = new Date('2025-01-04T00:00:00Z');

  // Deterministic pseudo-random generator so sample data is stable and reproducible
  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const generatedRows: string[] = [];

  for (let i = 0; i < 102; i++) {
    const dayOffset = Math.floor(i * 3.4);
    const d = new Date(startDate.getTime() + dayOffset * 86400000);
    const dateStr = d.toISOString().slice(0, 10);

    // Weight North America and Europe slightly higher for realistic dominant categories
    const rRoll = nextRand();
    const region =
      rRoll < 0.36
        ? REGIONS[0]
        : rRoll < 0.65
          ? REGIONS[1]
          : rRoll < 0.87
            ? REGIONS[2]
            : REGIONS[3];

    const pIdx = Math.floor(nextRand() * PRODUCTS.length);
    const prod = PRODUCTS[pIdx];

    // Seasonal lift in Q3/Q4
    const seasonal = 1 + 0.28 * Math.sin((i / 102) * Math.PI * 1.3);
    let qty = Math.max(1, Math.round(prod.baseQty * seasonal * (0.55 + nextRand() * 0.9)));

    // Inject 3 clear outliers for IQR detection
    if (i === 29) qty = 94;
    if (i === 67) qty = 112;
    if (i === 88) qty = 86;

    const discountNoise = 0.94 + nextRand() * 0.14;
    const rev = Math.round(qty * prod.unitPrice * discountNoise * 100) / 100;

    // Inject realistic sparse missing cells (~3%)
    const regionCell = i === 14 || i === 53 ? '' : region;
    const qtyCell = i === 41 || i === 76 ? '' : String(qty);
    const revCell = i === 19 || i === 61 || i === 95 ? '' : String(rev);

    const rowStr = `${dateStr},${regionCell},${prod.name},${qtyCell},${revCell}`;
    generatedRows.push(rowStr);
  }

  // Inject 3 exact duplicate rows for quality checks & deduplication testing
  generatedRows.splice(22, 0, generatedRows[5]);
  generatedRows.splice(58, 0, generatedRows[33]);
  generatedRows.splice(84, 0, generatedRows[71]);

  return [...lines, ...generatedRows].join('\n');
}

export const SAMPLE_SALES_CSV = buildSampleSalesCsv();
