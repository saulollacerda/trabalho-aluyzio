# Elo — Gestão de pessoas | Grupo 3

Sistema da disciplina Gestão e Liderança de Pessoas para compensação, custos e indicadores operacionais. Reúne frontend responsivo, API REST em Node.js, banco relacional e documentação interativa pelo Swagger.

Este guia explica como instalar, entrar no sistema, usar cada módulo, apresentar os dados fictícios e preparar uma implantação.

## Sumário

1. [Perfis e visões de usuário](#1-perfis-e-visões-de-usuário)
2. [Instalar e executar localmente](#2-instalar-e-executar-localmente)
3. [Fazer login e conhecer a navegação](#3-fazer-login-e-conhecer-a-navegação)
4. [Conferir a demonstração pronta](#4-conferir-a-demonstração-pronta)
5. [Configurar a estrutura e os parâmetros](#5-configurar-a-estrutura-e-os-parâmetros)
6. [Cadastrar e gerenciar colaboradores](#6-cadastrar-e-gerenciar-colaboradores)
7. [Registrar entradas e desligamentos](#7-registrar-entradas-e-desligamentos)
8. [Registrar horas extras](#8-registrar-horas-extras)
9. [Registrar faltas e atrasos](#9-registrar-faltas-e-atrasos)
10. [Consultar e calcular custos de turnover](#10-consultar-e-calcular-custos-de-turnover)
11. [Consultar dashboard e indicadores](#11-consultar-dashboard-e-indicadores)
12. [Consultar auditoria e exportar dados](#12-consultar-auditoria-e-exportar-dados)
13. [Usar a API pelo Swagger](#13-usar-a-api-pelo-swagger)
14. [Executar testes e demonstração automática](#14-executar-testes-e-demonstração-automática)
15. [Preservar dados e repetir a apresentação](#15-preservar-dados-e-repetir-a-apresentação)
16. [Usar PostgreSQL, Docker ou Vercel](#16-usar-postgresql-docker-ou-vercel)
17. [Resolver problemas comuns](#17-resolver-problemas-comuns)
18. [Comandos, arquitetura e documentação](#18-comandos-arquitetura-e-documentação)

## 1. Perfis e visões de usuário

O sistema tem **dois perfis de autenticação e uma visão funcional de gestão**, destinada ao administrador de RH.

| Perfil | Credenciais da demonstração local | Comportamento atual |
| --- | --- | --- |
| Administrador de RH (`admin_rh`) | `rh@example.com` / `DemoRH!2026` | Acessa os 11 módulos, consulta informações e realiza as operações disponíveis em cada tela. |
| Consulta (`consulta`) | `consulta@example.com` / `Consulta!2026` | Faz login, mas recebe a tela **Acesso restrito**. As rotas de negócio retornam HTTP 403. |

**O perfil Consulta ainda não possui uma visão de somente leitura.** Ele permite demonstrar o controle de permissões. Não há portal individual do colaborador, visão específica de gestor, cadastro público de usuários ou recuperação de senha pela interface.

As contas acima são criadas pelo carregamento inicial de demonstração, chamado de **seed**. Em produção, o seed cria apenas o administrador configurado, sem a conta Consulta nem os registros fictícios.

## 2. Instalar e executar localmente

### Passo 1 — Conferir os requisitos

Tenha Git, **Node.js 22.19 ou superior** e npm disponíveis. Confira no terminal:

```bash
git --version
node --version
npm --version
```

O modo local usa **PGlite**, um PostgreSQL embarcado. Não é necessário instalar PostgreSQL ou Docker para seguir este roteiro. Execute os comandos seguintes na pasta do projeto.

### Passo 2 — Obter o código

Se ainda não tiver o repositório:

```bash
git clone https://github.com/saulollacerda/trabalho-aluyzio.git
cd trabalho-aluyzio
```

Se já estiver em uma cópia do projeto, use essa pasta. O código dessa cópia precisa incluir `src/public/` e `src/http/frontend.js` para servir o Elo. Uma versão anterior, somente com backend, abre o Swagger na raiz.

### Passo 3 — Instalar as dependências

```bash
npm ci
```

Não há instalação separada para o frontend nem comando de build: a própria aplicação serve HTML, CSS e JavaScript.

### Passo 4 — Criar a configuração local

Se ainda não existir um `.env`, copie o arquivo de exemplo:

```bash
cp .env.example .env
```

No PowerShell, o comando equivalente é `Copy-Item .env.example .env`. Se já houver um `.env`, revise o arquivo existente para preservar sua configuração.

Para a demonstração local, confira estes valores:

```dotenv
DATABASE_URL=
PGLITE_DIR=.data/postgres
PORT=3000
HOST=127.0.0.1
NODE_ENV=development
SEED_ADMIN_EMAIL=rh@example.com
SEED_ADMIN_PASSWORD=DemoRH!2026
```

| Variável | Função |
| --- | --- |
| `DATABASE_URL` | Vazia usa PGlite; preenchida conecta a um PostgreSQL externo. |
| `PGLITE_DIR` | Pasta dos dados locais, usada quando não há `DATABASE_URL`. |
| `PORT` | Porta HTTP do servidor. |
| `HOST` | Endereço em que o servidor escuta; `127.0.0.1` restringe ao computador local. |
| `NODE_ENV` | `development` para esta demonstração; `production` exige PostgreSQL externo. |
| `SEED_ADMIN_EMAIL` e `SEED_ADMIN_PASSWORD` | Credenciais usadas ao criar o primeiro administrador. Não alteram um usuário que já existe. |

### Passo 5 — Preparar o banco e os dados fictícios

Com o servidor parado, execute:

```bash
npm run setup
```

O comando aplica a migração e carrega a demonstração de **outubro de 2026**. São criados o administrador, a conta Consulta, um departamento, um cargo, quatro colaboradores, parâmetros, bases e lançamentos de exemplo.

Se aparecer **“Seed ignorado: banco já possui usuário”**, a base já foi inicializada. O seed não apaga, restaura ou substitui os registros existentes.

### Passo 6 — Iniciar a aplicação

```bash
npm start
```

Mantenha esse terminal aberto e acesse:

| Endereço | Uso |
| --- | --- |
| [http://localhost:3000/](http://localhost:3000/) | Frontend Elo. |
| [http://localhost:3000/docs/](http://localhost:3000/docs/) | Swagger para experimentar a API. |
| [http://localhost:3000/health](http://localhost:3000/health) | Disponibilidade do servidor e conexão ao banco. |
| [http://localhost:3000/openapi.json](http://localhost:3000/openapi.json) | Contrato da API. |

No modo local, `/health` deve responder com `{"status":"ok","banco":"pglite"}`. Use **Ctrl+C** no terminal para parar. Nas próximas execuções, basta iniciar com `npm start`; não é necessário recriar a base.

## 3. Fazer login e conhecer a navegação

1. Abra o frontend em `http://localhost:3000/`.
2. Informe `rh@example.com` no campo **E-mail**.
3. Informe `DemoRH!2026` em **Senha**.
4. Clique em **Entrar no espaço**.
5. Use o menu lateral para acessar os módulos. No celular, toque em **Abrir menu**.

| Módulo | Finalidade |
| --- | --- |
| Visão geral | Cartões, gráfico mensal, custos e resumo da equipe. |
| Colaboradores | Cadastro, edição, situação e histórico de cargo, salário e jornada. |
| Cargos e salários | Funções, departamentos, três faixas salariais e média. |
| Departamentos | Cadastro e consulta da estrutura organizacional. |
| Horas extras | Saldos diários e valores calculados. |
| Movimentações | Entradas e desligamentos. |
| Custos de turnover | Custos associados às saídas e evolução mensal. |
| Absenteísmo | Registros de faltas e atrasos. |
| Indicadores | Turnover, absenteísmo, memória de cálculo e histórico. |
| Parâmetros | Regras de horas extras, custos, dias úteis e efetivo inicial. |
| Auditoria | Autor, momento, entidade e campos das alterações. |

Nas tabelas, o **olho** abre os detalhes e o **lápis**, quando disponível, abre a edição. Os formulários indicam os campos obrigatórios com `*`. No celular, deslize as tabelas horizontalmente para alcançar as demais colunas e ações.

Para sair, clique em **Sair da conta**, junto ao usuário no rodapé do menu. A sessão dura oito horas e o logout a revoga. O frontend recupera uma sessão válida ao recarregar a página.

Para demonstrar a restrição de acesso, saia e entre com `consulta@example.com` / `Consulta!2026`: a tela esperada é **Acesso restrito**. Saia novamente para retornar ao perfil administrador.

## 4. Conferir a demonstração pronta

Faça esta conferência **antes de cadastrar ou alterar registros**, pois as operações mudam os resultados.

1. Entre como administrador.
2. Abra **Visão geral**.
3. Selecione **outubro de 2026** no mês inicial e no mês final.
4. Mantenha **Todos os departamentos**.
5. Clique em **Aplicar filtros**.
6. Confira os cartões e, depois, abra **Horas extras** e **Indicadores** para os detalhes.

| Informação na base original | Resultado esperado |
| --- | --- |
| Colaboradores ativos | 3; há 4 pessoas cadastradas e 1 desligada. |
| Turnover de outubro | 66,67%. |
| Absenteísmo P5 de outubro | 4,65%. |
| Absenteísmo ponderado, em Indicadores | 3,49%. |
| Custo de turnover | R$ 8.228,50. |
| Horas extras positivas | 3,50 h, no valor de R$ 42,61. |
| Saldo líquido de horas | 2,50 h, no valor de R$ 32,38. |
| Total acompanhado em Custos em perspectiva | R$ 8.271,11: turnover mais horas extras positivas. |

O dashboard abre inicialmente nos **seis últimos meses completos**, conforme a data do computador. Selecione outubro/2026 explicitamente para reproduzir esses valores. Os índices elevados decorrem da pequena massa fictícia e não representam diagnóstico de uma empresa real.

## 5. Configurar a estrutura e os parâmetros

A demonstração já traz essa configuração. Para trabalhar com novos departamentos ou períodos, siga a ordem abaixo antes de registrar eventos e consultar indicadores.

### Passo 1 — Cadastrar o departamento

1. Abra **Departamentos** e clique em **Novo registro**.
2. Preencha **Nome**, por exemplo `Operações`.
3. Clique em **Salvar registro** e confira a nova linha.

A tela atual oferece criação e consulta de departamentos; não oferece edição ou exclusão.

### Passo 2 — Cadastrar o cargo

1. Abra **Cargos e salários** e clique em **Novo registro**.
2. Preencha um **Código** único, por exemplo `OPS-JR`, e o **Nome**, como `Assistente de Operações`.
3. Selecione o departamento criado.
4. Preencha **Faixa I**, **Faixa II** e **Faixa III**, por exemplo `1500.00`, `2200.00` e `3000.00`, sem símbolo de moeda ou separador de milhares.
5. Informe nível e descrição, se necessário, e mantenha o cadastro ativo.
6. Salve e confira a **Média salarial**, calculada pelo sistema.

As faixas devem respeitar a ordem I ≤ II ≤ III. Use o lápis para editar ou definir **Cadastro ativo = Não**. Um cargo com histórico de colaboradores não pode mudar de departamento; nesse caso, crie outro cargo. A interface não oferece exclusão de cargos.

### Passo 3 — Conferir as regras de horas extras

1. Abra **Parâmetros → Horas extras**.
2. Consulte a versão existente pelo olho.
3. Para outra regra, clique em **Novo registro**.
4. Preencha uma **Versão** única, **Início da vigência**, **Divisor de jornada**, **Adicional em dias úteis** e **Adicional de domingo**.
5. Salve a nova versão.

O divisor deve ser positivo; os adicionais mínimos são 50% e 100%, respectivamente. A vigência deve cobrir a data do lançamento. As versões são imutáveis: alterações exigem uma nova versão. Na demonstração, a versão inicial usa divisor 220, adicional de 50% em dias úteis e 100% aos domingos.

### Passo 4 — Conferir as regras de custos

1. Abra **Parâmetros → Custos**.
2. Consulte os detalhes da versão existente.
3. Para criar outra versão, clique em **Novo registro**.
4. Preencha versão, vigência, fatores de produtividade, dias de vaga aberta e adaptação, dados de recrutamento e seleção, despesas anuais e saídas previstas.
5. Revise os exemplos preenchidos no formulário e salve os valores adequados à operação.

Todos os campos dessa regra são obrigatórios. O número de saídas previstas no ano deve ser maior que zero. O custo usa a versão vigente na data do desligamento, e seus dados de entrada ficam registrados.

### Passo 5 — Definir os dias úteis

1. Abra **Parâmetros → Dias úteis** e clique em **Definir referência**.
2. Selecione a **Competência**, por exemplo outubro/2026.
3. Informe **Dias úteis**, por exemplo `22` na demonstração.
4. Salve. Use o lápis para corrigir uma referência existente.
5. Repita para os meses que deseja analisar.

A quantidade deve estar entre zero e o número de dias do mês. Essa base participa do cálculo de absenteísmo.

### Passo 6 — Definir o efetivo de abertura

1. Abra **Parâmetros → Efetivo inicial** e clique em **Definir referência**.
2. Informe o **Ano**.
3. Selecione **Base global (todos)** e informe o **Efetivo inicial** anterior às movimentações de janeiro.
4. Salve.
5. Repita para cada departamento que será usado nos filtros, selecionando o departamento correspondente.

O efetivo inicial é uma base operacional; ele não é o percentual de turnover nem necessariamente o número atual de colaboradores. Sem a base correspondente, o indicador pode ficar indisponível. Na demonstração, a base global de 2026 e a do departamento Tecnologia são `3`.

## 6. Cadastrar e gerenciar colaboradores

### Cadastrar uma pessoa

1. Abra **Colaboradores → Novo registro** ou use **Novo colaborador** na Visão geral.
2. Preencha nome, cargo ativo, salário atual, faixa salarial, jornada diária, jornada semanal e data de admissão.
3. Exemplo: `Pessoa de Exemplo`, cargo `Assistente de Operações`, salário `1500.00`, **Faixa I**, jornada diária `7.00`, semanal `35.00` e admissão `01/10/2026`.
4. Mantenha **Cadastro ativo = Sim** e salve.
5. Confira a linha e os detalhes pelo olho.
6. Registre a entrada em **Movimentações**, conforme a próxima seção.

**Cadastrar o colaborador não registra a entrada automaticamente.** O cadastro também não cria uma conta de login para a pessoa. A admissão não pode ser futura. Se o salário diferir da faixa selecionada, o sistema pode salvar com um aviso.

### Buscar e consultar histórico

1. Digite parte do nome em **Buscar por nome** e pressione **Enter**.
2. Use o filtro de situação para selecionar ativos ou desligados.
3. Se desejar, selecione um departamento e clique em **Aplicar filtros**.
4. Clique no olho para consultar os dados e o histórico de cargo, salário e jornada.

### Editar salário, cargo ou jornada

1. Clique no lápis da pessoa.
2. Altere o campo desejado.
3. Ao mudar cargo, salário ou jornada diária, informe **Início da nova vigência**.
4. Use uma data posterior à última vigência, dentro do vínculo e sem ultrapassar a data atual.
5. Salve e consulte novamente o histórico.

Os eventos anteriores mantêm os valores registrados. Novos lançamentos usam o histórico correspondente à data do evento. Uma edição sem nenhum campo alterado é rejeitada.

### Inativar um cadastro

No lápis, defina **Cadastro ativo = Não** e salve. Isso bloqueia novos lançamentos para a pessoa, mas **não registra um desligamento**. Para encerrar o vínculo e compor o turnover, use uma movimentação de saída. Calcule os custos de uma saída antes de inativar administrativamente o cadastro.

## 7. Registrar entradas e desligamentos

### Registrar uma entrada

1. Abra **Movimentações → Novo registro**.
2. Selecione o colaborador já cadastrado.
3. Em **Tipo**, escolha **Entrada**.
4. Informe a mesma data da admissão do cadastro.
5. Indique se é um **Contrato de experiência** e preencha o motivo, se necessário.
6. Salve e confira o registro no período correspondente.

### Registrar um desligamento

1. Abra **Movimentações → Novo registro**.
2. Selecione um colaborador ainda não desligado.
3. Escolha **Desligamento** em **Tipo**.
4. Informe a data e classifique a saída como **Voluntário** ou **Involuntário**.
5. Preencha o motivo, se necessário, e salve.
6. Confira a situação **Desligado** em Colaboradores.
7. Calcule o custo associado, conforme a seção 10.

A data deve estar dentro do vínculo e não pode ser futura. A saída é recusada se houver horas extras, ausências ou vigência de histórico posteriores à data informada. Entradas não recebem classificação de saída. A interface atual não oferece edição ou exclusão de movimentações já registradas.

## 8. Registrar horas extras

1. Abra **Horas extras → Novo registro**.
2. Selecione o colaborador e a data do lançamento.
3. Preencha **Saldo de horas** em horas decimais: `1.50` equivale a 1h30; `-1.00` representa saldo negativo de uma hora; `0` representa saldo zero.
4. Deixe **Tipo**, **Adicional** e **Parâmetro** sem seleção para usar a classificação pela data e a regra vigente, ou informe valores compatíveis com a regra.
5. Clique em **Salvar registro**.
6. Ajuste os meses do filtro para incluir a data lançada e clique em **Aplicar filtros**.
7. Confira o **Valor calculado** e os totalizadores acima da tabela.

O navegador pode aceitar vírgula como separador decimal conforme sua configuração regional. Na API, envie strings com ponto, como `"1.50"`.

Só é permitido um lançamento por colaborador/dia. Se o tipo for informado, deve coincidir com o calendário; um domingo exige **Domingo**. O cálculo usa o salário histórico, o divisor e o adicional aplicáveis à data.

Exemplo na base original: Ana, em `09/10/2026`, com `1.50` hora e sem regra manual, gera **R$ 15,34**, desde que o salário e os parâmetros originais estejam preservados. Esse lançamento altera os totais da demonstração.

## 9. Registrar faltas e atrasos

1. Abra **Absenteísmo → Novo registro**.
2. Selecione colaborador e data.
3. Escolha **Falta** ou **Atraso**.
4. Para atraso, preencha **Minutos de atraso**, por exemplo `20`. Para falta, esse campo não é usado.
5. Salve.
6. Aplique um período que inclua o evento e confira as **Horas ausentes**.
7. Abra **Indicadores** para consultar o resultado agregado do mês.

A falta utiliza a jornada diária vigente. O atraso é convertido de minutos para horas. A soma de ausências do dia não pode ultrapassar a jornada. Datas futuras ou fora do vínculo não são aceitas.

## 10. Consultar e calcular custos de turnover

1. Abra **Custos de turnover** e aplique os filtros de período e departamento.
2. Confira o total, a evolução mensal e a lista de desligamentos.
3. Clique no olho da linha para abrir o custo do desligamento.
4. Se ainda não houver custo, clique em **Calcular e registrar custo** na janela apresentada.
5. Consulte salário de referência, dados de entrada e componentes de vaga aberta, baixa produtividade, adaptação e recrutamento.

Também é possível usar o ícone de carteira na linha de uma saída em **Movimentações**. O sistema aceita um custo por desligamento e exige parâmetros vigentes na data. Registrar a saída não calcula esse custo automaticamente.

O total considera apenas os custos efetivamente associados às saídas. O CSV deste módulo contém os custos registrados e seus componentes; uma saída sem custo pode aparecer na tela, mas não terá uma linha de custo no arquivo.

## 11. Consultar dashboard e indicadores

### Visão geral

1. Selecione mês inicial e final, em um intervalo de até **12 meses completos**.
2. Selecione o departamento ou **Todos os departamentos**.
3. Clique em **Aplicar filtros**.
4. Consulte cartões, gráfico mensal e custos.
5. Use **Atualizar** para buscar novamente os dados.

Leia cada medida conforme sua referência:

| Elemento | Referência usada |
| --- | --- |
| Colaboradores ativos | Situação atual dos cadastros, respeitando o departamento; não é uma fotografia histórica do mês. |
| Cartões de turnover e absenteísmo | Último mês do intervalo selecionado. |
| Gráfico | Valores de cada mês do intervalo. |
| Custo de turnover | Soma dos custos registrados no período. |
| Custos em perspectiva | Soma dos custos de turnover e do valor das horas extras positivas. |

Os filtros de meses e departamento são compartilhados durante a navegação e voltam aos padrões ao recarregar a página. Meses sem base de cálculo não devem ser interpretados como zero; um denominador zero pode aparecer como **Sem base**.

### Indicadores e histórico

1. Abra **Indicadores** e aplique os filtros.
2. Confira turnover e absenteísmo do **mês final** selecionado.
3. Clique em **Memória de cálculo** para consultar regra, valores de entrada e detalhes.
4. No absenteísmo, compare o P5 com o índice ponderado; são cálculos diferentes.
5. Clique em **Recalcular** quando desejar registrar uma nova versão do cálculo.
6. Confira o novo registro no histórico e use as setas para navegar pelas páginas.

O recálculo cria um **snapshot**, isto é, uma versão armazenada do resultado, e preserva as anteriores. O histórico usa o intervalo completo dos filtros. Os indicadores são calculados a partir dos registros e não são digitados manualmente.

A API também oferece indicadores anuais com `periodo=2026`. Os cartões da interface atual trabalham com o mês final; para consultar o anual, use o Swagger. As convenções das fórmulas estão em [docs/DECISOES.md](docs/DECISOES.md).

## 12. Consultar auditoria e exportar dados

### Auditoria

1. Abra **Auditoria**.
2. Selecione os meses em que as alterações foram realizadas e aplique o filtro.
3. Consulte data e hora, entidade, ação e campos alterados.
4. Clique no olho para ver também o identificador do autor e do registro.

A auditoria filtra pela **data da alteração**, não pela competência do lançamento. Se você editar hoje um evento de outubro/2026, procure a auditoria no mês atual. O histórico não expõe senhas, tokens ou o texto do motivo.

### Exportação CSV

1. Abra a listagem desejada.
2. Aplique os filtros; em Cargos ou Colaboradores, confirme a busca por nome com **Enter**.
3. Clique em **Exportar CSV**.
4. Abra o arquivo baixado em um aplicativo de planilhas. Se precisar escolher o formato de importação, use **UTF-8** e separador **ponto e vírgula**.

A exportação inclui todas as páginas do filtro aplicado. Na Visão geral, abra o módulo correspondente para exportar sua listagem.

## 13. Usar a API pelo Swagger

1. Abra `http://localhost:3000/docs/`.
2. Expanda **01 • Acesso → POST /api/v1/auth/login**.
3. Clique em **Try it out** e use o corpo abaixo.
4. Clique em **Execute** e confira a resposta HTTP 200.

```json
{
  "email": "rh@example.com",
  "senha": "DemoRH!2026"
}
```

5. Abra a operação desejada, clique em **Try it out**, preencha os parâmetros e execute.
6. Para testar o dashboard, informe `data_inicio=2026-10-01` e `data_fim=2026-10-31`.
7. Para criar registros, use os IDs retornados nas listagens de departamentos, cargos e colaboradores.
8. Ao terminar, execute **POST /api/v1/auth/logout**.

O navegador mantém o cookie HttpOnly. O Swagger busca e envia o token CSRF nas escritas; não é necessário preencher **Authorize**. Use sempre o mesmo host: `localhost` e `127.0.0.1` possuem cookies separados. Frontend e Swagger no mesmo host compartilham a sessão; sair em um encerra também o acesso do outro.

Convenções da API:

- Prefixo de negócio: `/api/v1`.
- Datas: `YYYY-MM-DD`, com limites inclusivos.
- Dinheiro: string decimal com ponto, como `"1500.00"`.
- Listagens: `page` e `page_size`, com máximo de 100 itens por página.
- Escritas autenticadas: cookie de sessão e cabeçalho `X-CSRF-Token`.
- Erros: objeto `erro`, com `codigo`, `mensagem` e `campos`.

Os exemplos técnicos de horas extras, histórico salarial e validações estão em [docs/DEMONSTRACAO.md](docs/DEMONSTRACAO.md).

## 14. Executar testes e demonstração automática

Para executar os testes e validar o contrato:

```bash
npm run check
```

A suíte local usa PGlite em memória e uma pasta temporária para verificar persistência. Ela não usa `.data/postgres`. O comando também exporta o contrato para `docs/openapi.json`.

A revisão registrada em **17/11/2026** aprovou 30 testes, além de verificações manuais do frontend em desktop e viewport móvel de 390 × 844. Consulte [docs/VALIDACAO.md](docs/VALIDACAO.md) para distinguir verificações executadas de fluxos ainda sem cobertura E2E automatizada.

Para executar a demonstração por HTTP, deixe o servidor aberto e, em outro terminal na pasta do projeto, rode:

```bash
npm run demo
```

O roteiro faz login, consulta horas, turnover, absenteísmo e dashboard, cria um snapshot, consulta o histórico e faz logout. Ele não duplica lançamentos operacionais, mas acrescenta uma nova versão do indicador. Se usar outra porta, defina `API_URL`, por exemplo `API_URL=http://127.0.0.1:3001`, no `.env` antes de executar o roteiro.

## 15. Preservar dados e repetir a apresentação

Os dados locais ficam na pasta definida por `PGLITE_DIR`, normalmente `.data/postgres`. Fechar o navegador ou reiniciar o servidor não limpa a base.

Apenas um processo deve abrir a mesma pasta PGlite. Pare o servidor antes de executar `setup`, migração ou seed sobre essa base. O comando `npm run demo` usa HTTP e pode rodar com o servidor aberto.

Para começar outra demonstração preservando a anterior:

1. Pare o servidor com **Ctrl+C**.
2. No `.env`, mantenha `DATABASE_URL` vazia e altere `PGLITE_DIR` para uma pasta nova, por exemplo `.data/apresentacao-02`.
3. Execute `npm run setup`.
4. Inicie com `npm start`.
5. Entre novamente e aplique outubro/2026 nos filtros.

Para voltar à base anterior, pare o servidor, restaure o caminho anterior de `PGLITE_DIR` e reinicie. Executar o seed novamente em uma base que já possui usuário **não** restaura os valores nem redefine senhas.

## 16. Usar PostgreSQL, Docker ou Vercel

### PostgreSQL externo

1. Prepare um banco dedicado ao projeto.
2. Preencha `DATABASE_URL` no `.env` com a conexão desse banco e o SSL exigido pelo provedor.
3. Para manter a massa fictícia local, use `NODE_ENV=development`.
4. Com o servidor parado, execute:

```bash
npm run setup
npm start
```

Quando `DATABASE_URL` está preenchida, `PGLITE_DIR` não é usado. O mesmo SQL e as mesmas regras de negócio são empregados nos dois modos.

### Docker Compose para demonstração

Com Docker e o serviço Docker em execução:

```bash
docker compose up --build
```

O `compose.yaml` inicia PostgreSQL, aguarda a saúde do banco, executa `setup` e inicia a aplicação na porta 3000. Use os acessos fictícios da seção 1. Para parar os serviços preservando o volume:

```bash
docker compose down
```

O Compose usa credenciais de demonstração. Sua execução não foi validada nesta revisão; consulte os limites de evidência em [docs/VALIDACAO.md](docs/VALIDACAO.md).

### Preparar a publicação na Vercel

O projeto inclui `api/index.js` e `vercel.json`. A função inclui os arquivos do frontend e do Swagger. **Produção exige PostgreSQL externo**; PGlite não é aceito nesse ambiente.

1. Garanta que a branch usada pela implantação contenha o frontend e a configuração atual.
2. Prepare um PostgreSQL externo dedicado e obtenha a URL de conexão do pooler com o SSL exigido pelo provedor.
3. Em um ambiente administrativo, configure `DATABASE_URL`, `NODE_ENV=production`, `SEED_ADMIN_EMAIL` e uma `SEED_ADMIN_PASSWORD` própria.
4. Execute `npm run db:migrate` e `npm run db:seed` nesse ambiente para inicializar o banco. A função da Vercel não executa essas etapas automaticamente.
5. Importe o repositório na Vercel e configure `DATABASE_URL` e `NODE_ENV=production` para o ambiente que será publicado.
6. Publique e abra a URL HTTPS fornecida pela implantação.
7. Confira `/health`, `/`, `/docs/`, login, cadastro, consulta, logout e persistência entre requisições.
8. No primeiro acesso a uma base nova de produção, configure departamentos, cargos, parâmetros, calendário e efetivo antes de usar os indicadores. O seed de produção cria apenas o administrador.

Em produção os cookies usam `Secure`; acesse por HTTPS. Senhas usam Argon2id, e as sessões armazenam o hash do token. O `.env` é ignorado pelo Git e deve permanecer fora do repositório.

Criar ou alterar o código localmente não o publica. Um repositório no GitHub também não confirma uma implantação funcional. O procedimento e os pontos de validação estão em [docs/IMPLANTACAO.md](docs/IMPLANTACAO.md).

## 17. Resolver problemas comuns

| Situação | Como resolver |
| --- | --- |
| `node` ou `npm` não encontrado, ou opção `--env-file-if-exists` desconhecida | Confira a instalação e a versão do Node; o mínimo declarado é 22.19. |
| A página não abre | Confira se `npm start` continua em execução, revise o erro do terminal e use a porta definida no `.env`. |
| `EADDRINUSE` / porta ocupada | Pare a outra instância ou altere `PORT`, por exemplo para `3001`, e abra `http://localhost:3001/`. |
| A raiz abre o Swagger | Confira se está executando a cópia e a branch com `src/public/` e reinicie o servidor após a atualização. |
| E-mail ou senha inválidos | Use a conta criada nessa base. Alterar `SEED_ADMIN_PASSWORD` no `.env` não muda a senha de um usuário existente. |
| Login indisponível após várias tentativas | A rota limita a 10 tentativas em 15 minutos. Aguarde a janela indicada antes de tentar novamente. |
| Tela Acesso restrito / HTTP 403 | A conta Consulta não tem acesso aos dados de RH. Entre com o administrador. |
| Sessão expirada / HTTP 401 | Faça login novamente. Confira se está usando o mesmo host e, em produção, HTTPS. |
| Lista vazia ou dados recém-criados não aparecem | Ajuste meses, departamento, busca e situação. O período inicial termina no mês anterior; um lançamento de hoje pode estar fora dele. |
| Auditoria vazia | Inclua o mês em que a alteração foi realizada; a data do evento de negócio não define a data da auditoria. |
| Dashboard falha após trocar de ano ou departamento | Confira as bases de efetivo e os dias úteis do período, além da mensagem exibida. Limite o intervalo a 12 meses. |
| Parâmetro ausente ou sem vigência | Cadastre uma versão com início de vigência anterior ou igual à data do evento. |
| Erro de validação / HTTP 422 | Revise os campos indicados: datas, ordem das faixas, classificação de saída, minutos de atraso e demais regras do formulário. |
| Conflito / HTTP 409 | Confira se já existe lançamento para o colaborador/dia, custo para a saída, código de cargo ou outro vínculo conflitante. |
| Edição salarial pede vigência | Preencha Início da nova vigência com uma data posterior à última alteração, dentro do vínculo e até hoje. |
| Saída recusada por eventos posteriores | Revise os lançamentos e o histórico antes de escolher uma data de desligamento anterior a eles. |
| Problemas ao abrir a pasta PGlite | Encerre outras instâncias e scripts que usam o mesmo diretório; execute servidor e preparação da base em momentos separados. |
| Vercel responde `INDISPONIVEL` / HTTP 503 | Confira `DATABASE_URL` no ambiente publicado, conectividade e migrações do banco externo. Consulte os logs da função. |

Para repetir a apresentação sem perder dados existentes, siga a seção 15. Não use o seed como ferramenta de recuperação de senha ou de restauração de registros.

## 18. Comandos, arquitetura e documentação

### Comandos disponíveis

| Comando | Finalidade |
| --- | --- |
| `npm ci` | Instalar as dependências conforme o lockfile. |
| `npm run setup` | Aplicar a migração e executar o seed. |
| `npm run db:migrate` | Aplicar a migração do banco. |
| `npm run db:seed` | Criar os dados iniciais quando ainda não há usuário. |
| `npm start` | Servir frontend, API e Swagger. |
| `npm run dev` | Iniciar com reinício automático do processo Node ao alterar seus arquivos observados. |
| `npm test` | Executar testes de domínio, API, segurança, transações e persistência. |
| `npm run openapi` | Validar e exportar `docs/openapi.json`. |
| `npm run check` | Executar os testes e a validação OpenAPI. |
| `npm run demo` | Executar o roteiro por HTTP contra o servidor aberto. |

Ao alterar HTML, CSS ou JavaScript do frontend, recarregue a página no navegador; não há etapa de compilação nem hot reload do frontend.

### Organização do projeto

```text
src/public/       frontend Elo: HTML, CSS, JavaScript e favicon
        ↓
src/http/         rotas, autenticação, esquemas da API e arquivos públicos
        ↓
src/services/     regras de aplicação, histórico, indicadores e auditoria
        ↓                  ↓
src/domain/       cálculos puros, sem HTTP ou banco
src/db/           repositório SQL, transações e migração versionada
        ↓
PostgreSQL externo ou PGlite local

scripts/          migração, seed, demonstração e exportação OpenAPI
test/             testes automatizados
api/index.js      entrada da função Vercel
```

O frontend usa cookie HttpOnly e mantém o token CSRF em memória; os formulários são montados a partir de `/openapi.json`. Os cálculos monetários usam `decimal.js`, com arredondamento HALF_UP em centavos. A interface oferece inativação de cargos e colaboradores; as exclusões e permissões disponíveis devem ser verificadas no contrato, sem presumir ações adicionais na tela.

### Documentos complementares

| Documento | Conteúdo |
| --- | --- |
| [DEMONSTRACAO.md](docs/DEMONSTRACAO.md) | Roteiro de apresentação e exemplos técnicos com resultados esperados. |
| [IMPLANTACAO.md](docs/IMPLANTACAO.md) | Banco externo, Vercel e teste isolado em PostgreSQL. |
| [DECISOES.md](docs/DECISOES.md) | Fórmulas, conflitos, hipóteses e limites adotados. |
| [RASTREABILIDADE.md](docs/RASTREABILIDADE.md) | Relação entre requisitos, implementação e verificações. |
| [VALIDACAO.md](docs/VALIDACAO.md) | Evidências das verificações executadas e suas limitações. |
| [openapi.json](docs/openapi.json) | Contrato versionado da API. |

Os PDFs fornecidos têm “v1.1” no nome, mas incorporam DRS v1.2 e arquitetura v1.3. A implementação acompanha essas revisões internas, com adaptações para Node.js registradas nas decisões. As planilhas originais não foram fornecidas; não se afirma reprodução integral das cinco planilhas nem aprovação das decisões pendentes no DRS.
