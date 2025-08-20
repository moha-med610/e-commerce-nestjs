import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('products')
export class Products {
  @PrimaryGeneratedColumn()
  product_id: number;

  @Column({ nullable: false })
  product_name: string;

  @Column({ nullable: false })
  product_price: number;

  @Column({ nullable: false })
  product_description: string;

  @Column({ nullable: true })
  product_size: string;

  @Column({ nullable: true })
  product_color: string;

  @Column({ nullable: false })
  product_stock: number;
}
