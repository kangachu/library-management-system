import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateBorrowRequestDto,
  UpdateBorrowRequestStatusDto,
} from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: any, dto: CreateBorrowRequestDto) {
    const ids = [
      ...(dto.bookId ? [dto.bookId] : []),
      ...(Array.isArray(dto.bookIds) ? dto.bookIds : []),
    ];

    if (ids.length === 0) {
      throw new BadRequestException('Provide bookId or non-empty bookIds array');
    }

    const defaultDue = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const created = await Promise.all(
      ids.map(async (rawBookId) => {
        const bookId: any = /^\d+$/.test(String(rawBookId))
          ? Number(rawBookId)
          : rawBookId;

        const book = await (this.prisma as any).book.findUnique({
          where: { id: bookId },
        });
        if (!book) {
          throw new NotFoundException(`Book ${rawBookId} not found`);
        }

        return (this.prisma as any).borrowRequest.create({
          data: {
            userId,
            bookId,
            status: 'PENDING',
            dueDate: defaultDue,
          },
          include: {
            book: true,
            user: { select: { id: true, email: true } },
          },
        });
      }),
    );

    return ids.length === 1 && dto.bookId ? created[0] : created;
  }

  async findAll(user?: any) {
    const isLibrarian =
      user?.role === 'LIBRARIAN' || user?.role === 'ADMIN';

    return (this.prisma as any).borrowRequest.findMany({
      where: isLibrarian ? {} : { userId: user?.id ?? user?.sub },
      orderBy: { createdAt: 'desc' },
      include: {
        book: true,
        user: { select: { id: true, email: true } },
      },
    });
  }

  async updateStatus(id: string, dto: UpdateBorrowRequestStatusDto) {
    const existing = await (this.prisma as any).borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`BorrowRequest ${id} not found`);
    }

    const updateData: any = {
      status: dto.status,
    };

    if (dto.status === 'APPROVED' && !existing.dueDate) {
      updateData.dueDate = dto.dueDate
        ? new Date(dto.dueDate)
        : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    }

    if (dto.status === 'RETURNED') {
      const returnDate = dto.returnDate ? new Date(dto.returnDate) : new Date();
      const dueDate = existing.dueDate ? new Date(existing.dueDate) : returnDate;
      updateData.returnDate = returnDate;
      updateData.fineAmount = calculateFine(dueDate, returnDate, 1.5);
    }

    return (this.prisma as any).borrowRequest.update({
      where: { id },
      data: updateData,
      include: {
        book: true,
        user: { select: { id: true, email: true } },
      },
    });
  }
}
