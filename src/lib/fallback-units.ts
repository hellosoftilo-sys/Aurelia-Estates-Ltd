import type { Property, PropertyUnit, UnitStatus } from '@/types';

function formatCrore(totalBdt: number): string {
  return `BDT ${(totalBdt / 10000000).toFixed(2)} Crore`;
}

function floorLabelFor(n: number): string {
  const suffix = n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';
  return `${n}${suffix} Floor`;
}

export function buildFallbackUnits(property: Property): PropertyUnit[] {
  const baseRate = property.pricePerSqft ?? 28000;
  const now = property.updatedAt || '2026-12-09T00:00:00.000Z';

  if (property.type === 'PLOT') {
    const blocks = [
      { n: 3, label: 'Lakefront Promenade (Block A)', count: 4, kathas: 7.5, facing: 'North-East Lake View' },
      { n: 2, label: 'Central Boulevard (Block B)', count: 4, kathas: 5, facing: 'South Avenue' },
      { n: 1, label: 'Clubhouse Enclave (Block C)', count: 4, kathas: 5, facing: 'East Corner' },
    ];
    const statuses: UnitStatus[] = ['AVAILABLE', 'RESERVED', 'SOLD', 'AVAILABLE'];
    const units: PropertyUnit[] = [];
    blocks.forEach((b, bIdx) => {
      for (let i = 1; i <= b.count; i++) {
        const sqft = Math.round(b.kathas * 720);
        const ratePerKatha = property.slug.includes('purbachal') ? 15500000 : 13500000;
        const total = Math.round(b.kathas * ratePerKatha * (bIdx === 0 ? 1.08 : 1));
        const st = statuses[(bIdx + i) % statuses.length];
        units.push({
          id: `${property.id}-p-${b.n}0${i}`,
          propertyId: property.id,
          floorNumber: b.n,
          floorLabel: b.label,
          unitCode: `P-${b.n}0${i}`,
          unitType: `${b.kathas} Katha Villa Plot`,
          sizeSqft: sqft,
          sizeLabel: `${b.kathas} Katha (${sqft.toLocaleString('en-US')} Sqft)`,
          facing: b.facing,
          bedrooms: null,
          bathrooms: null,
          parkingBays: 0,
          pricePerSqft: null,
          totalPriceBdt: total,
          priceLabel: formatCrore(total),
          status: st,
          notes: st === 'AVAILABLE' ? 'Clear RAJUK mutation title with boundary demarcation.' : null,
          createdAt: now,
          updatedAt: now,
        });
      }
    });
    return units;
  }

  if (property.type === 'COMMERCIAL') {
    const floors = [12, 11, 10, 9, 8, 7, 6, 5];
    const units: PropertyUnit[] = [];
    floors.forEach((fl, idx) => {
      const plates = idx % 2 === 0 ? ['A', 'B'] : ['Full Plate'];
      plates.forEach((p, pIdx) => {
        const sqft = p === 'Full Plate' ? 6400 : 3200;
        const rate = baseRate + fl * 250;
        const total = sqft * rate;
        const status: UnitStatus =
          idx < 2 ? 'AVAILABLE' : idx === 2 || (idx === 3 && pIdx === 0) ? 'RESERVED' : 'SOLD';
        const code = p === 'Full Plate' ? `L${fl}-FULL` : `L${fl}-${p}`;
        units.push({
          id: `${property.id}-${code}`,
          propertyId: property.id,
          floorNumber: fl,
          floorLabel: floorLabelFor(fl),
          unitCode: code,
          unitType: p === 'Full Plate' ? 'Full Executive Floor Plate' : 'Half Executive Wing',
          sizeSqft: sqft,
          sizeLabel: `${sqft.toLocaleString('en-US')} Sqft`,
          facing: pIdx === 0 ? 'Avenue Front (East)' : 'South Panorama',
          bedrooms: null,
          bathrooms: p === 'Full Plate' ? 6 : 3,
          parkingBays: p === 'Full Plate' ? 6 : 3,
          pricePerSqft: rate,
          totalPriceBdt: total,
          priceLabel: formatCrore(total),
          status,
          notes: status === 'AVAILABLE' ? 'Column-free executive slab with raised smart flooring.' : null,
          createdAt: now,
          updatedAt: now,
        });
      });
    });
    return units;
  }

  const floors = [10, 9, 8, 7, 6, 5, 4, 3, 2];
  const baseSize = property.slug.includes('gulshan-north') ? 4150 : 3150;
  const units: PropertyUnit[] = [];
  floors.forEach((fl, idx) => {
    [
      { code: `${fl}A`, size: baseSize, facing: 'South-East (Park Front)' },
      { code: `${fl}B`, size: baseSize - 280, facing: 'South-West (Garden View)' },
    ].forEach((side, sIdx) => {
      const rate = baseRate + fl * 250;
      const total = side.size * rate;
      const status: UnitStatus =
        (idx + sIdx) % 4 === 0 ? 'SOLD' : (idx + sIdx) % 3 === 0 ? 'RESERVED' : 'AVAILABLE';
      units.push({
        id: `${property.id}-${side.code}`,
        propertyId: property.id,
        floorNumber: fl,
        floorLabel: floorLabelFor(fl),
        unitCode: side.code,
        unitType: sIdx === 0 ? 'Signature Corner Suite' : 'Executive Residence',
        sizeSqft: side.size,
        sizeLabel: `${side.size.toLocaleString('en-US')} Sqft`,
        facing: side.facing,
        bedrooms: property.bedrooms ?? 4,
        bathrooms: property.bathrooms ?? 4,
        parkingBays: 2,
        pricePerSqft: rate,
        totalPriceBdt: total,
        priceLabel: formatCrore(total),
        status,
        notes: status === 'AVAILABLE' ? 'Eligible for flexible milestone & partner bank financing.' : null,
        createdAt: now,
        updatedAt: now,
      });
    });
  });

  return units;
}
