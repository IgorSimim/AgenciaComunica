import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { apiController } from '@/lib/api/api-controller'
import { checkRateLimit, rateLimitPolicies } from '@/lib/rate-limit'

// POST /api/loginfuncionario (Funcionário)
export async function POST(
    _request: NextRequest
) {
    const rateLimitResponse = await checkRateLimit(_request.headers, rateLimitPolicies.login)
    if (rateLimitResponse) return rateLimitResponse

    try {
        const body = await _request.json()
        const { email, senha } = body

        if (!email || !senha) {
            return NextResponse.json(
                { message: 'Email e senha são obrigatórios' },
                { status: 400 }
            )
        }

        const funcionario = await prisma.funcionario.findUnique({
            where: { email },
        })
        if (!funcionario || funcionario.deletedAt) {
            return NextResponse.json(
                { message: 'Email ou senha incorreta' },
                { status: 401 }
            )
        }

        const senhaValida = await bcryptjs.compare(senha, funcionario.senha)
        if (!senhaValida) {
            return NextResponse.json(
                { message: 'Email ou senha incorreta' },
                { status: 401 })
        }

        const secret = process.env.JWT_SECRET
        if (!secret) {
            throw new Error("JWT_SECRET não configurado")
        }

        const token = jwt.sign(
            {
                id: funcionario.id,
                email: funcionario.email,
                nome: funcionario.nome
            },
            secret,
            { expiresIn: '2h' }
        )

        return NextResponse.json({
            funcionario: {
                id: funcionario.id,
                nome: funcionario.nome,
                email: funcionario.email,
                cargo: funcionario.cargo,
            },
            token
        })
    } catch (error) {
        return apiController.handleError(error, 'Erro ao realizar login')
    }
} 