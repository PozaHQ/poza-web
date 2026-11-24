export const heroCopy = {
 title: 'One platform to run and grow your business.',
 description: 'Payments, business cards and connected business tools, with intelligent automation to help you get more done.',
};
export const merchant = {
 name: 'Mbare Market Supplies (demo)', location: 'Harare', currency: 'USD',
 balance: 2480, sales: 386, received: 48, paymentId: 'DEMO-PAY-048',
 item: 'Cooking oil 2L', stock: 6, threshold: 10, quantity: 24, unitPrice: 3.5,
 supplier: 'Demo Wholesale', orderId: 'DEMO-ORDER-084', total: 84, cardLimit: 300,
 status: 'Awaiting approval',
} as const;
export const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
export const concepts = [
 { slug: 'workspace', name: 'Business workspace', label: 'Your business, together', description: 'A single overview puts money, sales and the next task in context.', composition: 'Centred copy · Full workspace' },
 { slug: 'connected', name: 'Connected business', label: 'Every part connected', description: 'Payments, cards and stock share one business context.', composition: 'Split composition · Connected panels' },
 { slug: 'journey', name: 'Business journey', label: 'From sale to next step', description: 'Follow a customer payment through to a supplier order ready for review.', composition: 'Editorial copy · Five-step workflow' },
 { slug: 'intelligent', name: 'Intelligent workspace', label: 'A little less to do', description: 'Ask Poza prepares the work inside your business workspace. You review it.', composition: 'Workspace · Contextual assistant' },
 { slug: 'platform', name: 'Interactive platform', label: 'Explore the platform', description: 'Switch between four connected parts of the same business.', composition: 'Product tour · Keyboard-accessible tabs' },
 { slug: 'globe', name: 'Connected world', label: 'Rooted here. Connected beyond.', description: 'Geographic context supports a focused business payment preview.', composition: 'Split composition · Geographic globe' },
] as const;
export type ConceptSlug = typeof concepts[number]['slug'];
