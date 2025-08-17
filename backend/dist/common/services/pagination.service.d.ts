import { PaginationDto, PaginatedResponseDto } from '../dto/pagination.dto';
export declare class PaginationService {
    createPaginatedResponse<T>(data: T[], total: number, paginationDto: PaginationDto): PaginatedResponseDto<T>;
    getSkipLimit(paginationDto: PaginationDto): {
        skip: number;
        limit: number;
    };
    getSortOptions(paginationDto: PaginationDto): Record<string, 1 | -1>;
}
