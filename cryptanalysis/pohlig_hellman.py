"""Pohlig–Hellman, rzeczywiste wydzielanie małych podgrup i scalanie CRT."""
from .core import group, point, label, equal, normalized_key, factor

def solve(secret):
    curve,G,c=group('pohlig')
    n=c['n'];secret=normalized_key(n,secret)
    Q=curve.multiply(G,secret)
    rows=[]
    for prime,power in factor(n):
        modulus=prime**power
        scale=n//modulus
        smallG=curve.multiply(G,scale)
        smallQ=curve.multiply(Q,scale)
        # Mała grupa — przeglądamy wszystkie możliwości do celów dydaktycznych.
        candidates=[];value=None
        for k in range(modulus):
            trial=curve.multiply(smallG,k)
            match=equal(trial,smallQ)
            candidates.append({'candidate':k,'point':point(trial),'pointLabel':label(trial),'match':match})
            if match:
                value=k
                break
        if value is None:raise ValueError('Nie udało się rozwiązać podproblemu.')
        rows.append({'prime':prime,'power':power,'modulus':modulus,'scale':scale,
                     'generator':point(smallG),'public':point(smallQ),
                     'generatorLabel':label(smallG),'publicLabel':label(smallQ),
                     'residue':value,'candidates':candidates})
    # W naszym przykładzie moduły 2,3,7 są parami względnie pierwsze.
    combined=0;crt=[]
    for row in rows:
        m=row['modulus'];M=n//m;inverse=pow(M,-1,m)
        term=row['residue']*M*inverse
        combined=(combined+term)%n
        crt.append({'modulus':m,'residue':row['residue'],'M':M,'inverse':inverse,'term':term,'partial':combined})
    return {'algorithm':'pohlig','curve':c,'secret':secret,'public':point(Q),
            'factors':rows,'crt':crt,'recovered':combined,'verified':equal(curve.multiply(G,combined),Q),
            'story':['Znamy G i publiczny Q. Szukamy ukrytego numeru d.',
                     'Rząd punktu bazowego to 42 = 2 × 3 × 7. To trzy małe zadania zamiast jednego.',
                     'Dla każdego małego zadania przeglądamy możliwe odpowiedzi.',
                     'Łączymy trzy reszty w jedną liczbę i sprawdzamy wynik.']}
