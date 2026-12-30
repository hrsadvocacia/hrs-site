-- Modelos padrao de felicitacoes (WhatsApp). Texto igual ao de
-- lib/mensagens/felicitacoes.ts, que tem teste de validacao anti-promessa.
-- Autor: o primeiro socio ativo. Em banco sem usuarios, nao faz nada.
INSERT INTO template_mensagem (id, codigo, titulo, canal, categoria, corpo, ativo, "validadoEm", "criadoPorId", "criadoEm")
SELECT gen_random_uuid(), 'ANIVERSARIO', 'Feliz aniversário', 'WHATSAPP', 'ANIVERSARIO', 'Olá, {{primeiro_nome}}! Hoje é o seu dia, e toda a equipe do {{escritorio}} deseja a você um feliz aniversário, com saúde e paz. Um abraço!', true, CURRENT_TIMESTAMP, u.id, CURRENT_TIMESTAMP
FROM (SELECT id FROM usuario WHERE perfil = 'SOCIO' AND ativo ORDER BY "criadoEm" LIMIT 1) u
WHERE NOT EXISTS (SELECT 1 FROM template_mensagem WHERE codigo = 'ANIVERSARIO');

INSERT INTO template_mensagem (id, codigo, titulo, canal, categoria, corpo, ativo, "validadoEm", "criadoPorId", "criadoEm")
SELECT gen_random_uuid(), 'DATA-COMEMORATIVA', 'Datas comemorativas', 'WHATSAPP', 'DATA_COMEMORATIVA', 'Olá, {{primeiro_nome}}! Toda a equipe do {{escritorio}} deseja a você e à sua família {{data_comemorativa}}. Um abraço!', true, CURRENT_TIMESTAMP, u.id, CURRENT_TIMESTAMP
FROM (SELECT id FROM usuario WHERE perfil = 'SOCIO' AND ativo ORDER BY "criadoEm" LIMIT 1) u
WHERE NOT EXISTS (SELECT 1 FROM template_mensagem WHERE codigo = 'DATA-COMEMORATIVA');
