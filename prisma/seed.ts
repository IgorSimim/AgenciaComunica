import { Cargo, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const demoPassword = "-Senha123";

const funcionariosData = [
  {
    nome: "Proprietária da Agência",
    email: "proprietaria@empresaA.com",
    telefone: "11999999999",
    sobre: "Responsável pela gestão e pelo relacionamento com os clientes.",
    dtnasc: new Date("1985-03-15"),
    fotoUrl: "/home/img-equipe-larissa.png",
    fotoPublicId: "",
    cargo: Cargo.PROPRIETARIA,
  },
  {
    nome: "Analista de Recursos Humanos",
    email: "funcionarioA@example.com",
    telefone: "11988888888",
    sobre: "Cuida da organização interna e do apoio à equipe.",
    dtnasc: new Date("1990-01-01"),
    fotoUrl: "/home/img-equipe-paulo.png",
    fotoPublicId: "",
    cargo: Cargo.RH,
  },
  {
    nome: "Redatora de Conteúdo",
    email: "funcionarioB@example.com",
    telefone: "11977777777",
    sobre: "Planeja conteúdos e textos para as campanhas dos clientes.",
    dtnasc: new Date("1992-05-15"),
    fotoUrl: "/home/img-equipe-larissa.png",
    fotoPublicId: "",
    cargo: Cargo.REDATORA,
  },
  {
    nome: "Sócio da Agência",
    email: "funcionarioC@example.com",
    telefone: "11966666666",
    sobre: "Apoia a operação e o planejamento estratégico da agência.",
    dtnasc: new Date("1980-01-01"),
    fotoUrl: "/home/img-equipe-paulo.png",
    fotoPublicId: "",
    cargo: Cargo.PROPRIETARIA,
  },
  {
    nome: "Designer Gráfica",
    email: "designer@example.com",
    telefone: "11955555555",
    sobre: "Cria identidades visuais e materiais para redes sociais.",
    dtnasc: new Date("1994-06-12"),
    fotoUrl: "/home/img-equipe-larissa.png",
    fotoPublicId: "",
    cargo: Cargo.DESIGNER,
  },
  {
    nome: "Videomaker",
    email: "videomaker@example.com",
    telefone: "11944444444",
    sobre: "Produz e edita vídeos para campanhas e redes sociais.",
    dtnasc: new Date("1991-09-20"),
    fotoUrl: "/home/img-equipe-paulo.png",
    fotoPublicId: "",
    cargo: Cargo.VIDEOMAKER,
  },
  {
    nome: "Gestor de Tráfego",
    email: "trafego@example.com",
    telefone: "11933333333",
    sobre: "Planeja e acompanha campanhas de anúncios digitais.",
    dtnasc: new Date("1988-11-03"),
    fotoUrl: "/home/img-equipe-larissa.png",
    fotoPublicId: "",
    cargo: Cargo.GESTORTRAFEGO,
  },
];

const empresasData = [
  {
    cnpj: "12.345.678/0001-90",
    nome: "Café Aurora",
    email: "empresaA@example.com",
    setor: "Alimentação",
    logotipoUrl: "/logo.png",
    logotipoPublicId: "",
  },
  {
    cnpj: "23.456.789/0001-01",
    nome: "Clínica Horizonte",
    email: "clinica@example.com",
    setor: "Saúde",
    logotipoUrl: "/sobre-nos/icon-missao.png",
    logotipoPublicId: "",
  },
  {
    cnpj: "34.567.890/0001-12",
    nome: "Ateliê Flor",
    email: "atelie@example.com",
    setor: "Comércio",
    logotipoUrl: "/home/branding.png",
    logotipoPublicId: "",
  },
];

const servicosData = [
  {
    nome: "Marketing Digital",
    descricao: "Planejamento integrado de marketing digital para empresas.",
    preco: 1500,
    simboloUrl: "/home/gestao-de-anuncios-online.png",
    simboloPublicId: "",
    funcionarioEmail: "trafego@example.com",
  },
  {
    nome: "Design Gráfico",
    descricao: "Criação de materiais visuais para marcas e campanhas.",
    preco: 800,
    simboloUrl: "/home/identidade-visual.png",
    simboloPublicId: "",
    funcionarioEmail: "designer@example.com",
  },
  {
    nome: "Gestão de Redes Sociais",
    descricao: "Planejamento de calendário editorial e conteúdo para redes.",
    preco: 1200,
    simboloUrl: "/home/gestao-de-redes-sociais.png",
    simboloPublicId: "",
    funcionarioEmail: "funcionarioB@example.com",
  },
];

function monthStart(offset = 0) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + offset, 1);
}

function getFuncionarioId(
  funcionariosByEmail: Map<string, number>,
  email: string,
) {
  const id = funcionariosByEmail.get(email);
  if (!id) {
    throw new Error(`Funcionário do seed não encontrado: ${email}`);
  }
  return id;
}

