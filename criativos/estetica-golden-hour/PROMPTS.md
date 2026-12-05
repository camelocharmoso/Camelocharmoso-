# Estética "golden hour editorial": estudo e prompts

Estudo de 27 fotos de referência (ensaios de praia em Fernando de Noronha, mar e pedras, centro antigo com pinscher, brincos trançados, deserto).
Objetivo: levar fotos comuns para o mesmo nível de pele, luz e cor usando IA de edição de imagem.

## 1. O que faz essas fotos funcionarem

### Luz
- **Sol baixo e duro**, entre 15° e 30° acima do horizonte (a última hora antes do pôr do sol ou fim de tarde na cidade). Nada de luz chapada do meio-dia.
- **Luz lateral ou meio contraluz**: um lado do rosto dourado e o outro caindo para a sombra. A queda de luz é rápida, e é isso que esculpe o rosto, a clavícula, o abdômen e os braços.
- **Recorte de luz no cabelo** (rim light): os fios brilham em cobre e mel.
- **Sombras quentes e com informação**: marrom-chocolate, nunca azuladas nem pretas chapadas.
- Na cidade, a luz que bate nos prédios **volta quente** e preenche o rosto de leve.

### Pele (o ponto mais forte)
- **Brilho de pele hidratada**: highlights especulares no osso da bochecha, no dorso do nariz, no arco do cupido, nos ombros, na clavícula e na canela. Parece óleo corporal, não suor.
- **Textura preservada**: poros, sardas, pelinhos e pintas continuam lá. A pele não é lisa de plástico; é **uniforme na cor**, não sem textura.
- **Dodge & burn** (clarear e escurecer à mão) sutil: maçãs do rosto e mandíbula definidas, musculatura destacada pela luz.
- Tom de pele **âmbar, dourado e cobre**, com vermelhos controlados (sem pele rosada nem manchada).
- Olhos nítidos, com reflexo de luz (catchlight) e íris clara e detalhada.

### Cor (color grading)
- Altas luzes **cor de mel e âmbar**; meios-tons quentes; sombras **marrom quente**.
- **Verdes puxados para oliva e verde-escuro profundo**, menos saturados que o natural.
- Azul do céu e do mar **dessaturado e frio claro**, para contrastar com a pele quente (contraste laranja × azul).
- Saturação média; a cor vem da luz, não do slider.
- Contraste médio-alto, com **altas luzes suaves** (roll-off de filme, sem estourar) e grão fino.

### Câmera e lente
- **Retrato**: 85mm em f/1.4 a f/2, com fundo derretido (bokeh cremoso) e o foco cravado nos olhos.
- **Herói urbano**: 24mm a 35mm de **baixo para cima**, prédios em perspectiva e a pessoa dominando o quadro.
- **Detalhe**: 50mm a 85mm bem perto (o pinscher na bolsa, o brinco, as mãos com anéis).
- Formato vertical **4:5** (o do feed do Instagram).

### Direção de arte
- **Cor em bloco com contraste**: amarelo × verde, rosa × verde-escuro, laranja × folhagem, mostarda × turquesa.
- Acessórios com textura que pegam luz: metal dourado, contas, resina, couro brilhante.
- Pose com **queixo levemente para cima e olhar de três quartos**, boca relaxada e entreaberta, olhar distante ou direto e sério.

## 2. Prompt mestre (para editar a SUA foto)

Use em ferramentas de edição por imagem (Nano Banana / Gemini, ChatGPT Imagens, Higgsfield, Flux Kontext, Seedream etc.). Anexe a sua foto e cole:

```
Edit this photo into a high-end editorial fashion portrait with golden hour light. Keep the person's identity, face, body, pose, clothing and background exactly the same; only change light, skin finish and color grading.

LIGHT: low warm sun from the side (about 20° above the horizon), hard directional light at golden hour, sculpting the face and body with fast falloff into soft warm shadows. Warm rim light on the hair and shoulders, sun-kissed glow, subtle warm bounce light filling the shadow side.

SKIN: luminous, healthy, glowing skin with natural specular highlights on the cheekbones, nose bridge, collarbones and shoulders, like light body oil. Keep real skin texture (pores, freckles, fine hair visible), even skin tone, subtle dodge and burn to sculpt the cheekbones, jaw and muscles. No plastic skin, no blur, no airbrushing.

COLOR: warm cinematic grade: honey and amber highlights, warm golden midtones, rich chocolate-brown shadows (not black, not blue), greens shifted to deep olive, sky and water slightly desaturated cool blue for warm/cool contrast. Medium-high contrast, soft film-like highlight roll-off, fine 35mm film grain.

CAMERA: shot on a full-frame camera with an 85mm f/1.4 lens, creamy background bokeh, tack-sharp eyes with clear catchlights, professional retouching, magazine quality, 4:5 vertical.
```

