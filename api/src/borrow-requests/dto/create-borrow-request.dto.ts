import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsOptional()
  @IsString()
  bookId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  bookIds?: string[];

  @IsOptional()
  @IsString()
  dueDate?: string;
}

export class UpdateBorrowRequestStatusDto {
  @IsNotEmpty()
  @IsString()
  status!: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RETURNED' | 'OVERDUE';

  @IsOptional()
  @IsString()
  returnDate?: string;

  @IsOptional()
  @IsString()
  dueDate?: string;
}
