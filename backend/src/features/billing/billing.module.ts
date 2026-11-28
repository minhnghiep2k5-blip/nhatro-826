import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContractModule } from '../contract/contract.module';
import { SystemModule } from '../system/system.module';
import { BillingController } from './controllers/billing.controller';
import { InvoiceItemEntity } from './entities/invoice-item.entity';
import { InvoiceEntity } from './entities/invoice.entity';
import { MeterReadingEntity } from './entities/meter-reading.entity';
import { PaymentEntity } from './entities/payment.entity';
import { ServiceEntity } from './entities/service.entity';
import { UtilityPriceEntity } from './entities/utility-price.entity';
import { InvoiceService } from './services/invoice.service';
import { MeterReadingService } from './services/meter-reading.service';
import { PaymentService } from './services/payment.service';
import { PricingService } from './services/pricing.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UtilityPriceEntity,
      ServiceEntity,
      MeterReadingEntity,
      InvoiceEntity,
      InvoiceItemEntity,
      PaymentEntity,
    ]),
    ContractModule,
    SystemModule,
  ],
  controllers: [BillingController],
  providers: [
    PricingService,
    MeterReadingService,
    InvoiceService,
    PaymentService,
  ],
  exports: [PricingService, InvoiceService],
})
export class BillingModule {}
