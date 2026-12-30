# Backup e restauração

Perder o banco deste sistema significa perder o controle de prazos do
escritório. Backup que nunca foi restaurado não é backup: é uma esperança.
Este documento descreve o procedimento e **exige o teste de restauração
documentado** — sem ele, a rotina não está concluída.

## O que o provedor já faz

O Neon mantém *point-in-time recovery* (PITR) na região `sa-east-1`. A janela
depende do plano contratado:

| Plano Neon | Janela de recuperação |
|---|---|
| Free | 24 horas |
| Launch | 7 dias |
| Scale | 30 dias |

O PITR do provedor cobre falha de infraestrutura e erro humano recente
(`DELETE` sem `WHERE`, migration equivocada). **Não cobre** encerramento da
conta, disputa comercial com o provedor nem exclusão da organização. Por isso
existe a cópia própria abaixo.

## Cópia própria pelo sistema (o caminho normal)

Tela **Cópia de segurança** (só sócio), no menu do sistema:

1. **Gerar e baixar a cópia.** O sócio digita uma frase (12 caracteres ou
   mais) e o arquivo `hrs-interno-copia-AAAA-MM-DD.hrsbkp` baixa no
   computador dele. O arquivo sai cifrado (AES-256-GCM, chave derivada da
   frase por scrypt). A frase não é gravada em lugar nenhum: fica no
   gerenciador de senhas do sócio. Guardar o arquivo em dois lugares.
2. **Testar a cópia.** Na mesma tela, enviar o arquivo e a frase. O sistema
   restaura tudo num esquema à parte, dentro de uma transação, confere e
   desfaz no fim. Ele prova que: a frase abre o arquivo; a cópia é desta
   versão do sistema; todo registro volta para a sua tabela com os tipos,
   restrições e índices únicos de produção; as chaves estrangeiras fecham; e a
   chave de criptografia atual abre o 2FA das contas da cópia. O resultado
   fica no histórico da tela e na auditoria.

Rotina sugerida: uma cópia por semana, um teste por mês. A importação de
clientes por planilha exige cópia gerada nas últimas 24 horas.

Limite: o teste pelo navegador aceita arquivo de até 4 MB (limite da Vercel).
Acima disso, teste com o script abaixo num banco à parte.

> A chave de criptografia da aplicação (`CHAVE_CRIPTOGRAFIA_V*`) e o
> `AUTH_SECRET` **não** vão na cópia. Guarde-os no gerenciador de senhas, à
> parte da frase. Cópia sem a chave não recupera segredo TOTP nem dado de
> saúde.

## Restauração de verdade (desastre)

Num banco **novo e vazio** (no Neon: criar um branch novo):

```bash
# no computador, com o código do sistema da data da cópia
DATABASE_URL="postgresql://...banco-novo..." npx prisma migrate deploy
DATABASE_URL="postgresql://...banco-novo..." npx tsx prisma/restaurar-copia.ts hrs-interno-copia-AAAA-MM-DD.hrsbkp
# a frase é pedida no terminal e não aparece na tela
```

O script recusa banco que já tenha contas, restaura numa transação, confere a
contagem de cada tabela e acerta a numeração automática da auditoria. Depois,
apontar a `DATABASE_URL` da Vercel para o banco novo, com as mesmas chaves.

Ensaio feito em 30/12/2026 num banco local: cópia gerada pela tela, teste pela
tela, restauração pelo script num banco novo e entrada com senha e 2FA no banco
restaurado. Tudo passou.

## Alternativa: pg_dump (se o sistema estiver fora do ar)

```bash
# 1. Dump lógico completo, com dados
pg_dump "$DATABASE_URL" \
  --format=custom \
  --no-owner --no-privileges \
  --file="hrs_interno_$(date +%Y-%m-%d).dump"

# 2. Cifrar antes de guardar. O dump contém dado sob sigilo profissional
#    e dado sensível de saúde — ainda que as colunas sensíveis já estejam
#    cifradas na aplicação, o restante (nome, CPF, teor de publicação) não está.
age -p -o "hrs_interno_$(date +%Y-%m-%d).dump.age" "hrs_interno_$(date +%Y-%m-%d).dump"
#    (ou: gpg --symmetric --cipher-algo AES256 <arquivo>)

# 3. Apagar o dump em claro
shred -u "hrs_interno_$(date +%Y-%m-%d).dump"
```

> A chave de criptografia da aplicação (`CHAVE_CRIPTOGRAFIA_V*`) **não** está no
> dump. Guarde-a separadamente, no mesmo cofre onde ficam as credenciais da
> Vercel. Dump sem a chave não recupera segredo TOTP nem dado de saúde; chave
> sem dump não recupera nada. Perder as duas coisas juntas é perder tudo — e
> guardá-las juntas anula a criptografia.

## Restauração

```bash
# Banco vazio de destino (Neon: criar um branch novo, ou base local)
createdb hrs_restauracao

# Restaurar
pg_restore --dbname="postgresql://.../hrs_restauracao" \
  --no-owner --no-privileges \
  hrs_interno_2026-09-12.dump

```

> `interno/prisma/testes/invariantes.sql` INSERE linhas de teste e usa códigos
> fixos (como TRT18) que já existem num banco com dados. Ele serve para conferir
> um banco recém-migrado e vazio, não uma cópia restaurada.

## Teste de restauração — registrado

O teste mensal é o da tela **Cópia de segurança** (seção acima): o histórico
dela é o registro. Quem restaurar pelo pg_dump anota aqui:

| Data do teste | Cópia testada | Quem fez | Resultado | Observação |
|---|---|---|---|---|
| 30/12/2026 | ensaio local, banco de teste | Claude | passou | tela, script e entrada com 2FA no banco restaurado |

## O que restaurar NÃO recupera

- Variáveis de ambiente da Vercel (guardadas no cofre do escritório);
- a chave `CHAVE_CRIPTOGRAFIA_V*`, se perdida — sem ela, segredo TOTP e dado de
  saúde ficam ilegíveis para sempre, e as contas precisam de novo cadastro de
  2FA;
- arquivos que estivessem em bucket externo (hoje não há: documento é cifrado
  dentro do próprio Postgres, D-3.6 — logo, entra no dump).
