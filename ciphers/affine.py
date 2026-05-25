"""
Affine Cipher
Formula:
  Encrypt: C = (a*P + b) mod 26
  Decrypt: P = a_inv * (C - b) mod 26
  Requirement: gcd(a, 26) = 1
  Valid values of a: 1,3,5,7,9,11,15,17,19,21,23,25
"""
import math


VALID_A = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25]


def _mod_inverse(a: int, m: int) -> int:
    """Extended Euclidean Algorithm to find modular inverse."""
    for x in range(1, m):
        if (a * x) % m == 1:
            return x
    raise ValueError(f"No modular inverse for a={a} mod {m}")


def process(text: str, a: int, b: int, mode: str) -> dict:
    a, b = int(a), int(b)

    if math.gcd(a, 26) != 1:
        raise ValueError(
            f"'a' must be coprime with 26. "
            f"Valid values: {VALID_A}. "
            f"gcd({a}, 26) = {math.gcd(a, 26)} ≠ 1."
        )
    b = b % 26

    a_inv = _mod_inverse(a, 26)

    steps = []
    result_chars = []

    for i, char in enumerate(text):
        if char.isalpha():
            is_upper = char.isupper()
            base = ord('A') if is_upper else ord('a')
            p = ord(char.upper()) - ord('A')

            if mode == 'encrypt':
                c = (a * p + b) % 26
                formula = f"({a}×{p} + {b}) mod 26 = {(a*p+b)} mod 26 = {c}"
            else:
                c = (a_inv * (p - b + 26)) % 26
                formula = f"{a_inv}×({p} - {b} + 26) mod 26 = {a_inv*(p-b+26)} mod 26 = {c}"

            result_char = chr(c + base)
            result_chars.append(result_char)

            steps.append({
                'index':       i + 1,
                'original':    char,
                'p_val':       p,
                'a':           a,
                'b':           b,
                'a_inv':       a_inv,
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

    return {
        'result':    ''.join(result_chars),
        'steps':     steps,
        'mode':      mode,
        'a':         a,
        'b':         b,
        'a_inv':     a_inv,
        'plaintext': text,
        'valid_a':   VALID_A,
        'formula_general': (
            f'C = ({a}×P + {b}) mod 26' if mode == 'encrypt'
            else f'P = {a_inv}×(C - {b} + 26) mod 26'
        ),
    }
