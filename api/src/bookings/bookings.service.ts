import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async listSpaces() {
    let spaces = await (this.prisma as any).space.findMany({
      orderBy: { name: 'asc' },
    });

    if (spaces.length === 0) {
      await (this.prisma as any).space.createMany({
        data: [
          { name: 'Quiet Study Room A', capacity: 2, location: '1st Floor' },
          { name: 'Collaborative Pod B', capacity: 6, location: '2nd Floor' },
          { name: 'Digital Media Lab', capacity: 4, location: '2nd Floor' },
          { name: 'Main Floor Reading Alcove', capacity: 1, location: 'Ground Floor' },
        ],
        skipDuplicates: true,
      });
      spaces = await (this.prisma as any).space.findMany({
        orderBy: { name: 'asc' },
      });
    }

    return spaces;
  }

  async create(userId: any, dto: CreateBookingDto) {
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('endTime must be after startTime');
    }

    const bookingDate = new Date(dto.date);
    if (Number.isNaN(bookingDate.getTime())) {
      throw new BadRequestException('Invalid booking date');
    }

    // Ensure Space exists (or auto-provision if seeded ID/name was passed)
    let space = await (this.prisma as any).space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space) {
      space = await (this.prisma as any).space.upsert({
        where: { name: dto.spaceName || dto.spaceId },
        update: {},
        create: {
          id: dto.spaceId,
          name: dto.spaceName || dto.spaceId,
          capacity: 4,
        },
      });
    }

    // Server-side overlap check via Prisma findFirst:
    // Two intervals [startA, endA) and [startB, endB) overlap iff startA < endB && endA > startB
    const conflictingBooking = await (this.prisma as any).booking.findFirst({
      where: {
        spaceId: space.id,
        date: bookingDate,
        status: { not: 'CANCELLED' },
        AND: [
          { startTime: { lt: dto.endTime } },
          { endTime: { gt: dto.startTime } },
        ],
      },
    });

    if (conflictingBooking) {
      throw new ConflictException(
        `Space is already booked on ${dto.date} between ${conflictingBooking.startTime} and ${conflictingBooking.endTime}`,
      );
    }

    return (this.prisma as any).booking.create({
      data: {
        userId,
        spaceId: space.id,
        date: bookingDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
        status: 'CONFIRMED',
      },
      include: {
        space: true,
        user: { select: { id: true, email: true } },
      },
    });
  }

  async findAll(user?: any) {
    const isLibrarian =
      user?.role === 'LIBRARIAN' || user?.role === 'ADMIN';

    return (this.prisma as any).booking.findMany({
      where: isLibrarian ? {} : { userId: user?.id ?? user?.sub },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      include: {
        space: true,
        user: { select: { id: true, email: true } },
      },
    });
  }
}
