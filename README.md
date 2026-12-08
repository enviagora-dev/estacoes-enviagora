# Estações Enviagora

Padronização das estações de operação da Enviagora (Windows 10 e 11).

- **Download para instalar:** `enviagora.com.br/driver-estacao` (redireciona para a última versão em Releases).
- **Atualização automática:** as estações leem `versao.json` (GitHub Pages) todo dia às 03:30 e só aplicam pacote **assinado** pela chave da Enviagora (`chave-publica.xml` é a parte pública).

O zip de instalação e os pacotes de atualização incluem o token de inscrição do Chrome Enterprise (só cadastra navegador no painel da Enviagora; não dá acesso a dados), para qualquer computador novo ser instalado só com o link. Decisão do Rafael Born Jr em 08/12/2026, como exceção permanente ao SEGURANCA.md 2.2. Se houver abuso, revogar o token no Admin Console e publicar nova versão com o token novo.
