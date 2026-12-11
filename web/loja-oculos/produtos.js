/* =========================================================
   CONFIGURAÇÃO DA LOJA — edite só este arquivo
   ========================================================= */

const LOJA = {
  nome: "SUA LOJA",                 // nome que aparece no topo
  slogan: "Óculos originais · peças únicas",
  whatsapp: "5581999999999",        // DDI + DDD + número, só dígitos
  instagram: "sualoja",             // sem @
  margem: 50,                       // R$ somados ao custo de TODOS os produtos
};

/* Categorias (a ordem aqui é a ordem do menu) */
const CATEGORIAS = [
  { id: "grife",      nome: "Óculos de grife" },
  { id: "esportivas", nome: "Lupas esportivas" },
  { id: "metal",      nome: "Lupas em metal" },
  { id: "descanso",   nome: "Lupas de descanso" },
  { id: "bones",      nome: "Bonés" },
  { id: "acessorios", nome: "Acessórios" },
];

/* PRODUTOS
   - custo: o preço que VOCÊ paga (o site soma a margem sozinho)
   - foto:  caminho da foto, ex.: "fotos/aviador-dourado.jpg" (deixe "" para usar o desenho)
   - unica: true mostra o selo "Peça única"
   - esgotado: true deixa o card cinza e sem botão
   Troque os exemplos abaixo pelas suas peças. */
const PRODUTOS = [
  { id: 1,  categoria: "grife",      nome: "Aviador dourado · lente azulada",        custo: 100, foto: "", unica: true },
  { id: 2,  categoria: "grife",      nome: "Aviador grafite · lente degradê",        custo: 100, foto: "", unica: true },
  { id: 3,  categoria: "grife",      nome: "Quadrado preto · haste madeira",         custo: 100, foto: "", unica: true },
  { id: 4,  categoria: "grife",      nome: "Redondo prata · lente espelhada",        custo: 100, foto: "", unica: true },
  { id: 5,  categoria: "esportivas", nome: "Esportivo envolvente · lente prizm",     custo: 120, foto: "", unica: true },
  { id: 6,  categoria: "esportivas", nome: "Esportivo meia armação · lente azul",    custo: 110, foto: "", unica: true },
  { id: 7,  categoria: "metal",      nome: "Metal oval · lente vermelha",            custo: 150, foto: "", unica: true },
  { id: 8,  categoria: "metal",      nome: "Metal quadrado · lente verde",           custo: 140, foto: "", unica: true },
  { id: 9,  categoria: "descanso",   nome: "Armação de descanso · preta",            custo: 80,  foto: "", unica: true },
  { id: 10, categoria: "bones",      nome: "Boné aba curva · preto",                 custo: 60,  foto: "", unica: true },
  { id: 11, categoria: "acessorios", nome: "Case rígida para óculos",                custo: 25,  foto: "", unica: false },
  { id: 12, categoria: "acessorios", nome: "Spray limpa-lentes",                     custo: 15,  foto: "", unica: false },
];
