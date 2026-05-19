# ColetaJá

Website simples para avisar moradores sobre o horário da coleta de lixo, reduzindo o descarte fora de hora e ajudando a manter a comunidade mais limpa.

O layout tem uma página inicial com identidade visual inspirada nos esboços: verde, laranja, amarelo, fonte arredondada e caminhão desenhado em CSS.

## Funcionalidades

- Solicita permissão de localização pelo navegador.
- Encontra a área de coleta cadastrada mais próxima.
- Mostra o próximo horário do carro do lixo.
- Exibe contagem regressiva em tempo real.
- Cria notificação de lembrete enquanto a página estiver aberta.
- Permite escolher o bairro manualmente.
- Possui página inicial e seção de consulta.

## Como rodar

Abra a pasta do projeto no terminal:

```bash
cd "C:\Users\faria\Documents\ColetaJá"
```

Inicie o servidor local:

```bash
npm start
```

Depois acesse:

```text
http://localhost:5173
```

Também é possível abrir o arquivo `index.html` direto no navegador, mas localização e notificações funcionam melhor em `localhost`.

## Onde alterar os horários

Edite o arquivo:

```text
script.js
```

Cada área possui coordenadas e uma lista de horários:

```js
{
  weekday: 1,
  hour: 19,
  minute: 30
}
```

Os dias seguem o padrão do JavaScript:

- `0`: domingo
- `1`: segunda-feira
- `2`: terça-feira
- `3`: quarta-feira
- `4`: quinta-feira
- `5`: sexta-feira
- `6`: sábado

## Próximo passo para uso real

Para transformar em um site usado pela cidade, o ideal é trocar a base local por uma API com os bairros, ruas, coordenadas e horários oficiais da prefeitura ou da empresa de coleta.
