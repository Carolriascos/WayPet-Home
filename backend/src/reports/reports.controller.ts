import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { ReportsService } from './reports.service';

const requestValidationPipe = new ValidationPipe({
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: true,
});

type AuthenticatedRequest = Request & {
  user: { id: number; email: string; role: string };
};

const PHOTO_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};
const MAX_PHOTO_SIZE = 4 * 1024 * 1024;

@Controller('reports')
@UseGuards(JwtAuthGuard) // Todas las rutas quedan protegidas: se necesita un token valido
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_PHOTO_SIZE, files: 1 },
      fileFilter: (_request, file, callback) => {
        if (!PHOTO_EXTENSIONS[file.mimetype]) {
          return callback(
            new BadRequestException('Solo se permiten fotos JPG, PNG, WEBP o GIF.'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  async create(
    @Body(requestValidationPipe) createReportDto: CreateReportDto,
    @UploadedFile() photo: Express.Multer.File | undefined,
    @Req() request: AuthenticatedRequest,
  ) {
    // Seguimos aceptando los reportes JSON sin fotografía (compatibilidad).
    if (!photo) {
      return this.reportsService.create(createReportDto, request.user.id);
    }

    const filename = `${randomUUID()}.${PHOTO_EXTENSIONS[photo.mimetype]}`;
    // Es la misma carpeta que NestJS sirve como /uploads en main.ts.
    const directory = join(__dirname, '..', '..', 'uploads', 'reports');
    await mkdir(directory, { recursive: true });
    const filePath = join(directory, filename);
    await writeFile(filePath, photo.buffer, { flag: 'wx' });

    // Render proporciona RENDER_EXTERNAL_URL automáticamente.
    // En local se usa el host de la petición. Guardamos URL absoluta
    // para que las tarjetas del frontend puedan mostrar la imagen.
    const origin = process.env.RENDER_EXTERNAL_URL
      || `${request.protocol}://${request.get('host') || 'localhost:3000'}`;
    const photoUrl = new URL(`/uploads/reports/${filename}`, origin).toString();

    try {
      return await this.reportsService.create(
        { ...createReportDto, photoUrl },
        request.user.id,
      );
    } catch (error) {
      // No dejamos archivos huérfanos si PostgreSQL rechaza el reporte.
      await unlink(filePath).catch(() => undefined);
      throw error;
    }
  }

  @Get()
  findAll() {
    return this.reportsService.findAll();
  }

  @Get('mine')
  findMine(@Req() request: AuthenticatedRequest) {
    return this.reportsService.findMine(request.user.id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reportsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(requestValidationPipe) updateReportDto: UpdateReportDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.reportsService.update(id, updateReportDto, request.user);
  }
}
