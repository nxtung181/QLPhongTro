import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { IS_PUBLIC } from '../decorators/public.decorator';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(private reflector: Reflector) { }

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [
        context.getHandler(),
        context.getClass(),
      ]
    );
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [
        context.getHandler(),
        context.getClass()
      ],
    );
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const { user } = context.switchToHttp().getRequest();

    if (!user) throw new ForbiddenException('USER_NOT_AUTHENTICATED');

    if (requiredRoles && requiredRoles.length > 0) {
      const userRoles = user.roles
      const hasRole = requiredRoles.some(role => userRoles.includes(role));
      if (!hasRole) throw new ForbiddenException('ROLE_NOT_ALLOWED');
    }

    if (requiredPermissions && requiredPermissions.length > 0) {
      const userPermissions = user?.permissions;
      const hasPermission = requiredPermissions.every(p => userPermissions.includes(p));
      if (!hasPermission) throw new ForbiddenException('PERMISSION_NOT_ALLOWED');
    }

    return true;
  }
}
