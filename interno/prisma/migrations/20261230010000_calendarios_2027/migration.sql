-- Calendarios de 2027 em RASCUNHO, para o socio conferir e aprovar.
-- Nada aqui vira VIGENTE: a aprovacao e ato de socio na tela /calendarios.
-- Em banco novo (sem carga), os INSERT ... SELECT nao encontram calendario e nao fazem nada.

INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-10-28', 'Dia do Servidor Público', 'ESTADUAL', 'GO', NULL, true, 'Lei estadual 20.756/2020 (lista de feriados de 2026 do TJGO)'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-10-28' AND abrangencia = 'ESTADUAL' AND uf = 'GO');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-10-19', 'Dia do Piauí', 'ESTADUAL', 'PI', NULL, true, 'Lei estadual 176/1937; Decreto estadual 24.884/2026'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-10-19' AND abrangencia = 'ESTADUAL' AND uf = 'PI');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-07-28', 'Adesão do Maranhão à Independência', 'ESTADUAL', 'MA', NULL, true, 'Resolução-GP 113/2026 do TJMA'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-07-28' AND abrangencia = 'ESTADUAL' AND uf = 'MA');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-05-24', 'Nossa Senhora Auxiliadora', 'MUNICIPAL', 'GO', 'Goiânia', true, 'Lista de feriados de 2026 do TJGO (não cita a lei municipal)'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-05-24' AND abrangencia = 'MUNICIPAL' AND uf = 'GO' AND municipio = 'Goiânia');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-10-24', 'Aniversário de Goiânia', 'MUNICIPAL', 'GO', 'Goiânia', true, 'Lista de feriados de 2026 do TJGO'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-10-24' AND abrangencia = 'MUNICIPAL' AND uf = 'GO' AND municipio = 'Goiânia');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-08-16', 'Aniversário de Teresina', 'MUNICIPAL', 'PI', 'Teresina', true, 'Lei municipal 2.275/1994, com redação da Lei 2.847/1999'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-08-16' AND abrangencia = 'MUNICIPAL' AND uf = 'PI' AND municipio = 'Teresina');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-12-08', 'Nossa Senhora da Conceição', 'MUNICIPAL', 'PI', 'Teresina', true, 'Lei municipal 2.275/1994, com redação da Lei 2.847/1999'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-12-08' AND abrangencia = 'MUNICIPAL' AND uf = 'PI' AND municipio = 'Teresina');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-05-27', 'Corpus Christi (feriado religioso municipal)', 'MUNICIPAL', 'PI', 'Teresina', true, 'Lei municipal 2.275/1994, com redação da Lei 2.847/1999'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-05-27' AND abrangencia = 'MUNICIPAL' AND uf = 'PI' AND municipio = 'Teresina');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-03-19', 'São José, padroeiro', 'MUNICIPAL', 'MA', 'Timon', true, 'Decreto municipal 550/2024 (lista de 2024; conferir o decreto de 2027)'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-03-19' AND abrangencia = 'MUNICIPAL' AND uf = 'MA' AND municipio = 'Timon');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-08-16', 'Dia do Evangélico', 'MUNICIPAL', 'MA', 'Timon', true, 'Decreto municipal 550/2024 (lista de 2024; conferir o decreto de 2027)'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-08-16' AND abrangencia = 'MUNICIPAL' AND uf = 'MA' AND municipio = 'Timon');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-10-15', 'Nossa Senhora do Rosário de Fátima', 'MUNICIPAL', 'MA', 'Timon', true, 'Decreto municipal 550/2024 (lista de 2024; conferir o decreto de 2027)'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-10-15' AND abrangencia = 'MUNICIPAL' AND uf = 'MA' AND municipio = 'Timon');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-12-22', 'Aniversário de Timon', 'MUNICIPAL', 'MA', 'Timon', true, 'Decreto municipal 550/2024 (lista de 2024; conferir o decreto de 2027)'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-12-22' AND abrangencia = 'MUNICIPAL' AND uf = 'MA' AND municipio = 'Timon');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-06-29', 'São Pedro', 'MUNICIPAL', 'MA', 'São Luís', true, 'Resolução-GP 113/2026 do TJMA'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-06-29' AND abrangencia = 'MUNICIPAL' AND uf = 'MA' AND municipio = 'São Luís');
INSERT INTO feriado_geral (id, data, nome, abrangencia, uf, municipio, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), DATE '2027-09-08', 'Aniversário de São Luís', 'MUNICIPAL', 'MA', 'São Luís', true, 'Resolução-GP 113/2026 do TJMA'
WHERE NOT EXISTS (SELECT 1 FROM feriado_geral WHERE data = DATE '2027-09-08' AND abrangencia = 'MUNICIPAL' AND uf = 'MA' AND municipio = 'São Luís');

INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-02-10', 'SUSPENSAO_EXPEDIENTE', 'Quarta-feira de Cinzas', true, 'Portaria TRT 18ª 3205/2026'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRT18' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-02-10' AND x.tipo = 'SUSPENSAO_EXPEDIENTE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-05-27', 'FERIADO_FORENSE', 'Corpus Christi', true, 'Regimento do TRT-18 (feriado regimental, citado na Portaria TRT 18ª 3205/2026)'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRT18' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-05-27' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-05-28', 'SUSPENSAO_EXPEDIENTE', 'Sexta-feira após Corpus Christi', true, 'Portaria TRT 18ª 3205/2026'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRT18' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-05-28' AND x.tipo = 'SUSPENSAO_EXPEDIENTE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-09-06', 'SUSPENSAO_EXPEDIENTE', 'Segunda-feira antes do 7 de Setembro', true, 'Portaria TRT 18ª 3205/2026'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRT18' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-09-06' AND x.tipo = 'SUSPENSAO_EXPEDIENTE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-10-11', 'SUSPENSAO_EXPEDIENTE', 'Segunda-feira antes de 12 de Outubro', true, 'Portaria TRT 18ª 3205/2026'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRT18' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-10-11' AND x.tipo = 'SUSPENSAO_EXPEDIENTE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-10-28', 'FERIADO_FORENSE', 'Dia do Servidor Público', true, 'Regimento do TRT-18 (feriado regimental, citado na Portaria TRT 18ª 3205/2026)'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRT18' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-10-28' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-10-29', 'SUSPENSAO_EXPEDIENTE', 'Sexta-feira após o Dia do Servidor', true, 'Portaria TRT 18ª 3205/2026'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRT18' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-10-29' AND x.tipo = 'SUSPENSAO_EXPEDIENTE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-05-28', 'PONTO_FACULTATIVO', 'Ponto facultativo com suspensão de expediente, prazos e audiências', true, 'Portaria GP 762/2026 do TRT-16'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRT16' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-05-28' AND x.tipo = 'PONTO_FACULTATIVO');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-09-06', 'PONTO_FACULTATIVO', 'Ponto facultativo com suspensão de expediente, prazos e audiências', true, 'Portaria GP 762/2026 do TRT-16'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRT16' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-09-06' AND x.tipo = 'PONTO_FACULTATIVO');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-10-11', 'PONTO_FACULTATIVO', 'Ponto facultativo com suspensão de expediente, prazos e audiências', true, 'Portaria GP 762/2026 do TRT-16'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRT16' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-10-11' AND x.tipo = 'PONTO_FACULTATIVO');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-10-29', 'FERIADO_FORENSE', 'Dia do Servidor Público (transferido de 28/10)', true, 'Portaria GP 762/2026 do TRT-16'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRT16' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-10-29' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-02-08', 'FERIADO_FORENSE', 'Carnaval', true, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-02-08' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-02-09', 'FERIADO_FORENSE', 'Carnaval', true, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-02-09' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-03-25', 'FERIADO_FORENSE', 'Quinta-feira Santa', true, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-03-25' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-03-26', 'FERIADO_FORENSE', 'Sexta-feira Santa', true, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-03-26' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-05-27', 'FERIADO_FORENSE', 'Corpus Christi', true, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-05-27' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-07-28', 'FERIADO_FORENSE', 'Adesão do Maranhão à Independência', true, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-07-28' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-08-11', 'FERIADO_FORENSE', 'Dia do Advogado', true, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-08-11' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-10-28', 'FERIADO_FORENSE', 'Dia do Servidor Público', true, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-10-28' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-12-08', 'FERIADO_FORENSE', 'Dia da Justiça', true, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-12-08' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-02-10', 'PONTO_FACULTATIVO', 'Ponto facultativo: conferir se suspende prazos', false, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-02-10' AND x.tipo = 'PONTO_FACULTATIVO');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-03-24', 'PONTO_FACULTATIVO', 'Ponto facultativo: conferir se suspende prazos', false, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-03-24' AND x.tipo = 'PONTO_FACULTATIVO');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-05-28', 'PONTO_FACULTATIVO', 'Ponto facultativo: conferir se suspende prazos', false, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-05-28' AND x.tipo = 'PONTO_FACULTATIVO');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-09-06', 'PONTO_FACULTATIVO', 'Ponto facultativo: conferir se suspende prazos', false, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-09-06' AND x.tipo = 'PONTO_FACULTATIVO');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-10-29', 'PONTO_FACULTATIVO', 'Ponto facultativo: conferir se suspende prazos', false, 'Resolução-GP 113/2026 do TJMA'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-10-29' AND x.tipo = 'PONTO_FACULTATIVO');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-05-28', 'PONTO_FACULTATIVO', 'Ponto facultativo: conferir se suspende prazos', false, 'Portaria STJ/GP 991/2026'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'STJ' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-05-28' AND x.tipo = 'PONTO_FACULTATIVO');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-09-06', 'PONTO_FACULTATIVO', 'Ponto facultativo: conferir se suspende prazos', false, 'Portaria STJ/GP 991/2026'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'STJ' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-09-06' AND x.tipo = 'PONTO_FACULTATIVO');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-10-11', 'PONTO_FACULTATIVO', 'Ponto facultativo: conferir se suspende prazos', false, 'Portaria STJ/GP 991/2026'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'STJ' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-10-11' AND x.tipo = 'PONTO_FACULTATIVO');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-10-29', 'FERIADO_FORENSE', 'Dia do Servidor Público (transferido de 28/10)', true, 'Portaria STJ/GP 991/2026'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'STJ' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-10-29' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-01-02', 'FERIADO_FORENSE', 'Feriado da Justiça Federal (1º a 6 de janeiro)', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-01-02' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-01-03', 'FERIADO_FORENSE', 'Feriado da Justiça Federal (1º a 6 de janeiro)', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-01-03' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-01-04', 'FERIADO_FORENSE', 'Feriado da Justiça Federal (1º a 6 de janeiro)', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-01-04' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-01-05', 'FERIADO_FORENSE', 'Feriado da Justiça Federal (1º a 6 de janeiro)', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-01-05' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-01-06', 'FERIADO_FORENSE', 'Feriado da Justiça Federal (1º a 6 de janeiro)', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-01-06' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-02-08', 'FERIADO_FORENSE', 'Segunda-feira de Carnaval', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-02-08' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-02-09', 'FERIADO_FORENSE', 'Terça-feira de Carnaval', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-02-09' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-03-24', 'FERIADO_FORENSE', 'Quarta-feira Santa', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-03-24' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-03-25', 'FERIADO_FORENSE', 'Quinta-feira Santa', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-03-25' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-03-26', 'FERIADO_FORENSE', 'Sexta-feira Santa', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-03-26' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-08-11', 'FERIADO_FORENSE', 'Dia do Advogado (criação dos cursos jurídicos)', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-08-11' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-11-01', 'FERIADO_FORENSE', 'Dia de Todos os Santos', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-11-01' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-11-02', 'FERIADO_FORENSE', 'Finados', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-11-02' AND x.tipo = 'FERIADO_FORENSE');
INSERT INTO dia_nao_util_tribunal (id, "calendarioId", data, tipo, descricao, "suspendeExpediente", fonte)
SELECT gen_random_uuid(), c.id, DATE '2027-12-08', 'FERIADO_FORENSE', 'Dia da Justiça', true, 'Lei 5.010/1966, art. 62'
FROM calendario_tribunal c JOIN tribunal t ON t.id = c."tribunalId"
WHERE t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO'
  AND NOT EXISTS (SELECT 1 FROM dia_nao_util_tribunal x WHERE x."calendarioId" = c.id AND x.data = DATE '2027-12-08' AND x.tipo = 'FERIADO_FORENSE');