async function ensureContrato(data: {
  empresaCod: number;
  servicoId: number;
  termos: string;
  dataInicio: Date;
  dataFim: Date;
  valorTotal: number;
}) {
  const existing = await prisma.contrato.findFirst({
    where: {
      empresaCod: data.empresaCod,
      servicoId: data.servicoId,
      termos: data.termos,
    },
  });

  if (existing) return existing;
  return prisma.contrato.create({ data });
}

async function ensureAtividade(data: {
  funcionarioId: number;
  tarefa: string;
  area: string;
  descricao: string;
  prioridade: string;
  status: string;
  ultimaModificacao: Date;
}) {
  const existing = await prisma.atividade.findFirst({
    where: {
      funcionarioId: data.funcionarioId,
      tarefa: data.tarefa,
    },
  });

  if (existing) return existing;
  return prisma.atividade.create({ data });
}

export async function main() {
  const funcionariosByEmail = new Map<string, number>();

  for (const funcionarioData of funcionariosData) {
    const senha = await bcrypt.hash(demoPassword, 10);
    const funcionario = await prisma.funcionario.upsert({
      where: { email: funcionarioData.email },
      update: {
        nome: funcionarioData.nome,
        telefone: funcionarioData.telefone,
        sobre: funcionarioData.sobre,
        dtnasc: funcionarioData.dtnasc,
        fotoUrl: funcionarioData.fotoUrl,
        fotoPublicId: funcionarioData.fotoPublicId,
        cargo: funcionarioData.cargo,
      },
      create: {
        ...funcionarioData,
        senha,
      },
    });
    funcionariosByEmail.set(funcionario.email, funcionario.id);
  }

  const empresasByEmail = new Map<string, number>();
  for (const empresaData of empresasData) {
    const senha = await bcrypt.hash(demoPassword, 10);
    const empresa = await prisma.empresa.upsert({
      where: { email: empresaData.email },
      update: {
        cnpj: empresaData.cnpj,
        nome: empresaData.nome,
        setor: empresaData.setor,
        logotipoUrl: empresaData.logotipoUrl,
        logotipoPublicId: empresaData.logotipoPublicId,
        ativa: true,
        funcionario_id: getFuncionarioId(
          funcionariosByEmail,
          "proprietaria@empresaA.com",
        ),
      },
      create: {
        ...empresaData,
        senha,
        ativa: true,
        funcionario_id: getFuncionarioId(
          funcionariosByEmail,
          "proprietaria@empresaA.com",
        ),
      },
    });
    empresasByEmail.set(empresa.email, empresa.cod);
  }

  const servicosByName = new Map<string, number>();
  for (const servicoData of servicosData) {
    const { funcionarioEmail, ...data } = servicoData;
    const servico = await prisma.servico.upsert({
      where: { nome: data.nome },
      update: {
        descricao: data.descricao,
        preco: data.preco,
        simboloUrl: data.simboloUrl,
        simboloPublicId: data.simboloPublicId,
        funcionario_id: getFuncionarioId(funcionariosByEmail, funcionarioEmail),
      },
      create: {
        ...data,
        funcionario_id: getFuncionarioId(funcionariosByEmail, funcionarioEmail),
      },
    });
    servicosByName.set(servico.nome, servico.cod);
  }

  const dataInicio = monthStart();
  const dataFim = monthStart(12);
  dataFim.setDate(0);

  const contratosData = [
    {
      empresaEmail: "empresaA@example.com",
      servicoNome: "Marketing Digital",
      termos: "Plano de marketing digital demonstrativo - Café Aurora",
      valorTotal: 1500,
    },
    {
      empresaEmail: "empresaA@example.com",
      servicoNome: "Gestão de Redes Sociais",
      termos: "Gestão mensal de redes sociais - Café Aurora",
      valorTotal: 1200,
    },
    {
      empresaEmail: "clinica@example.com",
      servicoNome: "Design Gráfico",
      termos: "Pacote de identidade visual demonstrativo - Clínica Horizonte",
      valorTotal: 800,
    },
    {
      empresaEmail: "atelie@example.com",
      servicoNome: "Marketing Digital",
      termos: "Campanha de divulgação demonstrativa - Ateliê Flor",
      valorTotal: 1500,
    },
  ];

  for (const contratoData of contratosData) {
    const empresaCod = empresasByEmail.get(contratoData.empresaEmail);
    const servicoId = servicosByName.get(contratoData.servicoNome);
    if (!empresaCod || !servicoId) {
      throw new Error(
        `Não foi possível relacionar o contrato "${contratoData.termos}"`,
      );
    }

    await ensureContrato({
      empresaCod,
      servicoId,
      termos: contratoData.termos,
      dataInicio,
      dataFim,
      valorTotal: contratoData.valorTotal,
    });
  }

  const feedbacksData = [
    {
      empresaEmail: "empresaA@example.com",
      titulo: "Ótimo resultado nas redes sociais",
      avaliacao: 5,
      comentario: "O conteúdo ajudou a aumentar o movimento no café.",
    },
    {
      empresaEmail: "clinica@example.com",
      titulo: "Identidade visual consistente",
      avaliacao: 4,
      comentario: "A equipe entregou materiais alinhados à marca da clínica.",
    },
  ];

  for (const feedbackData of feedbacksData) {
    const { empresaEmail, ...data } = feedbackData;
    const empresaCod = empresasByEmail.get(empresaEmail);
    if (!empresaCod) {
      throw new Error(`Empresa do feedback não encontrada: ${empresaEmail}`);
    }

    const existing = await prisma.feedback.findFirst({
      where: {
        empresaCod,
        titulo: feedbackData.titulo,
      },
    });
    if (!existing) {
      await prisma.feedback.create({
        data: {
          ...data,
          empresaCod,
          data: monthStart(),
        },
      });
    }
  }

  const atividadesData = [
    {
      funcionarioEmail: "funcionarioB@example.com",
      tarefa: "Planejar calendário de conteúdo",
      area: "Redes sociais",
      descricao: "Preparar as publicações do próximo mês para o Café Aurora.",
      prioridade: "alta",
      status: "em andamento",
    },
    {
      funcionarioEmail: "designer@example.com",
      tarefa: "Criar peças da campanha de identidade visual",
      area: "Design",
      descricao: "Desenvolver peças digitais para a Clínica Horizonte.",
      prioridade: "media",
      status: "pendente",
    },
    {
      funcionarioEmail: "videomaker@example.com",
      tarefa: "Editar vídeo de apresentação da agência",
      area: "Audiovisual",
      descricao: "Finalizar um vídeo curto para os canais da agência.",
      prioridade: "baixa",
      status: "concluida",
    },
  ];

  const atividades = [];
  for (const atividadeData of atividadesData) {
    const { funcionarioEmail, ...data } = atividadeData;
    const atividade = await ensureAtividade({
      ...data,
      funcionarioId: getFuncionarioId(funcionariosByEmail, funcionarioEmail),
      ultimaModificacao: new Date(),
    });
    atividades.push(atividade);
  }

  const primeiraAtividade = atividades[0];
  if (!primeiraAtividade) {
    throw new Error("Nenhuma atividade demonstrativa foi criada");
  }

  const comentarioDescricao =
    "O calendário inicial está pronto para revisão da equipe.";
  const comentarioExistente = await prisma.comentario.findFirst({
    where: {
      atividadeId: primeiraAtividade.id,
      funcionarioId: getFuncionarioId(
        funcionariosByEmail,
        "designer@example.com",
      ),
      descricao: comentarioDescricao,
    },
  });
  if (!comentarioExistente) {
    await prisma.comentario.create({
      data: {
        atividadeId: primeiraAtividade.id,
        funcionarioId: getFuncionarioId(
          funcionariosByEmail,
          "designer@example.com",
        ),
        descricao: comentarioDescricao,
        data: new Date(),
      },
    });
  }

  const arquivoNome = "Referência visual da campanha.png";
  const arquivoExistente = await prisma.arquivo.findFirst({
    where: {
      atividadeId: primeiraAtividade.id,
      nome: arquivoNome,
    },
  });
  if (!arquivoExistente) {
    await prisma.arquivo.create({
      data: {
        atividadeId: primeiraAtividade.id,
        nome: arquivoNome,
        url: "/home/branding.png",
        tipo: "png",
        uploadData: new Date(),
      },
    });
  }

  const projetosData = [
    {
      nome: "Campanha de lançamento do Café Aurora",
      descricao: "Planejamento de conteúdo e anúncios para o lançamento sazonal.",
      categoria: "marketing",
      status: "em andamento",
      dataInicio: monthStart(-1),
      prazo: monthStart(2),
      dataFim: monthStart(3),
    },
    {
      nome: "Atualização do portfólio da agência",
      descricao: "Organização de cases e materiais institucionais.",
      categoria: "design",
      status: "planejado",
      dataInicio: monthStart(1),
      prazo: monthStart(3),
      dataFim: monthStart(4),
    },
  ];

  for (const projetoData of projetosData) {
    await prisma.projeto.upsert({
      where: { nome: projetoData.nome },
      update: {},
      create: projetoData,
    });
  }

  console.log(
    "Seed concluído: equipe, empresas, serviços, contratos, feedbacks, atividades, comentários, arquivos e projetos demonstrativos estão disponíveis.",
  );
}

main()
  .catch((error) => {
    console.error("Erro ao executar o seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
