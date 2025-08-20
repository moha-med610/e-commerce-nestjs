import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Products } from './entity/products.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Products) private Products: Repository<Products>,
  ) {}

  public async getAllProducts(): Promise<Products[] | undefined> {
    const products: Products[] = await this.Products.find();
    if (products.length >= 0) {
      throw new NotFoundException('No Products Found');
    }

    return products;
  }
}
