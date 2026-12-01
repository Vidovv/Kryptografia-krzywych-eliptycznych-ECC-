"""Obliczenia edukacyjne na krzywych eliptycznych. Bez rzeczywistych sekretów."""
from ecc_library import EllipticCurve, ECCPoint

CURVES = {
    "rho": {"name": "Krzywa A — mała grupa o pierwszym rzędzie", "p": 17, "a": 2, "b": 2, "gx": 5, "gy": 1, "n": 19},
    "pohlig": {"name": "Krzywa B — rząd złożony z małych czynników", "p": 97, "a": 0, "b": 1, "gx": 10, "gy": 15, "n": 42},
}

def group(which):
    c = CURVES[which]
    return EllipticCurve(c['a'], c['b'], c['p']), ECCPoint(c['gx'], c['gy']), c

def point(P):
    return None if P.is_infinity else [P.x, P.y]

def label(P):
    return 'O (punkt neutralny)' if P.is_infinity else f'({P.x}, {P.y})'

def equal(P, Q):
    return point(P) == point(Q)

def subtract(curve, P, Q):
    return curve.add(P, ECCPoint(is_infinity=True) if Q.is_infinity else ECCPoint(Q.x, (-Q.y) % curve.p))

def factor(n):
    found = []
    d=2
    while d*d <= n:
        if n%d==0:
            power=0
            while n%d==0:
                n//=d
                power+=1
            found.append((d,power))
        d+=1
    if n>1: found.append((n,1))
    return found

def normalized_key(n, value):
    if not isinstance(value, int) or isinstance(value, bool) or not 1<=value<n:
        raise ValueError(f'Klucz pokazowy musi być liczbą całkowitą od 1 do {n-1}.')
    return value
