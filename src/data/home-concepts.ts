export const homeConcepts = [
  { slug: 'savannah', number: '01', name: 'Savannah + globe', label: 'Savannah', description: 'The landscape moves into the opening, with a smaller globe above the horizon.', detail: 'Landscape, slow globe, product reveal' },
  { slug: 'globe', number: '02', name: 'Globe on cream', label: 'Globe', description: 'An open cream surface, a geographic globe and three stationary currency rows.', detail: 'Globe, still ticker rows, product reveal' },
  { slug: 'signals', number: '03', name: 'Dots + dashes', label: 'Signals', description: 'A static field of ink and red marks, drawing on the packaging reference.', detail: 'Static signal field, product reveal' },
  { slug: 'rhythm', number: '04', name: 'Graphic rhythm', label: 'Rhythm', description: 'Petrol, cream and vermilion in a repeated band composition informed by Switch.', detail: 'Static graphic bands, product reveal' },
] as const;
export type HomeConcept = typeof homeConcepts[number];
export type HomeConceptSlug = HomeConcept['slug'];
