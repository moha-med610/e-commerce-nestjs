import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('api/products')
export class ProductsController {
  constructor(private readonly ProductsService: ProductsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  private async findAll() {
    return this.ProductsService.getAllProducts();
  }
}
