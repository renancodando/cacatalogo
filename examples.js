export const examples = [
  [
    'Rosas de Amor',
    'Buquês',
    15990,
    'Rosas vermelhas e rosadas com folhagens, papel kraft e laço de cetim. Uma escolha romântica para surpreender.',
    'Mais vendido',
  ],
  [
    'Doce Margarida',
    'Arranjos',
    11990,
    'Margaridas brancas e folhagens em um arranjo delicado com base de cerâmica.',
    '',
  ],
  [
    'Tulipas Rosé',
    'Buquês',
    18990,
    'Tulipas em tons de rosa, envoltas em papel pastel e finalizadas com fita. Disponibilidade conforme a estação.',
    'Novidade',
  ],
  [
    'Jardim Secreto',
    'Vasos',
    14990,
    'Flores do campo em lilás, amarelo e branco acompanhadas de vaso decorativo.',
    '',
  ],
  [
    'Carinho em Flor',
    'Presentes',
    9990,
    'Rosas claras com cartão para sua mensagem e embalagem de presente.',
    '',
  ],
  [
    'Sol da Manhã',
    'Arranjos',
    12990,
    'Arranjo de flores alaranjadas e vermelhas com toques de amarelo em base de cerâmica.',
    '',
  ],
  [
    'Sonho Lilás',
    'Buquês',
    13990,
    'Flores lilás, rosa e branco com folhagens e acabamento em fita.',
    '',
  ],
  [
    'Feliz Primavera',
    'Presentes',
    16990,
    'Um buquê colorido de flores da estação acompanhado de cartão e caixa de chocolates.',
    '',
  ],
]

export function initialCatalog() {
  return {
    phone: '',
    nextId: examples.length + 1,
    products: examples.map(([name, category, price, description, badge], style) => ({
      id: style + 1,
      name,
      category,
      price,
      description,
      badge,
      style,
      visible: 1,
    })),
  }
}
