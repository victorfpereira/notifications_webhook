import { IsString, IsArray, IsOptional, MinLength, MaxLength } from 'class-validator';

export class CreateNotificationDto {
  @IsString()
  @MinLength(1, { message: 'Título é obrigatório.' })
  @MaxLength(200)
  title: string;

  @IsString()
  @MinLength(1, { message: 'Corpo da mensagem é obrigatório.' })
  body: string;

  /** IDs dos usuários destinatários. Se vazio ou não enviado, envia para todos (USER). */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  userIds?: string[];
}
