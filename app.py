"""
CryptoLab — Flask Application
Simulasi Kriptografi Klasik
"""

from flask import Flask, render_template, request, jsonify, session
import datetime
import traceback

from ciphers import caesar, vigenere, affine, hill, playfair

app = Flask(__name__)
app.secret_key = 'cryptolab-secret-2025-change-in-production'

# Cipher metadata
CIPHERS = {
    'caesar': {
        'name':        'Caesar Cipher',
        'slug':        'caesar',
        'color':       'blue',
        'description': 'Sandi substitusi yang menggeser setiap huruf sejumlah posisi tetap dalam alfabet.',
        'formula':     'C = (P + k) mod 26',
        'materi':      'Caesar Cipher adalah salah satu teknik enkripsi tertua yang digunakan Julius Caesar untuk komunikasi militer rahasia. Setiap huruf digeser sejauh k posisi dalam alfabet — sederhana namun menjadi fondasi penting dalam sejarah kriptografi.',
    },
    'vigenere': {
        'name':        'Vigenère Cipher',
        'slug':        'vigenere',
        'color':       'teal',
        'description': 'Sandi polialfabetik yang menggunakan kata kunci berulang untuk mengenkripsi pesan.',
        'formula':     'C = (P + K) mod 26',
        'materi':      'Vigenère Cipher pernah dijuluki "le chiffre indéchiffrable" (sandi tak terpecahkan) selama hampir 3 abad. Kekuatannya terletak pada penggunaan kunci berbeda untuk setiap huruf, sehingga analisis frekuensi biasa tidak efektif.',
    },
    'affine': {
        'name':        'Affine Cipher',
        'slug':        'affine',
        'color':       'violet',
        'description': 'Menggunakan fungsi linear E(x) = (ax + b) mod 26 untuk enkripsi setiap karakter.',
        'formula':     'C = (aP + b) mod 26',
        'materi':      'Affine Cipher memperkenalkan konsep penting: tidak semua kunci valid! Nilai a harus koprima dengan 26 (gcd(a,26)=1) agar inverse modularnya ada. Tanpa syarat ini, dekripsi tidak mungkin dilakukan.',
    },
    'hill': {
        'name':        'Hill Cipher',
        'slug':        'hill',
        'color':       'blue2',
        'description': 'Sandi poligrafik yang menggunakan perkalian matriks mod 26 untuk mengenkripsi blok huruf.',
        'formula':     'C = K × P (mod 26)',
        'materi':      'Hill Cipher (1929) adalah sandi pertama yang menggunakan aljabar linear dalam kriptografi. Ia mengenkripsi beberapa huruf sekaligus dalam satu blok matriks — semakin besar matriksnya, semakin kuat enkripsinya.',
    },
    'playfair': {
        'name':        'Playfair Cipher',
        'slug':        'playfair',
        'color':       'rose',
        'description': 'Mengenkripsi pasangan huruf (digraf) menggunakan tabel kunci 5×5 yang unik.',
        'formula':     'Substitusi digraf via tabel kunci 5×5',
        'materi':      'Playfair Cipher (1854) adalah sandi digraf pertama yang digunakan secara praktis — dipakai militer Inggris di Perang Dunia I & II. Dengan mengenkripsi dua huruf sekaligus, ia jauh lebih tahan terhadap analisis frekuensi dibanding sandi substitusi biasa.',
    },
}


# History helpers
def get_history():
    return session.get('history', [])


def add_to_history(cipher_slug, mode, plaintext, result):
    history = get_history()
    entry = {
        'id':        len(history) + 1,
        'cipher':    CIPHERS[cipher_slug]['name'],
        'slug':      cipher_slug,
        'mode':      mode.upper(),
        'plaintext': plaintext[:60] + ('…' if len(plaintext) > 60 else ''),
        'result':    result[:60] + ('…' if len(result) > 60 else ''),
        'timestamp': datetime.datetime.now().strftime('%H:%M:%S'),
    }
    history.insert(0, entry)
    session['history'] = history[:20]


# Routes
@app.route('/')
def index():
    return render_template('index.html', ciphers=CIPHERS, history=get_history())


@app.route('/cipher/<slug>')
def cipher_page(slug):
    if slug not in CIPHERS:
        return render_template('404.html'), 404
    return render_template(
        'cipher.html',
        cipher=CIPHERS[slug],
        ciphers=CIPHERS,
        history=get_history(),
    )


@app.route('/api/process', methods=['POST'])
def process_api():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Data tidak ditemukan.'}), 400

    slug = data.get('cipher', '').lower()
    mode = data.get('mode', 'encrypt').lower()
    text = data.get('text', '').strip()

    if not text:
        return jsonify({'error': 'Teks input tidak boleh kosong.'}), 400
    if len(text) > 2000:
        return jsonify({'error': 'Teks terlalu panjang (maksimal 2000 karakter).'}), 400

    try:
        result_data = None

        if slug == 'caesar':
            shift = data.get('shift', 3)
            result_data = caesar.process(text, shift, mode)
        elif slug == 'vigenere':
            key = data.get('key', '').strip()
            if not key:
                return jsonify({'error': 'Kunci Vigenère tidak boleh kosong.'}), 400
            result_data = vigenere.process(text, key, mode)
        elif slug == 'affine':
            a = data.get('a', 1)
            b = data.get('b', 0)
            result_data = affine.process(text, a, b, mode)
        elif slug == 'hill':
            matrix_str = data.get('matrix', '')
            size = data.get('size', 2)
            if not matrix_str.strip():
                return jsonify({'error': 'Matriks Hill tidak boleh kosong.'}), 400
            result_data = hill.process(text, matrix_str, size, mode)
        elif slug == 'playfair':
            key = data.get('key', '').strip()
            if not key:
                return jsonify({'error': 'Kunci Playfair tidak boleh kosong.'}), 400
            result_data = playfair.process(text, key, mode)
        else:
            return jsonify({'error': f"Cipher tidak dikenal: '{slug}'."}), 400

        add_to_history(slug, mode, text, result_data['result'])
        result_data['history'] = get_history()
        return jsonify({'success': True, 'data': result_data})

    except ValueError as e:
        return jsonify({'error': str(e)}), 422
    except Exception:
        app.logger.error(traceback.format_exc())
        return jsonify({'error': 'Terjadi kesalahan. Periksa kembali input Anda.'}), 500


@app.route('/api/history', methods=['GET'])
def get_history_api():
    return jsonify({'history': get_history()})


@app.route('/api/history', methods=['DELETE'])
def clear_history():
    session['history'] = []
    return jsonify({'success': True})


if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_ENV') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)
