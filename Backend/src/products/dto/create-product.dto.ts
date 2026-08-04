import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export enum ProductStatusDto {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
}

export enum StockStatusDto {
  IN_STOCK = 'IN_STOCK',
  LOW_STOCK = 'LOW_STOCK',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
}

export class CreateProductDto {
  @IsString() @IsNotEmpty() @MaxLength(120)
  name: string;

  @IsOptional() @IsString() @MaxLength(2000)
  description?: string | null;

  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01)
  price: number;

  @IsOptional() @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01)
  discountedPrice?: number | null;

  @IsBoolean()
  taxIncluded: boolean;

  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsDateString()
  discountStart?: string | null;

  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsDateString()
  discountEnd?: string | null;

  @IsInt() @Min(0) @Max(2_147_483_647)
  stockQuantity: number;

  @IsBoolean()
  unlimitedStock: boolean;

  @IsEnum(StockStatusDto)
  stockStatus: StockStatusDto;

  @IsEnum(ProductStatusDto)
  status: ProductStatusDto;

  @IsArray() @ArrayMaxSize(20) @IsString({ each: true })
  imageUrls: string[];

  @IsArray() @ArrayMaxSize(30) @IsString({ each: true })
  tags: string[];

  @IsArray() @ArrayMaxSize(20) @IsString({ each: true })
  colors: string[];

  @IsBoolean()
  isFeatured: boolean;

  @IsString() @IsNotEmpty()
  categoryId: string;
}
