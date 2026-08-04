import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ProductStatusDto, StockStatusDto } from './create-product.dto';

export enum ProductSortField {
  createdAt = 'createdAt',
  name = 'name',
  price = 'price',
  salesCount = 'salesCount',
  stockQuantity = 'stockQuantity',
}

export enum SortOrder {
  asc = 'asc',
  desc = 'desc',
}

export class ProductQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
  limit = 10;

  @IsOptional() @IsString()
  search?: string;

  @IsOptional() @IsString()
  categoryId?: string;

  @IsOptional() @IsEnum(ProductStatusDto)
  status?: ProductStatusDto;

  @IsOptional() @IsEnum(StockStatusDto)
  stockStatus?: StockStatusDto;

  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  featured?: boolean;

  @IsOptional() @IsEnum(ProductSortField)
  sortBy: ProductSortField = ProductSortField.createdAt;

  @IsOptional() @IsEnum(SortOrder)
  sortOrder: SortOrder = SortOrder.desc;
}
