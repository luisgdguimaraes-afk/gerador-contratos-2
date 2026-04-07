"""
Partes fixas do contrato.

Observacao importante:
- Qualquer campo `VENDEDOR_*` enviado pelo cliente deve ser ignorado.
- O backend sempre aplica os valores abaixo para garantir consistencia.
"""

VENDEDOR_LALU = {
    "VENDEDOR_CONTA": "577590324-9",
    "VENDEDOR_AGENCIA": "0368",
    "VENDEDOR_BANCO_NOME": "Caixa Economica Federal",
    "VENDEDOR_BANCO_CODIGO": "104",
    "VENDEDOR_PIX": "08.296.247/0001-09",
}

STATIC_PARTIES = {
    **VENDEDOR_LALU,
}
