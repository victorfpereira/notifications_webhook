import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { CurrentUser, CurrentUserPayload } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/types/role';

@Controller('notifications')
@UseGuards(AuthGuard('jwt'))
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('my')
  findMy(
    @CurrentUser() user: CurrentUserPayload,
    @Query('page') page = '1',
    @Query('filter') filter?: 'all' | 'read' | 'unread',
  ) {
    return this.notificationsService.findForUser(user, parseInt(page, 10) || 1, filter);
  }

  @Patch('my/:recipientId/read')
  markAsRead(@Param('recipientId') recipientId: string, @CurrentUser() user: CurrentUserPayload) {
    return this.notificationsService.markAsRead(recipientId, user);
  }

  @Post('my/read-all')
  markAllAsRead(@CurrentUser() user: CurrentUserPayload) {
    return this.notificationsService.markAllAsRead(user);
  }

  @Delete('my/:recipientId')
  deleteOne(@Param('recipientId') recipientId: string, @CurrentUser() user: CurrentUserPayload) {
    return this.notificationsService.deleteRecipient(recipientId, user);
  }

  @Delete('my/batch')
  deleteMany(@Body('recipientIds') recipientIds: string[], @CurrentUser() user: CurrentUserPayload) {
    return this.notificationsService.deleteMany(recipientIds ?? [], user);
  }

  @Delete('my')
  deleteAll(@CurrentUser() user: CurrentUserPayload) {
    return this.notificationsService.deleteAllForUser(user);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateNotificationDto, @CurrentUser('id') adminId: string) {
    return this.notificationsService.create(adminId, dto);
  }

  @Get('sent')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  findSent(@CurrentUser('id') adminId: string, @Query('page') page = '1') {
    return this.notificationsService.findSentByAdmin(adminId, parseInt(page, 10) || 1);
  }
}
