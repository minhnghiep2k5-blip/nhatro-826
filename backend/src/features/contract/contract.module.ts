import { MeterEventEntity } from './entities/meter-event.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContractController } from './controllers/contract.controller';
import { ContractServiceEntity } from './entities/contract-service.entity';
import { ContractTenantEntity } from './entities/contract-tenant.entity';
import { ContractEntity } from './entities/contract.entity';
import { ContractRepository } from './repositories/contract.repository';
import { ContractService } from './services/contract.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ContractEntity,
      MeterEventEntity,
      ContractTenantEntity,
      ContractServiceEntity,
    ]),
  ],
  controllers: [ContractController],
  providers: [ContractRepository, ContractService],
  exports: [ContractService],
})
export class ContractModule {}
