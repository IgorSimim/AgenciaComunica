import { Cargo, PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

function requiredEnv(name: string) {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`A variável ${name} é obrigatória`)
  }
  return value
}

function parseBirthDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("SEED_ADMIN_BIRTH_DATE deve estar no formato AAAA-MM-DD")
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error("SEED_ADMIN_BIRTH_DATE não é uma data válida")
  }

  return date
}

async function main() {
  if (requiredEnv("SEED_ADMIN_CONFIRM") !== "CREATE_PRODUCTION_ADMIN") {
    throw new Error("Confirmação inválida para criar o administrador inicial")
  }

  requiredEnv("DATABASE_URL")

  const nome = requiredEnv("SEED_ADMIN_NAME")
  const email = requiredEnv("SEED_ADMIN_EMAIL").toLowerCase()
  const telefone = requiredEnv("SEED_ADMIN_PHONE")
  const dataNascimento = parseBirthDate(requiredEnv("SEED_ADMIN_BIRTH_DATE"))
  const senha = process.env.SEED_ADMIN_PASSWORD
  const sobre = process.env.SEED_ADMIN_BIO?.trim() ?? ""

  if (nome.length > 100) {
    throw new Error("SEED_ADMIN_NAME deve ter no máximo 100 caracteres")
  }
  if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("SEED_ADMIN_EMAIL deve ser um e-mail válido de até 100 caracteres")
  }
  if (!/^\d{8,15}$/.test(telefone)) {
    throw new Error("SEED_ADMIN_PHONE deve conter de 8 a 15 dígitos")
  }
  if (!senha || senha.length < 16) {
    throw new Error("SEED_ADMIN_PASSWORD deve ter pelo menos 16 caracteres")
  }
  if (sobre.length > 255) {
    throw new Error("SEED_ADMIN_BIO deve ter no máximo 255 caracteres")
  }

  const existing = await prisma.funcionario.findUnique({ where: { email } })
  if (existing) {
    if (existing.cargo !== Cargo.PROPRIETARIA || existing.deletedAt) {
      throw new Error("O e-mail já pertence a um funcionário não elegível; nenhum dado foi alterado")
    }

    console.log("Administrador já existe; nenhum dado foi alterado.")
    return
  }

  const existingPhone = await prisma.funcionario.findUnique({ where: { telefone } })
  if (existingPhone) {
    throw new Error("O telefone já está cadastrado; nenhum dado foi alterado")
  }

  const hashedPassword = await bcrypt.hash(senha, 12)
  await prisma.funcionario.create({
    data: {
      nome,
      email,
      senha: hashedPassword,
      telefone,
      sobre,
      dtnasc: dataNascimento,
      fotoUrl: "/logo.png",
      fotoPublicId: "",
      cargo: Cargo.PROPRIETARIA,
    },
  })

  console.log("Administrador inicial criado. A senha não foi registrada nos logs.")
}

main()
  .catch((error: unknown) => {
    console.error(
      "Seed de produção não concluído:",
      error instanceof Error ? error.message : "Erro desconhecido",
    )
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
