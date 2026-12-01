"""Pollard rho: rzeczywisty spacer oraz wykrycie kolizji metodą żółw–zając."""
from .core import group, point, label, equal, normalized_key

def solve(secret):
    curve,G,c=group('rho')
    n=c['n']
    secret=normalized_key(n,secret)
    Q=curve.multiply(G,secret)

    def start(seed):
        a,b=seed,1
        return (curve.add(curve.multiply(G,a),Q),a,b)

    def next_state(state):
        X,a,b=state
        # Wybieramy regułę spaceru na podstawie współrzędnej X.
        region=0 if X.is_infinity else X.x%3
        if region==0:
            return (curve.add(X,G),(a+1)%n,b), 'Dodajemy G', 'a + 1'
        if region==1:
            return (curve.add(X,Q),a,(b+1)%n), 'Dodajemy Q', 'b + 1'
        return (curve.double_point(X),2*a%n,2*b%n), 'Podwajamy punkt', 'a × 2, b × 2'

    # Różne początki pozwalają ominąć kolizje, które nie wyznaczają d.
    for seed in range(0,n):
        tortoise=start(seed)
        hare=start(seed)
        trace=[]
        for i in range(1, n*8):
            tortoise,action,update=next_state(tortoise)
            hare,_,_=next_state(hare)
            hare,_,_=next_state(hare)
            hit=equal(tortoise[0],hare[0])
            trace.append({
                'index':i, 'tortoise':point(tortoise[0]), 'hare':point(hare[0]),
                'tortoiseLabel':label(tortoise[0]),'hareLabel':label(hare[0]),
                'a':tortoise[1],'b':tortoise[2],'a2':hare[1],'b2':hare[2],
                'action':action, 'update':update, 'collision':hit,
                'text': ('Spotkanie! Obie ścieżki dotarły do tego samego punktu.' if hit else 'Żółw przesuwa się raz, a zając dwa razy. Sprawdzamy, czy są w tym samym punkcie.')
            })
            if hit:
                # a1 G + b1 Q = a2 G + b2 Q ⇒ (b2-b1)d = a1-a2 mod n.
                numerator=(tortoise[1]-hare[1])%n
                denominator=(hare[2]-tortoise[2])%n
                if denominator==0:break
                recovered=numerator*pow(denominator,-1,n)%n
                if equal(curve.multiply(G,recovered),Q):
                    return {'algorithm':'rho','curve':c,'secret':secret,'public':point(Q),
                            'trace':trace,'recovered':recovered,'iterations':i,'seed':seed,
                            'numerator':numerator,'denominator':denominator,
                            'inverse':pow(denominator,-1,n),'verified':True,
                            'story':['Klucz prywatny jest ukryty. Znamy tylko G oraz Q = d × G.',
                                     'Wędrujemy po punktach krzywej. Zapisujemy też, jak każdy punkt powstał z G oraz Q.',
                                     'Dwie ścieżki spotkały się w tym samym punkcie. To daje równanie z jedną niewiadomą.',
                                     'Rozwiązujemy je i sprawdzamy, czy odzyskany klucz tworzy ten sam klucz publiczny.']}
                break
    raise ValueError('Nie znaleziono użytecznej kolizji. Spróbuj innego klucza.')
