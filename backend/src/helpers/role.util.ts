import { Role } from "src/modules/role/role.entity";
import { User } from "src/modules/user/user.entity";
import { EntityManager } from "typeorm";


export const hasRole = (user: User, roleName: string): boolean => {
    return !!user?.roles?.some(role => role.name === roleName);
};

export const isAdmin = (user: User): boolean =>
    hasRole(user, Role.ROLE_ADMIN);

export const isLandlord = (user: User): boolean =>
    hasRole(user, Role.ROLE_LANDLORD);

export const isTenant = (user: User): boolean =>
    hasRole(user, Role.ROLE_TENANT);

export const addRoleIfNotExists = async (
    manager: EntityManager,
    userId: number,
    role: Role,
): Promise<void> => {
    const roles = await manager
        .createQueryBuilder()
        .relation(User, 'roles')
        .of(userId)
        .loadMany<Role>();

    if (!roles.some(r => r.id === role.id)) {
        await manager
            .createQueryBuilder()
            .relation(User, 'roles')
            .of(userId)
            .add(role.id);
    }
};
