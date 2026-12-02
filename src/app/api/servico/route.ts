import { NextResponse, NextRequest } from "next/server"
import prisma from "@/lib/prisma"
import { authorizeFuncionario, cargosServico } from "@/lib/api/funcionario-auth"
import { apiController } from "@/lib/api/api-controller"

function normalizeText(value: string) {
    return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR")
}

// GET /api/servico
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const nome = searchParams.get("nome")?.trim()
        const precoMinRaw = searchParams.get("precoMin")
        const precoMaxRaw = searchParams.get("precoMax")
        const precoMin = precoMinRaw === null ? undefined : Number(precoMinRaw)
        const precoMax = precoMaxRaw === null ? undefined : Number(precoMaxRaw)

        if (
            (precoMin !== undefined && (!Number.isFinite(precoMin) || precoMin < 0))
            || (precoMax !== undefined && (!Number.isFinite(precoMax) || precoMax < 0))
            || (precoMin !== undefined && precoMax !== undefined && precoMin > precoMax)
        ) {
            return NextResponse.json(
                { message: "Parâmetros de filtro inválidos" },
                { status: 400 }
            )
        }

        const servicos = await prisma.servico.findMany({
            where: {
                ...((precoMin !== undefined || precoMax !== undefined) && {
                    preco: {
                        ...(precoMin !== undefined && { gte: precoMin }),
                        ...(precoMax !== undefined && { lte: precoMax }),
                    },
                }),
            },
            select: {
                cod: true,
                nome: true,
                descricao: true,
                preco: true,
                simboloUrl: true,
                createdAt: true,
                updatedAt: true
            },
            orderBy: { cod: "asc" },
        })
        const servicosFiltrados = nome
            ? servicos.filter((servico) => normalizeText(servico.nome).includes(normalizeText(nome)))
            : servicos

        return NextResponse.json(
            { servicos: servicosFiltrados },
            { status: 200 }
        )
    } catch (error) {
        return apiController.handleError(error, "Erro ao buscar serviços")
    }
}

// POST /api/servico
export async function POST(
    _request: NextRequest
) {
    try {
        const auth = await authorizeFuncionario(cargosServico)
        if (auth.response) {
            return auth.response
        }
        const { funcionario } = auth

        const data = await _request.json()

        const { nome, descricao, preco, simboloUrl, simboloPublicId } = data
        const precoNumerico = Number(preco)
        if (!nome || !descricao || !simboloUrl || !simboloPublicId || !Number.isFinite(precoNumerico) || precoNumerico <= 0) {
            return NextResponse.json(
                { message: "Nome, descrição, símbolo e preço positivo são obrigatórios" },
                { status: 400 }
            )
        }

        const existingServico = await prisma.servico.findFirst({
            where: { nome }
        })

        if (existingServico) {
            return NextResponse.json(
                { message: "Já existe um serviço com este nome" },
                { status: 409 }
            )
        }

        const newServico = await prisma.servico.create({
            data: {
                funcionario_id: funcionario.id,
                nome,
                descricao,
                preco: precoNumerico,
                simboloUrl,
                simboloPublicId
            },
        })

        return NextResponse.json(
            { servico: newServico },
            { status: 201 }
        )
    } catch (error) {
        return apiController.handleError(error, "Erro ao criar serviço")
    }
}