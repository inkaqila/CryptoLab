"""
Playfair Cipher
Rules:
  1. Build 5×5 key table (J merged with I)
  2. Prepare digraphs: remove spaces, insert X between same-letter pairs, pad odd length
  3. For each pair (A, B):
     - Same row:    shift right (encrypt) or left (decrypt)
     - Same col:    shift down (encrypt) or up (decrypt)
     - Rectangle:   swap columns
"""


def _build_table(key: str) -> list[list[str]]:
    seen = set()
    order = []
    # Process key first, then alphabet
    for c in (key.upper() + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'):
        c = 'I' if c == 'J' else c
        if c.isalpha() and c not in seen:
            seen.add(c)
            order.append(c)
    table = [order[i*5:(i+1)*5] for i in range(5)]
    return table


def _table_index(table, char):
    char = 'I' if char == 'J' else char
    for r in range(5):
        for c in range(5):
            if table[r][c] == char:
                return r, c
    raise ValueError(f"Character '{char}' not found in table.")


def _prepare_text(text: str) -> tuple[list[tuple], str]:
    """Return list of (a,b) digraph pairs and the prepared string."""
    # Keep only alpha, uppercase, J→I
    clean = [('I' if c == 'J' else c) for c in text.upper() if c.isalpha()]

    # Insert X between double letters in same pair
    i = 0
    prepared = []
    while i < len(clean):
        a = clean[i]
        if i + 1 < len(clean):
            b = clean[i + 1]
            if a == b:
                prepared.append(a)
                prepared.append('X')
                i += 1
            else:
                prepared.append(a)
                prepared.append(b)
                i += 2
        else:
            prepared.append(a)
            i += 1

    # Pad to even length
    if len(prepared) % 2 != 0:
        prepared.append('X')

    pairs = [(prepared[i], prepared[i+1]) for i in range(0, len(prepared), 2)]
    return pairs, ''.join(prepared)


def _encrypt_pair(table, a, b):
    ra, ca = _table_index(table, a)
    rb, cb = _table_index(table, b)

    if ra == rb:  # same row → shift right
        ec_a = (ca + 1) % 5
        ec_b = (cb + 1) % 5
        return table[ra][ec_a], table[rb][ec_b], 'same_row'
    elif ca == cb:  # same col → shift down
        er_a = (ra + 1) % 5
        er_b = (rb + 1) % 5
        return table[er_a][ca], table[er_b][cb], 'same_col'
    else:  # rectangle → swap cols
        return table[ra][cb], table[rb][ca], 'rectangle'


def _decrypt_pair(table, a, b):
    ra, ca = _table_index(table, a)
    rb, cb = _table_index(table, b)

    if ra == rb:  # same row → shift left
        dc_a = (ca - 1) % 5
        dc_b = (cb - 1) % 5
        return table[ra][dc_a], table[rb][dc_b], 'same_row'
    elif ca == cb:  # same col → shift up
        dr_a = (ra - 1) % 5
        dr_b = (rb - 1) % 5
        return table[dr_a][ca], table[dr_b][cb], 'same_col'
    else:  # rectangle → swap cols
        return table[ra][cb], table[rb][ca], 'rectangle'


RULE_LABELS = {
    'same_row':  'Same Row → Shift Right/Left',
    'same_col':  'Same Column → Shift Down/Up',
    'rectangle': 'Rectangle → Swap Columns',
}


def process(text: str, key: str, mode: str) -> dict:
    if not key.strip():
        raise ValueError("Key cannot be empty.")

    table = _build_table(key)
    pairs, prepared = _prepare_text(text)

    steps = []
    result_chars = []

    for idx, (a, b) in enumerate(pairs):
        if mode == 'encrypt':
            ca, cb, rule = _encrypt_pair(table, a, b)
        else:
            ca, cb, rule = _decrypt_pair(table, a, b)

        result_chars.extend([ca, cb])

        ra, cola = _table_index(table, a)
        rb, colb = _table_index(table, b)
        rca, colca = _table_index(table, ca)
        rcb, colcb = _table_index(table, cb)

        steps.append({
            'pair_num':    idx + 1,
            'input_pair':  f"{a}{b}",
            'a': a, 'b': b,
            'pos_a': (ra, cola), 'pos_b': (rb, colb),
            'output_pair': f"{ca}{cb}",
            'ca': ca, 'cb': cb,
            'pos_ca': (rca, colca), 'pos_cb': (rcb, colcb),
            'rule':        rule,
            'rule_label':  RULE_LABELS[rule],
        })

    result = ''.join(result_chars)

    return {
        'result':    result,
        'steps':     steps,
        'mode':      mode,
        'key':       key.upper(),
        'table':     table,
        'plaintext': text,
        'prepared':  prepared,
        'pairs':     pairs,
        'formula_general': (
            'Same row: shift right | Same col: shift down | Rectangle: swap cols'
            if mode == 'encrypt'
            else 'Same row: shift left | Same col: shift up | Rectangle: swap cols'
        ),
    }
