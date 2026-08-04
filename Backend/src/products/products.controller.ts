import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  findAll(@Query() query: ProductQueryDto) { return this.products.findAll(query); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.products.findOne(id); }

  @Post()
  create(@Body() input: CreateProductDto) { return this.products.create(input); }

  @Patch(':id')
  update(@Param('id') id: string, @Body() input: UpdateProductDto) { return this.products.update(id, input); }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.products.remove(id); }
}
