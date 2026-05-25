"""
Caesar Cipher
Formula:
  Encrypt: C = (P + shift) mod 26
  Decrypt: P = (C - shift + 26) mod 26
"""


def process(text: str, shift: int, mode: str) -> dict:
    """
    Encrypt or decrypt text using Caesar cipher.
    Returns result + detailed step-by-step breakdown.
    """
    shift = int(shift)
    if not (1 <= shift <= 25):
        raise ValueError("Shift must be between 1 and 25.")

    steps = []
    result_chars = []

    for i, char in enumerate(text):
        if char.isalpha():
            is_upper = char.isupper()
            base = ord('A') if is_upper else ord('a')
            p = ord(char.upper()) - ord('A')

            if mode == 'encrypt':
                c = (p + shift) % 26
                formula = f"({p} + {shift}) mod 26 = {c}"
            else:
                c = (p - shift + 26) % 26
                formula = f"({p} - {shift} + 26) mod 26 = {c}"

            result_char = chr(c + base)
            result_chars.append(result_char)

            steps.append({
                'index':       i + 1,
                'original':    char,
                'ascii_val':   p,
                'shift':       shift,
                'result_val':  c,
                'result_char': result_char,
                'formula':     formula,
                'type':        'alpha',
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

    result = ''.join(result_chars)

    return {
        'result':    result,
        'steps':     steps,
        'mode':      mode,
        'shift':     shift,
        'plaintext': text,
        'formula_general': (
            'C = (P + shift) mod 26' if mode == 'encrypt'
            else 'P = (C - shift + 26) mod 26'
        ),
    }
