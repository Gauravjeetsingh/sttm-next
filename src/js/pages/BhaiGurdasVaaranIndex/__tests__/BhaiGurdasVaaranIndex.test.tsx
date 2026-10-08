import { rows } from '..';

describe('Bhai Gurdas Ji Vaaran index', () => {
  it('lists all 40 Vaaran, each opening as its ang of source B', () => {
    expect(rows).toHaveLength(40);
    expect(rows[0]).toMatchObject({ name: 'Vaar 1', path: '/ang?ang=1&source=B' });
    expect(rows[39]).toMatchObject({ name: 'Vaar 40', path: '/ang?ang=40&source=B' });
  });
});
