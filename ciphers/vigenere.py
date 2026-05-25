"""
Vigenère Cipher
Formula:
  Encrypt: C_i = (P_i + K_i) mod 26
  Decrypt: P_i = (C_i - K_i + 26) mod 26
  where K_i is the i-th letter of the repeating key
"""


def _clean_key(key: str) -> str:
    cleaned = ''.join(c.upper() for c in key if c.isalpha())
    if not cleaned:
        raise ValueError("Key must contain at least one alphabetic character.")
    return cleaned


def process(text: str, key: str, mode: str) -> dict:
    key_clean = _clean_key(key)
    steps = []
    result_chars = []
    key_index = 0  # advances only for alpha chars

    for i, char in enumerate(text):
        if char.isalpha():
            is_upper = char.isupper()
            base = ord('A') if is_upper else ord('a')
            p = ord(char.upper()) - ord('A')

            k_char = key_clean[key_index % len(key_clean)]
            k = ord(k_char) - ord('A')
            key_index += 1

            if mode == 'encrypt':
                c = (p + k) % 26
                formula = f"({p} + {k}) mod 26 = {c}"
            else:
                c = (p - k + 26) % 26
                formula = f"({p} - {k} + 26) mod 26 = {c}"

            result_char = chr(c + base)
            result_chars.append(result_char)

            steps.append({
                'index':        i + 1,
                'original':     char,
                'p_val':        p,
                'key_char':     k_char,
                'k_val':        k,
                'result_val':   c,
                'result_char':  result_char,
                'formula':      formula,
                'key_position': key_index,
                'type':         'alpha',
            })
        else:
            result_chars.append(char)
            steps.append({
                'index':       i + 1,
                'original':    char,
                'result_char': char,
                'formula':     'preserved (non-alpha)',
                'type':        'non_alpha',
            })

    # Build key stream display
    alpha_count = sum(1 for c in text if c.isalpha())
    key_stream = [key_clean[i % len(key_clean)] for i in range(alpha_count)]

    return {
        'result':    ''.join(result_chars),
        'steps':     steps,
        'mode':      mode,
        'key':       key_clean,
        'key_stream': key_stream,
        'plaintext': text,
        'formula_general': (
            'C = (P + K) mod 26' if mode == 'encrypt'
            else 'P = (C - K + 26) mod 26'
        ),
    }
