import { NotFoundException, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ProductsService } from './products.service';

const product = {
  id: 'product-1',
  name: 'Test product',
  description: null,
  price: new Prisma.Decimal(100),
  discountedPrice: new Prisma.Decimal(80),
  taxIncluded: true,
  discountStart: new Date('2026-08-01T00:00:00.000Z'),
  discountEnd: new Date('2026-08-31T00:00:00.000Z'),
  stockQuantity: 10,
  unlimitedStock: false,
  stockStatus: 'IN_STOCK',
  status: 'PUBLISHED',
  imageUrls: [],
  tags: [],
  colors: [],
  isFeatured: false,
  salesCount: 0,
  categoryId: 'category-1',
  category: { id: 'category-1', name: 'Electronics' },
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('ProductsService', () => {
  const prisma = {
    product: {
      findUnique: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    $transaction: jest.fn(),
  };
  const service = new ProductsService(prisma as never);

  beforeEach(() => jest.clearAllMocks());

  it('rejects a PATCH that makes the discount greater than the stored price', async () => {
    prisma.product.findUnique.mockResolvedValue(product);

    await expect(service.update(product.id, { discountedPrice: 120 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(prisma.product.update).not.toHaveBeenCalled();
  });

  it('rejects an end date before the stored discount start date', async () => {
    prisma.product.findUnique.mockResolvedValue(product);

    await expect(
      service.update(product.id, { discountEnd: '2026-07-31T00:00:00.000Z' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('returns a clear not-found error before attempting an update', async () => {
    prisma.product.findUnique.mockResolvedValue(null);

    await expect(service.update('missing', { name: 'Updated' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.product.update).not.toHaveBeenCalled();
  });

  it('updates and serializes decimal prices', async () => {
    prisma.product.findUnique.mockResolvedValue(product);
    prisma.product.update.mockResolvedValue({ ...product, name: 'Updated' });

    await expect(service.update(product.id, { name: 'Updated' })).resolves.toMatchObject({
      name: 'Updated',
      price: 100,
      discountedPrice: 80,
    });
  });
});
