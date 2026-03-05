import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@example.com';
  let admin = await prisma.user.findUnique({ where: { email } });
  if (!admin) {
    const passwordHash = await bcrypt.hash('Admin@123', 10);
    admin = await prisma.user.create({
      data: {
        name: 'Administrador',
        email,
        passwordHash,
        role: 'ADMIN',
      },
    });
    console.log('Usuário admin criado:', admin.email, '| Senha: Admin@123');
  } else {
    console.log('Admin já existe:', admin.email);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
