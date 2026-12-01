"""Eksperyment kanału czasowego. Pomiary NIE stanowią dowodu odzyskania klucza."""
from statistics import median
from time import perf_counter_ns
from .core import group, point, normalized_key
from ecc_library import ECCPoint

def trace_operations(secret):
    bits=list(reversed(bin(secret)[2:]))
    return [{'bitIndex':i,'bit':int(bit), 'double':1,'add':int(bit),
             'description':('Bit 1: podwajanie i dodatkowe dodanie punktu.' if bit=='1' else 'Bit 0: samo podwajanie punktu.')}
            for i,bit in enumerate(bits)]

def run(secret, repetitions=80):
    curve,G,c=group('rho');n=c['n']
    secret=normalized_key(n,secret)
    if not isinstance(repetitions,int) or isinstance(repetitions,bool) or not 20<=repetitions<=200:
        raise ValueError('Liczba powtórzeń musi wynosić od 20 do 200.')
    # Trzy różne, pokazowe klucze o tej samej długości bitowej.
    width=secret.bit_length()
    variants=sorted(set([secret,1<<(width-1), min(n-1,(1<<width)-1)]))
    measurements=[]
    for k in variants:
        samples=[]
        for _ in range(repetitions):
            start=perf_counter_ns()
            curve.multiply(G,k)
            samples.append(perf_counter_ns()-start)
        ops=trace_operations(k)
        measurements.append({'key':k,'bits':format(k,'b'), 'ones':sum(r['add'] for r in ops),
                             'iterations':len(ops),'medianNs':int(median(samples)),
                             'minNs':min(samples),'maxNs':max(samples),
                             'samples':samples})
    operations=trace_operations(secret)
    # Druga ścieżka edukacyjna: ladder ma stałą liczbę dodawań/podwojeń na bit.
    # Sam Python nie jest implementacją constant-time.
    return {'algorithm':'timing','curve':c,'secret':secret,'public':point(curve.multiply(G,secret)),
            'repetitions':repetitions,'operations':operations,'measurements':measurements,
            'branchy':{'doubles':len(operations),'adds':sum(row['add'] for row in operations)},
            'regular':{'doubles':len(operations),'adds':len(operations)},
            'warning':'To demonstracja różnic w obliczeniach, nie realne złamanie ECC. Czas zależy też od systemu, procesora i obciążenia. Regularny przebieg operacji w Pythonie nie gwarantuje odporności na kanały boczne.',
            'story':['Każdy bit klucza wpływa na to, jakie operacje wykonuje prosty algorytm.',
                     'Bit 1 uruchamia dodatkowe dodawanie. Więcej pracy może oznaczać inny czas.',
                     'Mierzymy wiele wykonań i porównujemy ich mediany. Pomiar pojedynczego wywołania nie wystarcza.',
                     'Pokazujemy też wariant o stałej liczbie działań na bit. To przykład idei, a nie gotowa bezpieczna implementacja.']}
