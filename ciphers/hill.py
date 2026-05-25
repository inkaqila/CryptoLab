"""
Hill Cipher
Formula:
  Encrypt: C = K × P (mod 26)
  Decrypt: P = K_inv × C (mod 26)
  Supports 2x2 and 3x3 key matrices.
"""
import math


def _det2(m):
    return m[0][0]*m[1][1] - m[0][1]*m[1][0]


def _det3(m):
    return (
        m[0][0]*(m[1][1]*m[2][2] - m[1][2]*m[2][1])
        - m[0][1]*(m[1][0]*m[2][2] - m[1][2]*m[2][0])
        + m[0][2]*(m[1][0]*m[2][1] - m[1][1]*m[2][0])
    )


def _mod_inverse(a, m=26):
    a = a % m
    for x in range(1, m):
        if (a * x) % m == 1:
            return x
    raise ValueError(f"No modular inverse for {a} mod {m}")


def _adjugate2(m):
    return [[m[1][1], -m[0][1]], [-m[1][0], m[0][0]]]


def _adjugate3(m):
    adj = [[0]*3 for _ in range(3)]
    for i in range(3):
        for j in range(3):
            # cofactor (i,j): minor determinant with sign
            minor = [[m[r][c] for c in range(3) if c != j]
                     for r in range(3) if r != i]
            cofactor = ((-1)**(i+j)) * _det2(minor)
            adj[j][i] = cofactor  # transpose
    return adj


def _matrix_mod_inverse(key_matrix, n):
    if n == 2:
        det = _det2(key_matrix)
        det_mod = det % 26
        if math.gcd(int(det_mod), 26) != 1:
            raise ValueError(
                f"Key matrix is not invertible mod 26. "
                f"det = {det}, det mod 26 = {det_mod}, gcd({det_mod}, 26) ≠ 1."
            )
        det_inv = _mod_inverse(int(det_mod), 26)
        adj = _adjugate2(key_matrix)
        inv = [[(det_inv * adj[i][j]) % 26 for j in range(n)] for i in range(n)]
        return inv, int(det), int(det_mod), int(det_inv), adj

    else:  # 3x3
        det = _det3(key_matrix)
        det_mod = int(det) % 26
        if math.gcd(int(det_mod), 26) != 1:
            raise ValueError(
                f"Key matrix is not invertible mod 26. "
                f"det = {det}, det mod 26 = {det_mod}, gcd({det_mod}, 26) ≠ 1."
            )
        det_inv = _mod_inverse(int(det_mod), 26)
        adj = _adjugate3(key_matrix)
        inv = [[(det_inv * adj[i][j]) % 26 for j in range(n)] for i in range(n)]
        return inv, int(det), int(det_mod), int(det_inv), adj


def _parse_matrix(matrix_str, n):
    """Parse flat comma/space-separated values into n×n matrix."""
    import re
    vals = [int(x) for x in re.split(r'[,\s]+', matrix_str.strip()) if x]
    if len(vals) != n * n:
        raise ValueError(f"Expected {n*n} values for {n}×{n} matrix, got {len(vals)}.")
    return [[vals[i*n + j] % 26 for j in range(n)] for i in range(n)]


def _mat_vec_mul(matrix, vec, n):
    """Multiply n×n matrix by length-n vector mod 26, return raw and mod results."""
    raw = [sum(matrix[i][j] * vec[j] for j in range(n)) for i in range(n)]
    mod = [x % 26 for x in raw]
    return raw, mod


def process(text: str, matrix_str: str, size: int, mode: str) -> dict:
    n = int(size)
    key_matrix = _parse_matrix(matrix_str, n)

    # Compute inverse for decryption and display
    inv_matrix, det, det_mod, det_inv, adj = _matrix_mod_inverse(key_matrix, n)

    work_matrix = key_matrix if mode == 'encrypt' else inv_matrix

    # Prepare text: only alpha, uppercase, pad to multiple of n
    clean = [c.upper() for c in text if c.isalpha()]
    while len(clean) % n != 0:
        clean.append('X')  # padding

    blocks = []
    result_chars = []

    for b in range(0, len(clean), n):
        block = clean[b:b+n]
        vec = [ord(c) - ord('A') for c in block]
        raw, mod_vals = _mat_vec_mul(work_matrix, vec, n)
        out_chars = [chr(v + ord('A')) for v in mod_vals]
        result_chars.extend(out_chars)

        # Build step detail
        mat_rows = []
        for i in range(n):
            row_terms = ' + '.join(
                f"{work_matrix[i][j]}×{vec[j]}" for j in range(n)
            )
            mat_rows.append({
                'terms':   row_terms,
                'raw':     raw[i],
                'mod':     mod_vals[i],
                'out':     out_chars[i],
            })

        blocks.append({
            'block_num':   b // n + 1,
            'input_chars': block,
            'input_nums':  vec,
            'output_nums': mod_vals,
            'output_chars': out_chars,
            'rows':        mat_rows,
            'padded':      len(block) < n or 'X' in block[-(n - (len(clean) % n or n)):],
        })

    # Rebuild result preserving original non-alpha positions
    result_alpha = iter(result_chars)
    final = []
    for c in text:
        if c.isalpha():
            rc = next(result_alpha)
            final.append(rc.lower() if c.islower() else rc)
        else:
            final.append(c)
    # Remaining padded chars
    for rc in result_alpha:
        final.append(rc)

    return {
        'result':      ''.join(final),
        'blocks':      blocks,
        'mode':        mode,
        'key_matrix':  key_matrix,
        'inv_matrix':  inv_matrix,
        'work_matrix': work_matrix,
        'det':         det,
        'det_mod':     det_mod,
        'det_inv':     det_inv,
        'adj_matrix':  adj,
        'size':        n,
        'plaintext':   text,
        'clean_text':  ''.join(clean),
        'formula_general': (
            'C = K × P (mod 26)' if mode == 'encrypt'
            else 'P = K⁻¹ × C (mod 26)'
        ),
    }
