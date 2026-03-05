import { IsIn } from 'class-validator';
import { Role } from '../../common/types/role';

export class UpdateUserRoleDto {
  @IsIn([Role.USER, Role.ADMIN], { message: 'Role deve ser USER ou ADMIN.' })
  role: Role;
}
