import { IsEmail, IsEnum, IsNotEmpty } from '@nestjs/class-validator';
import { Role } from 'src/common/enums/user-role.enum';

export class UpdateRoleDto {
  @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @IsNotEmpty({ message: 'Role is required' })
  @IsEnum(Role, { message: 'Role must be either admin or user' })
  role: Role;
}