UPDATE calendario_tribunal c SET observacao = 'Rascunho preparado em 30/12/2026 com a Portaria TRT 18ª 3205/2026. Falta conferir no Regimento se Carnaval e Semana Santa são feriados regimentais.'
FROM tribunal t WHERE t.id = c."tribunalId" AND t.codigo = 'TRT18' AND c.ano = 2027 AND c.status = 'RASCUNHO';
UPDATE calendario_tribunal c SET observacao = 'Rascunho preparado em 30/12/2026 com a Portaria GP 762/2026. Falta ler o PDF do calendário completo (feriados regimentais, Carnaval, Semana Santa e Corpus Christi).'
FROM tribunal t WHERE t.id = c."tribunalId" AND t.codigo = 'TRT16' AND c.ano = 2027 AND c.status = 'RASCUNHO';
UPDATE calendario_tribunal c SET observacao = 'Rascunho preparado em 30/12/2026 com a Resolução-GP 113/2026. Os pontos facultativos foram lançados SEM suspender expediente até alguém confirmar.'
FROM tribunal t WHERE t.id = c."tribunalId" AND t.codigo = 'TJMA' AND c.ano = 2027 AND c.status = 'RASCUNHO';
UPDATE calendario_tribunal c SET observacao = 'Rascunho preparado em 30/12/2026 com a Portaria STJ/GP 991/2026. Os pontos facultativos foram lançados SEM suspender expediente até alguém confirmar.'
FROM tribunal t WHERE t.id = c."tribunalId" AND t.codigo = 'STJ' AND c.ano = 2027 AND c.status = 'RASCUNHO';
UPDATE calendario_tribunal c SET observacao = 'Rascunho preparado em 30/12/2026 só com a Lei 5.010/1966, art. 62. Falta a portaria de 2027 do TRF-1 (suspensões extras, Corpus Christi).'
FROM tribunal t WHERE t.id = c."tribunalId" AND t.codigo = 'TRF1' AND c.ano = 2027 AND c.status = 'RASCUNHO';
UPDATE calendario_tribunal c SET observacao = 'Ato de 2027 não encontrado até 30/12/2026. Lançar a portaria do TRT-22 (inclusive Corpus Christi) antes de aprovar.'
FROM tribunal t WHERE t.id = c."tribunalId" AND t.codigo = 'TRT22' AND c.ano = 2027 AND c.status = 'RASCUNHO';
UPDATE calendario_tribunal c SET observacao = 'Ato de 2027 não encontrado até 30/12/2026. Lançar a portaria do TJPI (inclusive Corpus Christi) antes de aprovar.'
FROM tribunal t WHERE t.id = c."tribunalId" AND t.codigo = 'TJPI' AND c.ano = 2027 AND c.status = 'RASCUNHO';
UPDATE calendario_tribunal c SET observacao = 'Ato de 2027 não encontrado até 30/12/2026; o TJGO costuma publicar em janeiro. Lançar antes de aprovar (inclusive Corpus Christi).'
FROM tribunal t WHERE t.id = c."tribunalId" AND t.codigo = 'TJGO' AND c.ano = 2027 AND c.status = 'RASCUNHO';
UPDATE calendario_tribunal c SET observacao = 'Ato de 2027 não lido até 30/12/2026 (o TST publicou o calendário 2026-2027 em PDF). Lançar antes de aprovar.'
FROM tribunal t WHERE t.id = c."tribunalId" AND t.codigo = 'TST' AND c.ano = 2027 AND c.status = 'RASCUNHO';