**Negativo** (se a ferramenta aceitar):
```
plastic skin, airbrushed, overly smooth, waxy, blurry face, changed face, different person, oversaturated, orange skin, HDR, harsh black shadows, blue shadows, flat lighting, overexposed highlights, cartoon, CGI, extra fingers
```

## 3. Variações por cenário

Troque o bloco `LIGHT` / `COLOR` do prompt mestre conforme a foto.

**A. Praia ou natureza, fim de tarde (como Noronha e o mar e pedras)**
```
Low golden sunset light hitting the subject from the side, sea and sky in soft desaturated cool blue, wet hair with warm highlights, glowing sun-kissed skin with slight sheen, warm amber tones on rocks and sand, tropical foliage in the background rendered in deep olive green and blurred.
```

**B. Urbano, centro antigo (como a série do pinscher)**
```
Late afternoon sun bouncing between old buildings, warm golden light on the face and chest, low-angle hero perspective, buildings in muted cream, terracotta and faded blue tiles, slightly hazy warm air, street-fashion editorial mood, rich contrast, skin glowing with a light sheen.
```
Para o ângulo de baixo para cima: `shot from a low angle with a 24mm lens, buildings converging into the sky behind the subject`.

**C. Beauty / close de rosto (como os brincos trançados)**
```
Tight beauty close-up, warm directional sunlight from one side, glowing dewy skin with visible pores, glossy nude lips, sharp lashes and eyes with bright catchlights, dark green tropical leaves blurred in the background, one bold colorful accessory catching the light.
```

**D. Foto tirada no meio-dia ou na sombra (a mais difícil)**
```
Relight the scene as if shot at golden hour: replace flat light with a low warm sun from the left, add natural shadows and highlights consistent with that direction, warm the whole scene.
```
Atenção: essa reconstrói a luz, então confira se o rosto não mudou.

**E. Detalhe / produto (bolsa, pet, acessório)**
```
Close-up detail shot, 85mm, shallow depth of field, warm side light making leather, metal and textures shine, background melted into warm bokeh.
```

## 4. Se for gerar do zero (sem foto)

```
Editorial fashion photograph of [descrição da pessoa], wearing [roupa com cor forte, ex.: mustard yellow bikini and printed sarong], [cenário, ex.: rustic beach bar with thatched roof in Fernando de Noronha], at golden hour. Low warm side light, glowing sun-kissed skin with natural sheen and real texture, warm rim light in the hair, deep olive greens, warm chocolate shadows, honey highlights. Shot on an 85mm f/1.4, creamy bokeh, tack-sharp eyes, medium-high contrast, fine film grain, magazine retouching, vertical 4:5.
```

## 5. Na hora de fotografar (a IA melhora, mas não faz milagre)

1. Fotografe **na última hora de sol** ou no fim de tarde, com o sol **de lado**, não atrás de você.
2. Use **óleo corporal ou iluminador** nos ombros, na clavícula e nas maçãs do rosto; é daí que vem o brilho.
3. Coloque a pessoa **na borda entre luz e sombra** (perto de uma árvore, de um telhado ou de um prédio).
4. Escolha **uma cor forte** de roupa ou acessório que contraste com o fundo.
5. No celular, use o modo retrato ou a 2x ou 3x (nunca a grande-angular para rosto) e **baixe a exposição** um pouco para não estourar a pele.

## 6. Acabamento manual (Lightroom ou VSCO), se quiser finalizar

| Ajuste | Valor aproximado |
|---|---|
| Temperatura / Matiz | +8 a +15 / +3 |
| Exposição | −0,2 |
| Contraste | +15 |
| Realces / Sombras | −40 / +15 |
| Brancos / Pretos | +10 / −10 |
| Textura / Claridade | +5 / +8 (nunca negativo na pele) |
| HSL Verde | Matiz −30, Saturação −35, Luminância −25 |
| HSL Laranja | Saturação −5, Luminância +10 |
| HSL Azul | Saturação −25 |
| Gradação de cor | Realces âmbar (45°, 20%); Sombras laranja-marrom (35°, 10%) |
| Granulado | 15 |
