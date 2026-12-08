# Estações Enviagora

Padronização das estações de operação da Enviagora (Windows 10 e 11).

- **Download para instalar:** `enviagora.com.br/driver-estacao` (redireciona para a última versão em Releases).
- **Atualização automática:** as estações leem `versao.json` (GitHub Pages) todo dia às 03:30 e só aplicam pacote **assinado** pela chave da Enviagora (`chave-publica.xml` é a parte pública).

O zip de instalação inclui o token de inscrição do Chrome Enterprise (só cadastra navegador no painel da Enviagora; não dá acesso a dados). Decisão do Rafael Born Jr em 08/12/2026, como exceção ao SEGURANCA.md 2.2: o token é revogado ao fim da instalação nas estações. O pacote de atualização automática não contém o token.
