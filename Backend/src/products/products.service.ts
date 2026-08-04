import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ProductStatus, StockStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';

const productInclude = { category: { select: { id: true, name: true } } } as const;

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ProductQueryDto) {
    const where: Prisma.ProductWhereInput = {
      ...(query.search && {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' } },
          { description: { contains: query.search, mode: 'insensitive' } },
          { tags: { has: query.search.toLowerCase() } },
        ],
      }),
      ...(query.categoryId && { categoryId: query.categoryId }),
      ...(query.status && { status: query.status as ProductStatus }),
      ...(query.stockStatus && { stockStatus: query.stockStatus as StockStatus }),
      ...(query.featured !== undefined && { isFeatured: query.featured }),
    };

    const [products, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        include: productInclude,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { [query.sortBy]: query.sortOrder } as Prisma.ProductOrderByWithRelationInput,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products.map((product) => this.serialize(product)),
      meta: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
    };
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id }, include: productInclude });
    if (!product) throw new NotFoundException(`Product ${id} was not found`);
    return this.serialize(product);
  }

  async create(input: CreateProductDto) {
    this.validateDiscount(input);
    try {
      const product = await this.prisma.product.create({
        data: this.toData(input) as Prisma.ProductUncheckedCreateInput,
        include: productInclude,
      });
      return this.serialize(product);
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async update(id: string, input: UpdateProductDto) {
    try {
      const existing = await this.prisma.product.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException(`Product ${id} was not found`);

      this.validateDiscount({
        price: input.price ?? existing.price.toNumber(),
        discountedPrice:
          input.discountedPrice === undefined
            ? existing.discountedPrice?.toNumber() ?? null
            : input.discountedPrice,
        discountStart:
          input.discountStart === undefined
            ? existing.discountStart?.toISOString() ?? null
            : input.discountStart,
        discountEnd:
          input.discountEnd === undefined
            ? existing.discountEnd?.toISOString() ?? null
            : input.discountEnd,
      });
      const product = await this.prisma.product.update({
        where: { id },
        data: this.toData(input) as Prisma.ProductUncheckedUpdateInput,
        include: productInclude,
      });
      return this.serialize(product);
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.product.delete({ where: { id } });
      return { success: true, id };
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  private toData(input: CreateProductDto | UpdateProductDto): Record<string, unknown> {
    const data = { ...input } as Record<string, unknown>;
    if ('discountStart' in input) data.discountStart = input.discountStart ? new Date(input.discountStart) : null;
    if ('discountEnd' in input) data.discountEnd = input.discountEnd ? new Date(input.discountEnd) : null;
    return data;
  }

  private validateDiscount(input: Pick<UpdateProductDto, 'price' | 'discountedPrice' | 'discountStart' | 'discountEnd'>) {
    if (input.discountedPrice != null && input.price != null && input.discountedPrice > input.price) {
      throw new BadRequestException('Discounted price cannot exceed the product price');
    }
    if (
      input.discountStart &&
      input.discountEnd &&
      new Date(input.discountEnd).getTime() < new Date(input.discountStart).getTime()
    ) {
      throw new BadRequestException('Discount end cannot be earlier than discount start');
    }
  }

  private handlePrismaError(error: unknown, id?: string): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') throw new NotFoundException(`Product ${id ?? ''} was not found`);
      if (error.code === 'P2003') throw new BadRequestException('The selected category does not exist');
    }
    throw error;
  }

  private serialize<T extends { price: Prisma.Decimal; discountedPrice: Prisma.Decimal | null }>(product: T) {
    return { ...product, price: product.price.toNumber(), discountedPrice: product.discountedPrice?.toNumber() ?? null };
  }
}
