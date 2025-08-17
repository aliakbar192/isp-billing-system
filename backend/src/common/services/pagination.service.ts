import { Injectable } from '@nestjs/common';
import { PaginationDto, PaginatedResponseDto } from '../dto/pagination.dto';

@Injectable()
export class PaginationService {
  createPaginatedResponse<T>(
    data: T[],
    total: number,
    paginationDto: PaginationDto,
  ): PaginatedResponseDto<T> {
    const { page = 1, limit = 10 } = paginationDto;
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  getSkipLimit(paginationDto: PaginationDto): { skip: number; limit: number } {
    const { page = 1, limit = 10 } = paginationDto;
    return {
      skip: (page - 1) * limit,
      limit,
    };
  }

  getSortOptions(paginationDto: PaginationDto): Record<string, 1 | -1> {
    const { sortBy = 'createdAt', sortOrder = 'desc' } = paginationDto;
    return {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    };
  }
}