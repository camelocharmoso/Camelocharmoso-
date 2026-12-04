/*
  ESTOQUE DA INTER AUTOMOTIVA
  ---------------------------------------------------------------
  Este arquivo é a "planilha" do site. Cada veículo é um bloco { ... }.
  Para editar sem mexer em código, abra o painel: admin.html
  (ele gera um estoque.js novo para substituir este).

  Campos:
    id           identificador único, sem espaço (vira o link #carro-id)
    marca        ex.: "Jeep"
    modelo       nome curto que aparece grande no card
    versao       linha menor, como está no documento/FIPE
    tipo         "suv" | "picape" | "hatch" | "seda" | "minivan" | "moto"
    premium      true para marcas/linhas premium (aparece no filtro Premium)
    ano          "2019/2020"
    km           número (sem ponto). null = não informado
    combustivel  "Flex", "Diesel", "Gasolina", "Híbrido"...
    preco        preço à vista para lojista (número)
    fipe         valor FIPE de referência (número). null = não mostrar
    status       "disponivel" | "vendido" | "reservado"
    foto         caminho da foto principal (webp, 960 px de largura)
    destaque     true = aparece na vitrine "Disponíveis agora"
    obs          texto curto opcional (ex.: "Blindada")

  Dados copiados do estoque publicado em interautomotiva.com.br
  (gravações de tela de 03/12/2026). Preço e FIPE: confirmar antes de publicar.
*/
window.ESTOQUE = [
  { id: "volvo-xc90-t8", marca: "Volvo", modelo: "XC90 T8 Inscription", versao: "XC90 T-8 Inscription 2.0 (Híbrido)", tipo: "suv", premium: true, ano: "2018/2019", km: 60000, combustivel: "Híbrido", preco: 157500, fipe: 207421, status: "disponivel", foto: "assets/carros/volvo-xc90.webp", destaque: true, obs: "" },
  { id: "bmw-x6-35i", marca: "BMW", modelo: "X6 xDrive35i", versao: "X6 xDrive 35i 3.0 306cv Bi-Turbo", tipo: "suv", premium: true, ano: "2016/2016", km: 100000, combustivel: "Gasolina", preco: 119900, fipe: 182046, status: "disponivel", foto: "assets/carros/bmw-x6.webp", destaque: true, obs: "Blindada" },
  { id: "ford-ecosport-se", marca: "Ford", modelo: "EcoSport SE 1.5", versao: "EcoSport SE 1.5 12V Flex 5p Aut.", tipo: "suv", premium: false, ano: "2019/2020", km: 63000, combustivel: "Flex", preco: 53500, fipe: 68286, status: "disponivel", foto: "assets/carros/ford-ecosport.webp", destaque: true, obs: "" },
  { id: "ktm-50-sx", marca: "KTM", modelo: "50 SX", versao: "KTM 50 SX (motocross infantil)", tipo: "moto", premium: false, ano: "2020/2020", km: 0, combustivel: "Gasolina", preco: 20000, fipe: 28000, status: "disponivel", foto: "assets/carros/ktm-50-sx.webp", destaque: true, obs: "" },

  { id: "jeep-commander-overland", marca: "Jeep", modelo: "Commander Overland TD", versao: "Commander Overland 2.2 TD 4x4 Diesel Aut.", tipo: "suv", premium: true, ano: "2024/2025", km: 50000, combustivel: "Diesel", preco: 176900, fipe: 207523, status: "vendido", foto: "assets/carros/jeep-commander.webp", destaque: false, obs: "" },
  { id: "vw-amarok-v6-extreme", marca: "Volkswagen", modelo: "Amarok V6 Extreme", versao: "Amarok Extreme CD 3.0 4x4 TB Diesel Aut.", tipo: "picape", premium: true, ano: "2019/2019", km: null, combustivel: "Diesel", preco: 125000, fipe: 150561, status: "vendido", foto: "assets/carros/vw-amarok-v6.webp", destaque: false, obs: "" },
  { id: "lr-discovery-sport-d180", marca: "Land Rover", modelo: "Discovery Sport D180 S", versao: "Discovery Sport S 2.0 4x4 Aut.", tipo: "suv", premium: true, ano: "2020/2020", km: 65000, combustivel: "Diesel", preco: 103500, fipe: 143521, status: "vendido", foto: "assets/carros/land-rover-discovery-sport.webp", destaque: false, obs: "" },
  { id: "fiat-toro-ranch", marca: "Fiat", modelo: "Toro Ranch 4x4", versao: "Toro Ranch 2.0 16V 4x4 TB Diesel Aut.", tipo: "picape", premium: false, ano: "2021/2022", km: 69000, combustivel: "Diesel", preco: 102900, fipe: 124613, status: "vendido", foto: "assets/carros/fiat-toro-ranch.webp", destaque: false, obs: "" },
  { id: "vw-amarok-highline", marca: "Volkswagen", modelo: "Amarok CD 4x4 Highline", versao: "Amarok Highline CD 2.0 16V TDI 4x4 Diesel Aut.", tipo: "picape", premium: false, ano: "2019/2020", km: 95000, combustivel: "Diesel", preco: 98990, fipe: 138993, status: "vendido", foto: "assets/carros/vw-amarok-high.webp", destaque: false, obs: "" },
  { id: "hyundai-creta-comfort", marca: "Hyundai", modelo: "Creta Comfort", versao: "Creta Comfort 1.0 TB 12V Flex Aut.", tipo: "suv", premium: false, ano: "2022/2023", km: 98000, combustivel: "Flex", preco: 83000, fipe: 103070, status: "vendido", foto: "assets/carros/hyundai-creta.webp", destaque: false, obs: "" },
  { id: "lr-evoque-dynamic", marca: "Land Rover", modelo: "Range Rover Evoque Dynamic", versao: "Range Rover Evoque Dynamic 2.0 Aut. 5p", tipo: "suv", premium: true, ano: "2014/2015", km: 92000, combustivel: "Gasolina", preco: 74900, fipe: 107044, status: "vendido", foto: "assets/carros/land-rover-evoque.webp", destaque: false, obs: "" },
  { id: "fiat-toro-volcano", marca: "Fiat", modelo: "Toro Volcano 4x4", versao: "Toro Volcano 2.0 16V 4x4 TB Diesel Aut.", tipo: "picape", premium: false, ano: "2016/2017", km: 90000, combustivel: "Diesel", preco: 68900, fipe: 89734, status: "vendido", foto: "assets/carros/fiat-toro-volcano.webp", destaque: false, obs: "" },
  { id: "fiat-toro-freedom", marca: "Fiat", modelo: "Toro Freedom AT", versao: "Toro Freedom 1.8 16V Flex Aut.", tipo: "picape", premium: false, ano: "2017/2018", km: 90000, combustivel: "Flex", preco: 65990, fipe: 81456, status: "vendido", foto: "assets/carros/fiat-toro-freedom.webp", destaque: false, obs: "" },
  { id: "lr-discovery-sport-si4", marca: "Land Rover", modelo: "Discovery Sport Si4 SE", versao: "Discovery Sport Si4 SE", tipo: "suv", premium: true, ano: "2016/2016", km: 80000, combustivel: "Gasolina", preco: 65500, fipe: 91868, status: "vendido", foto: "assets/carros/land-rover-discovery-sport-si4.webp", destaque: false, obs: "" },
  { id: "renault-captur-life", marca: "Renault", modelo: "Captur Life 1.6 AT", versao: "Captur Life 1.6 16V Flex 5p Aut.", tipo: "suv", premium: false, ano: "2020/2021", km: 72000, combustivel: "Flex", preco: 57900, fipe: 74968, status: "vendido", foto: "assets/carros/renault-captur.webp", destaque: false, obs: "" },
  { id: "vw-amarok-s", marca: "Volkswagen", modelo: "Amarok CD 4x4 S", versao: "Amarok CD 2.0 16V S TDI 4x4 Diesel", tipo: "picape", premium: false, ano: "2017/2017", km: 126000, combustivel: "Diesel", preco: 53900, fipe: 83748, status: "vendido", foto: "assets/carros/vw-amarok-s.webp", destaque: false, obs: "" },
  { id: "chevrolet-onix-plus", marca: "Chevrolet", modelo: "Onix Plus 1.0 Turbo AT", versao: "Onix Sedan Plus Premier 1.0 12V TB Flex Aut.", tipo: "seda", premium: false, ano: "2020/2021", km: 70000, combustivel: "Flex", preco: 51900, fipe: 66068, status: "vendido", foto: "assets/carros/chevrolet-onix-plus.webp", destaque: false, obs: "" },
  { id: "fiat-cronos-drive", marca: "Fiat", modelo: "Cronos Drive 1.3", versao: "Cronos Drive 1.3 8V Flex", tipo: "seda", premium: false, ano: "2019/2020", km: 79000, combustivel: "Flex", preco: 49990, fipe: 61100, status: "vendido", foto: "assets/carros/fiat-cronos.webp", destaque: false, obs: "" },
  { id: "jeep-renegade-sport", marca: "Jeep", modelo: "Renegade Sport AT", versao: "Renegade Sport 2.0 4x4 TB Diesel Aut.", tipo: "suv", premium: false, ano: "2016/2016", km: 96000, combustivel: "Diesel", preco: 47900, fipe: 71164, status: "vendido", foto: "assets/carros/jeep-renegade.webp", destaque: false, obs: "" },
  { id: "fiat-argo-drive", marca: "Fiat", modelo: "Argo Drive 1.0", versao: "Argo Drive 1.0 6V Flex", tipo: "hatch", premium: false, ano: "2021/2022", km: 70000, combustivel: "Flex", preco: 47500, fipe: 59312, status: "vendido", foto: "assets/carros/fiat-argo.webp", destaque: false, obs: "" },
  { id: "chevrolet-onix-lt", marca: "Chevrolet", modelo: "Onix 1.4 AT LT", versao: "Onix 1.4 AT LT", tipo: "hatch", premium: false, ano: "2019/2019", km: 90000, combustivel: "Flex", preco: 42500, fipe: 64521, status: "vendido", foto: "assets/carros/chevrolet-onix.webp", destaque: false, obs: "" },
  { id: "hyundai-hb20-unique", marca: "Hyundai", modelo: "HB20 1.0 Unique", versao: "HB20 Unique 1.0 Flex 12V Mec.", tipo: "hatch", premium: false, ano: "2018/2019", km: 89000, combustivel: "Flex", preco: 40500, fipe: 52784, status: "vendido", foto: "assets/carros/hyundai-hb20.webp", destaque: false, obs: "" },
  { id: "bmw-f750gs", marca: "BMW", modelo: "F 750 GS", versao: "F 750 GS Premium", tipo: "moto", premium: true, ano: "2020/2020", km: 49000, combustivel: "Gasolina", preco: 36990, fipe: 46507, status: "vendido", foto: "assets/carros/bmw-f750gs.webp", destaque: false, obs: "" },
  { id: "chevrolet-prisma-lt", marca: "Chevrolet", modelo: "Prisma 1.4 LT", versao: "Prisma Sedan LT 1.4 8V FlexPower 4p", tipo: "seda", premium: false, ano: "2016/2017", km: 98000, combustivel: "Flex", preco: 36500, fipe: 55854, status: "vendido", foto: "assets/carros/chevrolet-prisma.webp", destaque: false, obs: "" },
  { id: "renault-kwid-zen", marca: "Renault", modelo: "Kwid Zen", versao: "Kwid Zen 1.0", tipo: "hatch", premium: false, ano: "2022/2023", km: 90000, combustivel: "Flex", preco: 34990, fipe: null, status: "vendido", foto: "assets/carros/renault-kwid.webp", destaque: false, obs: "" },
  { id: "nissan-grand-livina", marca: "Nissan", modelo: "Grand Livina 1.8 S", versao: "Livina Grand S 1.8 16V Flex Fuel Mec.", tipo: "minivan", premium: false, ano: "2012/2013", km: 115000, combustivel: "Flex", preco: 29990, fipe: 42138, status: "vendido", foto: "assets/carros/nissan-grand-livina.webp", destaque: false, obs: "" },
  { id: "ford-fiesta-titanium", marca: "Ford", modelo: "Fiesta 1.6 AT", versao: "Fiesta 1.6 16V Flex Aut. 5p", tipo: "hatch", premium: false, ano: "2013/2014", km: 125000, combustivel: "Flex", preco: 27500, fipe: 40408, status: "vendido", foto: "assets/carros/ford-fiesta.webp", destaque: false, obs: "" },
  { id: "honda-cb500f", marca: "Honda", modelo: "CB 500F", versao: "CB 500F", tipo: "moto", premium: false, ano: "2014/2014", km: 63000, combustivel: "Gasolina", preco: 18500, fipe: 22142, status: "vendido", foto: "assets/carros/honda-cb500f.webp", destaque: false, obs: "" },
  { id: "citroen-c3-exclusive", marca: "Citroën", modelo: "C3 Exclusive 1.6 AT", versao: "C3 Exclusive 1.6 Flex Aut.", tipo: "hatch", premium: false, ano: "2009/2010", km: 79000, combustivel: "Flex", preco: 17500, fipe: 27101, status: "vendido", foto: "assets/carros/citroen-c3.webp", destaque: false, obs: "" }
];
