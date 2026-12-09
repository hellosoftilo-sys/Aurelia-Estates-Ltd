import type { ConstructionMilestone, Property } from '@/types';

export function buildFallbackMilestones(property: Property): ConstructionMilestone[] {
  const cover = property.exteriorImages[0] ?? '/images/prop-gulshan-ext.jpg';
  const interior = property.interiorImages[0] ?? '/images/prop-gulshan-int.jpg';
  const now = property.updatedAt || '2026-12-09T00:00:00.000Z';
  const isPlot = property.type === 'PLOT';

  const phaseNames = isPlot
    ? [
        'RAJUK Layout Approval & Land Mutation',
        'Earth Filling & Plot Demarcation',
        'Internal Cobblestone Roads & Drainage',
        'Underground Utilities & Fiber Network',
        'Lakeside Clubhouse & Handover',
      ]
    : [
        'Soil Testing, RAJUK Plan & Mobilization',
        'Deep Piling & Basement Substructure',
        'Superstructure RC Frame & Floor Slabs',
        'Facade Glazing, MEP & Elevators',
        'Interior Finishes & Occupancy Clearance',
      ];

  let pcts = [100, 100, 68, 25, 0];
  let dates = ['Q1 2026', 'Q3 2026', 'December 2026', 'Q2 2027', property.handoverDate];

  if (property.status === 'COMPLETED') {
    pcts = [100, 100, 100, 100, 100];
    dates = ['Q1 2023', 'Q3 2023', 'Q2 2024', 'Q1 2025', 'Completed'];
  } else if (property.status === 'UPCOMING') {
    pcts = [100, 35, 0, 0, 0];
    dates = ['November 2026', 'January 2027', 'Q2 2027', 'Q1 2028', property.handoverDate];
  } else if (property.slug.includes('baridhara') || property.slug.includes('atelier')) {
    pcts = [100, 100, 85, 45, 10];
  }

  return phaseNames.map((name, idx) => {
    const pct = pcts[idx];
    const statusLabel = pct === 100 ? 'Completed' : pct > 0 ? 'In Progress' : 'Scheduled';
    return {
      id: `${property.id}-ms-${idx + 1}`,
      propertyId: property.id,
      phaseOrder: idx + 1,
      phaseName: name,
      percentage: pct,
      statusLabel,
      updateDate: dates[idx],
      summary:
        pct === 100
          ? `${name} verified complete under BNBC 2020 engineering & QA inspection.`
          : pct > 0
            ? `Active site execution at ${pct}% completion — schedule and material QA on track.`
            : `Scheduled milestone ahead of ${property.handoverDate} handover target.`,
      imageUrl: idx === 2 ? cover : idx === 3 || (property.status === 'COMPLETED' && idx === 4) ? interior : null,
      createdAt: now,
      updatedAt: now,
    };
  });
}
