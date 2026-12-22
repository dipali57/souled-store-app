import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { User } from 'src/users/entities/user.entity';
import { CartService } from 'src/cart/cart.service';
import { OrderItemService } from 'src/order-item/order-item.service';
import {
  ORDER_STATUS_TRANSITIONS,
  OrderStatus,
  UpdateOrderDto,
} from './dto/update-order.dto';
import { Product } from 'src/products/entities/product.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepo: Repository<Order>,
    private readonly cartService: CartService,
    private readonly orderItemsService: OrderItemService,
  ) {}

  async findByUserId(user: User) {
    const orders = await this.ordersRepo.find({
      where: { user: { id: user.id } },
      relations: ['orderItems', 'orderItems.product'],
    });

    if (orders.length === 0) {
      throw new NotFoundException(
        `No orders found for this user with id ${user.id}`,
      );
    }
    return orders;
  }

  async findAllOrders() {
    return this.ordersRepo.find({
      relations: ['user', 'orderItems', 'orderItems.product'],
      order: { orderDate: 'DESC' },
    });
  }

  async checkout(user: User, cartItemIds: number[]) {
    const cart = await this.cartService.getUserCart(user);

    if (!cart || cart.cartItems.length === 0) {
      throw new NotFoundException('Cart is empty or not found');
    }

    // Filter only selected cart items
    const selectedCartItems = cart.cartItems.filter((item) =>
      cartItemIds.includes(+item.id),
    );

    if (selectedCartItems.length === 0) {
      throw new BadRequestException('No valid cart items selected');
    }

    const subtotal = selectedCartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );

    const gstRate = 0.18;
    const gstAmount = subtotal * gstRate;
    const totalAmount = subtotal + gstAmount;

    const order = this.ordersRepo.create({
      user: { id: user.id },
      totalAmount,
      status: OrderStatus.PENDING,
    });

    const savedOrder = await this.ordersRepo.save(order);

    const orderItemsDtos = selectedCartItems.map((cartItem) => ({
      orderId: savedOrder.id,
      productId: +cartItem.product.id,
      quantity: cartItem.quantity,
    }));

    await this.orderItemsService.createOrderItems(orderItemsDtos);

    // remove only selected cart items
    await this.cartService.removeMultipleCartItems(cartItemIds, user);

    const orderWithItems = await this.orderItemsService.findOrderItemsByOrderId(
      savedOrder.id,
    );

    return { ...savedOrder, orderItems: orderWithItems };
  }

  async updateOrderStatus(
    orderId: number,
    updateOrderStatusDto: UpdateOrderDto,
  ): Promise<Order> {
    const { status: nextStatus } = updateOrderStatusDto;

    return this.ordersRepo.manager.transaction(async (manager) => {
      const order = await manager.findOne(Order, {
        where: { id: orderId },
        relations: ['orderItems', 'orderItems.product'],
      });
      if (!order) {
        throw new NotFoundException(`Order with ID ${orderId} not found`);
      }

      const currentStatus = order.status.toLowerCase() as OrderStatus;
      if (currentStatus === nextStatus) {
        return order;
      }

      const allowed = ORDER_STATUS_TRANSITIONS[currentStatus] ?? [];
      if (!allowed.includes(nextStatus)) {
        throw new BadRequestException(
          `Cannot change order status from "${currentStatus}" to "${nextStatus}"`,
        );
      }

      // Stock was reserved at checkout; give it back when an order is canceled.
      if (nextStatus === OrderStatus.CANCELED) {
        for (const item of order.orderItems) {
          if (item.product) {
            await manager.increment(
              Product,
              { id: item.product.id },
              'stock',
              item.quantity,
            );
          }
        }
      }

      order.status = nextStatus;
      return manager.save(order);
    });
  }

  async hasPurchasedProduct(
    userId: number,
    productId: number,
  ): Promise<boolean> {
    const orders = await this.ordersRepo
      .createQueryBuilder('orders')
      .leftJoinAndSelect('orders.orderItems', 'orderItem')
      .where('orders.userId = :userId', { userId })
      .andWhere('orderItem.productId = :productId', { productId })
      .getMany();
    return orders.length > 0;
  }
}
