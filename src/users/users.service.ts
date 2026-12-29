import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Not, Repository } from 'typeorm';
import { Role } from '../common/entities/role.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
  ) {}

  async create({ role, password, ...data }: CreateUserDto) {
    await this.checkDuplicates(data.username, data.email);
    const user = await this.users.save(
      this.users.create({
        ...data,
        password: await bcrypt.hash(password, 10),
        roleId: await this.getRoleId(role),
      }),
    );
    return this.findOne(user.id);
  }

  findAll() {
    return this.users.find({ relations: { role: true } });
  }

  async findOne(id: string) {
    const user = await this.users.findOne({ where: { id }, relations: { role: true } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async update(id: string, { role, password, ...data }: UpdateUserDto) {
    await this.findOne(id);
    await this.checkDuplicates(data.username, data.email, id);
    const changes: Partial<User> = { ...data };
    if (password) changes.password = await bcrypt.hash(password, 10);
    if (role) changes.roleId = await this.getRoleId(role);
    if (Object.keys(changes).length) await this.users.update(id, changes);
    return this.findOne(id);
  }

  async deactivate(id: string) {
    await this.findOne(id);
    await this.users.update(id, { isActive: false });
    return this.findOne(id);
  }

  // Lo usará Jorge para el login (turno 4)
  findByEmailWithPassword(email: string) {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.password')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.email = :email', { email })
      .getOne();
  }

  private async getRoleId(code: string) {
    const role = await this.roles.findOneBy({ code });
    if (!role) throw new NotFoundException('Rol no encontrado');
    return role.id;
  }

  private async checkDuplicates(username?: string, email?: string, id?: string) {
    const where = [
      ...(username ? [{ username, ...(id && { id: Not(id) }) }] : []),
      ...(email ? [{ email, ...(id && { id: Not(id) }) }] : []),
    ];
    if (where.length && (await this.users.exists({ where }))) {
      throw new ConflictException('El username o email ya existe');
    }
  }
}