import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  UseGuards, 
  Query,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  DefaultValuePipe
} from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CustomerSearchDto } from '../common/dto/search.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/interfaces/user.interface';
import { CustomerStatus } from '../common/interfaces/customer.interface';

@Controller('customers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customersService.create(createCustomerDto);
  }

  @Get()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  findAll(
    @Query() searchDto: CustomerSearchDto,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    const paginationDto: PaginationDto = { page, limit, sortBy, sortOrder };
    return this.customersService.findAll(searchDto, paginationDto);
  }

  @Get('active')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  findActive() {
    return this.customersService.findActive();
  }

  @Get('with-remaining-bills')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  findWithRemainingBills() {
    return this.customersService.getCustomersWithRemainingBills();
  }

  @Get('stats')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getStats() {
    return this.customersService.getCustomerStats();
  }

  @Get('search')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  searchCustomers(@Query() searchDto: CustomerSearchDto) {
    return this.customersService.findAll(searchDto);
  }

  @Get(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  findOne(@Param('id') id: string) {
    return this.customersService.findOne(id);
  }

  @Get(':id/billing-history')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getBillingHistory(@Param('id') id: string) {
    return this.customersService.getCustomerBillingHistory(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateCustomerDto: UpdateCustomerDto) {
    return this.customersService.update(id, updateCustomerDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SUPER_ADMIN)
  remove(@Param('id') id: string) {
    return this.customersService.remove(id);
  }

  @Post(':id/suspend')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  suspendCustomer(@Param('id') id: string) {
    return this.customersService.update(id, { status: CustomerStatus.SUSPENDED });
  }

  @Post(':id/activate')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  activateCustomer(@Param('id') id: string) {
    return this.customersService.update(id, { status: CustomerStatus.ACTIVE });
  }

  @Post(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  deactivateCustomer(@Param('id') id: string) {
    return this.customersService.update(id, { status: CustomerStatus.INACTIVE });
  }
}