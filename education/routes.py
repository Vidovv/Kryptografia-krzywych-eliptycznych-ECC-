"""Edukacyjne API ECC. Nie wolno używać kluczy demonstracyjnych do szyfrowania danych."""
from __future__ import annotations

from typing import Literal
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from ecc_library import ECCPoint, EllipticCurve, G, curve as secp_curve, p as SECP_P, n as SECP_N
from .content import LESSON_CONTENT

router = APIRouter(prefix="/education", tags=["ECC — nauka"])

LESSONS = [
    {"id":"curve", "title":"Czym są krzywe eliptyczne?", "description":"Zobacz równanie krzywej oraz punkty w ciele skończonym.", "endpoint":"/education/curve/points", "concepts":["równanie", "punkty", "ciało skończone"]},
    {"id":"modulo", "title":"Matematyka modulo p", "description":"Sprawdź resztę z dzielenia oraz odwrotność modularną.", "endpoint":"/education/modulo", "concepts":["modulo", "odwrotność modularna"]},
    {"id":"points", "title":"Działania na punktach", "description":"Dodawaj, podwajaj i mnóż punkty metodą double-and-add.", "endpoint":"/education/points/multiply", "concepts":["lambda", "P+Q", "2P", "double-and-add"]},
    {"id":"keys", "title":"Klucze prywatne i publiczne", "description":"Oblicz Q=dG na małej krzywej edukacyjnej.", "endpoint":"/education/keys/demo", "concepts":["skalar", "punkt bazowy", "ECDLP"]},
    {"id":"ecdh", "title":"Wymiana kluczy ECDH", "description":"Zobacz, jak Alicja i Bob otrzymują ten sam punkt.", "endpoint":"/education/ecdh/demo", "concepts":["klucze publiczne", "wspólny punkt"]},
    {"id":"encryption", "title":"Szyfrowanie danych", "description":"Poznaj rolę ECDH, HKDF i AES-GCM bez ujawniania prawdziwych sekretów.", "endpoint":"/education/encryption/process", "concepts":["ECDH", "HKDF", "AES-GCM", ".ecc"]},
    {"id":"serialization", "title":"Serializacja punktów ECC", "description":"Porównaj zapis SEC 1: 65 i 33 bajty.", "endpoint":"/education/serialization/demo", "concepts":["0x04", "0x02", "0x03", "HEX"]},
]

# Stała zabawkowa krzywa. Punkt (5,1) ma rząd 19.
DEMO_A, DEMO_B, DEMO_P = 2, 2, 17
DEMO_G = ECCPoint(5, 1)
DEMO_N = 19


def prime(n: int) -> bool:
    if n < 2: return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0: return False
    return True


def get_curve(a: int, b: int, p: int) -> EllipticCurve:
    if not prime(p) or not (5 <= p <= 257):
        raise ValueError("p musi być liczbą pierwszą z zakresu 5..257")
    a, b = a % p, b % p
    if (4 * a**3 + 27 * b**2) % p == 0:
        raise ValueError("Krzywa osobliwa: wyróżnik wynosi 0 modulo p")
    return EllipticCurve(a,b,p)


def valid_point(c: EllipticCurve, pt: ECCPoint) -> bool:
    if pt.is_infinity: return True
    return (isinstance(pt.x,int) and isinstance(pt.y,int)
            and 0 <= pt.x < c.p and 0 <= pt.y < c.p
            and (pt.y**2 - pt.x**3 - c.a*pt.x - c.b) % c.p == 0)


def point_json(pt: ECCPoint) -> dict:
    return {"infinity": True, "x": None, "y": None} if pt.is_infinity else {"infinity":False,"x":str(pt.x),"y":str(pt.y)}


def as_point(value: "PointInput", c: EllipticCurve) -> ECCPoint:
    pt = ECCPoint(is_infinity=True) if value.infinity else ECCPoint(value.x, value.y)
    if not value.infinity and (value.x is None or value.y is None):
        raise ValueError("Punkt wymaga współrzędnych x oraz y")
    if not valid_point(c, pt): raise ValueError("Punkt nie należy do wybranej krzywej")
    return pt


def error(exc: ValueError):
    raise HTTPException(status_code=422, detail=str(exc)) from exc

class CurveInput(BaseModel):
    a: int = DEMO_A
    b: int = DEMO_B
    p: int = DEMO_P

class PointInput(BaseModel):
    x: int | None = 5
    y: int | None = 1
    infinity: bool = False

class PointOperation(CurveInput):
    point: PointInput = Field(default_factory=PointInput)

class AddOperation(PointOperation):
    other: PointInput = Field(default_factory=lambda: PointInput(x=6,y=3))

class MultiplyOperation(PointOperation):
    scalar: int = Field(default=13,ge=0,le=1024)

class ModuloInput(BaseModel):
    number: int = 23
    p: int = Field(default=17,ge=2,le=100000)
    inverse_of: int = 3

class SecretInput(BaseModel):
    alice_private: int = Field(default=5,ge=1,le=18)
    bob_private: int = Field(default=7,ge=1,le=18)

class KeyInput(BaseModel):
    private_scalar: int = Field(default=5,ge=1,le=18)

class SerializeInput(BaseModel):
    scalar: int = Field(default=1,ge=1,lt=SECP_N)

class DeserializeInput(BaseModel):
    hex_point: str = Field(max_length=130)

@router.get("/lessons")
def list_lessons():
    return {"lessons":LESSONS,"note":"Lekcje opierają się na małych krzywych edukacyjnych; nie używaj ich do ochrony danych."}

@router.post("/curve/points")
def curve_points(req: CurveInput):
    try: c=get_curve(req.a,req.b,req.p)
    except ValueError as exc: error(exc)
    points=[point_json(ECCPoint(x,y)) for x in range(c.p) for y in range(c.p) if (y*y-x*x*x-c.a*x-c.b)%c.p==0]
    return {"equation":f"y² = x³ + {c.a}x + {c.b} (mod {c.p})", "points":points,"finite_points":len(points), "group_order":len(points)+1,"explanation":"Punkty spełniają równanie modulo p; dodatkowo istnieje punkt w nieskończoności O."}

@router.post("/modulo")
def modulo_demo(req: ModuloInput):
    if not prime(req.p): raise HTTPException(status_code=422,detail="Dla lekcji odwrotności p musi być liczbą pierwszą")
    inv=pow(req.inverse_of,-1,req.p) if req.inverse_of % req.p else None
    return {"number":req.number,"p":req.p,"remainder":req.number%req.p,"quotient":req.number//req.p,"inverse_of":req.inverse_of,"inverse":inv,"inverse_exists":inv is not None,"explanation":"Dzielenie modularne zastępujemy mnożeniem przez odwrotność modularną."}


def operation_trace(c: EllipticCurve, P:ECCPoint, Q:ECCPoint, doubling=False):
    if P.is_infinity or Q.is_infinity:
        return {"special_case":"Punkt w nieskończoności jest elementem neutralnym.","result":point_json(c.add(P,Q))}
    if (P.x==Q.x and (P.y+Q.y)%c.p==0):
        return {"special_case":"P + (-P) = O", "result":point_json(ECCPoint(is_infinity=True))}
    if doubling or (P.x==Q.x and P.y==Q.y):
        numerator=(3*P.x*P.x+c.a)%c.p
        denominator=(2*P.y)%c.p
        mode="doubling"
    else:
        numerator=(Q.y-P.y)%c.p
        denominator=(Q.x-P.x)%c.p
        mode="addition"
    if denominator == 0:
        return {"special_case":"Wynikiem jest punkt w nieskończoności", "result":point_json(ECCPoint(is_infinity=True))}
    inverse=pow(denominator,-1,c.p)
    slope=(numerator*inverse)%c.p
    R = c.double_point(P) if mode=="doubling" else c.add(P,Q)
    return {"mode":mode,"numerator":numerator,"denominator":denominator,"denominator_inverse":inverse,"lambda":slope,"x3":R.x,"y3":R.y,"result":point_json(R),"explanation":"λ = licznik × odwrotność(mianownika) mod p; następnie obliczamy x₃ i y₃."}

@router.post("/points/check")
def check_point(req:PointOperation):
    try: c=get_curve(req.a,req.b,req.p)
    except ValueError as exc: error(exc)
    pt=ECCPoint(is_infinity=True) if req.point.infinity else ECCPoint(req.point.x,req.point.y)
    return {"on_curve":valid_point(c,pt),"point":point_json(pt),"equation":f"y² = x³ + {c.a}x + {c.b} mod {c.p}"}

@router.post("/points/add")
def add_points(req:AddOperation):
    try:
        c=get_curve(req.a,req.b,req.p)
        P=as_point(req.point,c);Q=as_point(req.other,c)
        return {"P":point_json(P),"Q":point_json(Q),**operation_trace(c,P,Q)}
    except ValueError as exc:error(exc)

@router.post("/points/double")
def double_point(req:PointOperation):
    try:
        c=get_curve(req.a,req.b,req.p);P=as_point(req.point,c)
        return {"P":point_json(P),**operation_trace(c,P,P,True)}
    except ValueError as exc:error(exc)

@router.post("/points/multiply")
def multiply_point(req:MultiplyOperation):
    try:
        c=get_curve(req.a,req.b,req.p);P=as_point(req.point,c)
        result=ECCPoint(is_infinity=True);addend=P;k=req.scalar;steps=[]
        while k:
            bit=k&1; before=point_json(result)
            if bit: result=c.add(result,addend)
            steps.append({"iteration":len(steps)+1,"k":k,"bit":bit,"addend":point_json(addend),"result_before":before,"added":bool(bit),"result_after":point_json(result)})
            addend=c.double_point(addend);k>>=1
        assert point_json(result)==point_json(c.multiply(P,req.scalar))
        return {"scalar":req.scalar,"binary":bin(req.scalar)[2:],"P":point_json(P),"steps":steps,"result":point_json(result),"explanation":"Algorytm double-and-add czyta kolejne bity skalara od najmniej znaczącego."}
    except ValueError as exc:error(exc)

class RepeatOperation(PointOperation):
    count: int = Field(default=100, ge=1, le=100)


@router.post("/points/repeat")
def repeat_point(req: RepeatOperation):
    """Return 0P..count*P, computed as successive additions by the project's ECC library."""
    try:
        c = get_curve(req.a, req.b, req.p)
        P = as_point(req.point, c)
        current = ECCPoint(is_infinity=True)
        steps = [{"iteration": 0, "previous": None, "added": None,
                  "result": point_json(current), "special_case": "Punkt startowy O"}]
        first_return = None
        for k in range(1, req.count + 1):
            previous = current
            trace = operation_trace(c, previous, P)
            current = c.add(previous, P)
            if first_return is None and current.is_infinity:
                first_return = k
            steps.append({"iteration": k, "previous": point_json(previous),
                          "added": point_json(P), "result": point_json(current),
                          "lambda": trace.get("lambda"),
                          "special_case": trace.get("special_case")})
        return {"curve": {"a": c.a, "b": c.b, "p": c.p},
                "point": point_json(P), "count": req.count,
                "order": first_return, "steps": steps,
                "explanation": "Kolejne kP są liczone jako (k−1)P + P. Na skończonej krzywej punkty tworzą cykl."}
    except ValueError as exc:
        error(exc)


class SuccessiveOperation(PointOperation):
    count: int = Field(default=5, ge=1, le=18)


@router.post("/points/successive")
def successive_point(req: SuccessiveOperation):
    """Step-by-step consecutive P, 2P, ..., kP with verified arithmetic traces."""
    try:
        c = get_curve(req.a, req.b, req.p)
        P = as_point(req.point, c)
        if P.is_infinity:
            raise ValueError("Wybierz punkt o skończonych współrzędnych")
        current = ECCPoint(is_infinity=True)
        steps = []
        for k in range(1, req.count + 1):
            previous = current
            trace = operation_trace(c, previous, P)
            current = c.add(previous, P)
            assert point_json(current) == point_json(c.multiply(P, k))
            steps.append({
                "k": k, "previous": point_json(previous),
                "added": point_json(P), "result": point_json(current),
                "operation": "doubling" if k == 2 else ("identity" if k == 1 else trace.get("mode", "special")),
                "numerator": trace.get("numerator"),
                "denominator": trace.get("denominator"),
                "denominator_inverse": trace.get("denominator_inverse"),
                "lambda": trace.get("lambda"),
                "x3": trace.get("x3"), "y3": trace.get("y3"),
                "special_case": trace.get("special_case"),
            })
        return {"curve":{"a":c.a,"b":c.b,"p":c.p},
                "base_point":point_json(P), "count":req.count, "steps":steps,
                "explanation":"kP = (k-1)P + P. Obliczamy współrzędne zgodnie z prawami dodawania punktów na krzywej."}
    except ValueError as exc:
        error(exc)


@router.post("/keys/demo")
def keys_demo(req:KeyInput):
    Q=EllipticCurve(DEMO_A,DEMO_B,DEMO_P).multiply(DEMO_G,req.private_scalar)
    return {"curve":{"a":DEMO_A,"b":DEMO_B,"p":DEMO_P,"base_point":point_json(DEMO_G),"base_order":DEMO_N},"private_scalar":req.private_scalar,"public_point":point_json(Q),"formula":"Q = dG","warning":"Skalar jest jawny tylko na potrzeby lekcji. To nie jest bezpieczny klucz."}

@router.post("/ecdh/demo")
def ecdh_demo(req:SecretInput):
    c=EllipticCurve(DEMO_A,DEMO_B,DEMO_P)
    QA=c.multiply(DEMO_G,req.alice_private);QB=c.multiply(DEMO_G,req.bob_private)
    SA=c.multiply(QB,req.alice_private);SB=c.multiply(QA,req.bob_private)
    return {"curve":{"a":DEMO_A,"b":DEMO_B,"p":DEMO_P,"base_point":point_json(DEMO_G),"base_order":DEMO_N},"alice":{"private":req.alice_private,"public":point_json(QA),"shared":point_json(SA)},"bob":{"private":req.bob_private,"public":point_json(QB),"shared":point_json(SB)},"same_shared_point":point_json(SA)==point_json(SB),"warning":"Wartości prywatne są pokazywane wyłącznie w symulatorze małej krzywej."}

@router.get("/encryption/process")
def encryption_process():
    return {"steps":[
        {"id":1,"name":"Generowanie efemerycznej pary ECC", "explanation":"Nadawca tworzy nowy skalar e i publiczny punkt E=eG."},
        {"id":2,"name":"ECDH", "explanation":"Nadawca oblicza S=eQ odbiorcy, odbiorca S=dE. Punkty są równe."},
        {"id":3,"name":"HKDF-SHA256", "explanation":"Z współrzędnej X sekretu i losowego salt wyprowadzany jest 32-bajtowy klucz AES."},
        {"id":4,"name":"AES-GCM", "explanation":"Dane pliku są szyfrowane i otrzymują tag integralności; używany jest nonce."},
        {"id":5,"name":"Opakowanie pliku", "explanation":"Do odbiorcy trafia szyfrogram, publiczny klucz efemeryczny, salt i nonce; prywatny klucz nigdy nie trafia do pliku."},
    ],"note":"Opis procesu; endpoint celowo nie zwraca prawdziwych sekretów ani klucza AES."}

class EncryptionDemoInput(BaseModel):
    receiver_private: int = Field(default=7, ge=1, le=18)
    ephemeral_private: int = Field(default=5, ge=1, le=18)
    message: str = Field(default="Witaj, ECC!", min_length=1, max_length=1000)


@router.post("/encryption/simulate")
def simulate_encryption(req: EncryptionDemoInput):
    """Jawne *zabawkowe* skalary + prawdziwe HKDF/AES-GCM. Tylko edukacja!"""
    import base64
    import os
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.primitives.kdf.hkdf import HKDF

    c = EllipticCurve(DEMO_A, DEMO_B, DEMO_P)
    public_receiver = c.multiply(DEMO_G, req.receiver_private)
    public_ephemeral = c.multiply(DEMO_G, req.ephemeral_private)
    sender_shared = c.multiply(public_receiver, req.ephemeral_private)
    receiver_shared = c.multiply(public_ephemeral, req.receiver_private)
    if sender_shared.is_infinity or point_json(sender_shared) != point_json(receiver_shared):
        raise HTTPException(status_code=422, detail="Nie udało się uzgodnić wspólnego punktu")

    # W praktycznym systemie sekret ma dużą entropię; tutaj x ma tylko 0..16.
    shared_x = sender_shared.x.to_bytes(1, "big")
    salt = os.urandom(16)
    info = b"ECC education only / toy curve"
    key = HKDF(algorithm=hashes.SHA256(), length=32, salt=salt, info=info).derive(shared_x)
    nonce = os.urandom(12)
    aad = b"ECC-EDU-v1"
    plaintext = req.message.encode("utf-8")
    ciphertext = AESGCM(key).encrypt(nonce, plaintext, aad)

    recovered_x = receiver_shared.x.to_bytes(1, "big")
    recovered_key = HKDF(algorithm=hashes.SHA256(), length=32, salt=salt, info=info).derive(recovered_x)
    decrypted = AESGCM(recovered_key).decrypt(nonce, ciphertext, aad)
    b64 = lambda raw: base64.b64encode(raw).decode("ascii")
    return {
        "educational_only": True,
        "curve": {"a": DEMO_A, "b": DEMO_B, "p": DEMO_P, "base_point": point_json(DEMO_G), "order": DEMO_N},
        "receiver": {"private": req.receiver_private, "public": point_json(public_receiver), "shared": point_json(receiver_shared)},
        "sender": {"ephemeral_private": req.ephemeral_private, "ephemeral_public": point_json(public_ephemeral), "shared": point_json(sender_shared)},
        "ecdh": {"equal": True, "shared_x_hex": shared_x.hex()},
        "hkdf": {"salt_hex": salt.hex(), "info": info.decode(), "aes_key_hex": key.hex(), "key_bits": 256},
        "aes_gcm": {"nonce_hex": nonce.hex(), "aad": aad.decode(), "ciphertext_base64": b64(ciphertext), "ciphertext_bytes_including_tag": len(ciphertext)},
        "decryption": {"success": decrypted == plaintext, "plaintext": decrypted.decode("utf-8")},
        "warning": "DEMONSTRACJA: krzywa modulo 17 i jawne skalary NIE zapewniają bezpieczeństwa. Klucz AES można łatwo odtworzyć. Nie wpisuj poufnych wiadomości."
    }


@router.post("/serialization/demo")
def serialization_demo(req:SerializeInput):
    P=secp_curve.multiply(G,req.scalar)
    raw=P.to_bytes(compressed=False);compressed=P.to_bytes(compressed=True)
    assert len(raw)==65 and len(compressed)==33
    return {"point":point_json(P),"uncompressed":{"hex":raw.hex(),"bytes":65,"prefix":"04"},"compressed":{"hex":compressed.hex(),"bytes":33,"prefix":compressed[:1].hex()},"saved_bytes":32,"explanation":"W SEC 1 prefiks 02 oznacza parzyste y, 03 nieparzyste; x ma 32 bajty."}

@router.post("/serialization/deserialize")
def deserialize_demo(req:DeserializeInput):
    try:
        raw=bytes.fromhex(req.hex_point)
        if not raw or len(raw) not in (33,65) or raw[0] not in (2,3,4):
            raise ValueError("Akceptujemy tylko poprawną długość skompresowanego lub nieskompresowanego SEC 1")
        P=ECCPoint.from_bytes(raw)
        if not valid_point(secp_curve,P):raise ValueError("Punkt nie leży na krzywej secp256k1")
        if P.to_bytes(compressed=(len(raw)==33))!=raw:
            raise ValueError("Niekanoniczna reprezentacja punktu")
        return {"point":point_json(P),"compressed":len(raw)==33,"reencoded_hex":P.to_hex(compressed=len(raw)==33),"explanation":"Współrzędne punktu odtworzone z SEC 1."}
    except (ValueError,TypeError,OverflowError) as exc:error(ValueError(str(exc)))


@router.get("/lessons/{lesson_id}")
def lesson_detail(lesson_id: str):
    details = LESSON_CONTENT.get(lesson_id)
    if details is None:
        raise HTTPException(status_code=404, detail="Nieznana lekcja")
    metadata = next(item for item in LESSONS if item["id"] == lesson_id)
    # Odpowiedź nie zawiera prawidłowej odpowiedzi quizu.
    quiz = details["quiz"]
    return {**metadata, "intro": details["intro"], "blocks": details["blocks"], "interaction": details["interaction"],
            "quiz": {"question": quiz["question"], "options": quiz["options"]}}


class QuizAnswer(BaseModel):
    answer_index: int = Field(ge=0, le=9)


@router.post("/lessons/{lesson_id}/quiz")
def answer_quiz(lesson_id: str, req: QuizAnswer):
    details = LESSON_CONTENT.get(lesson_id)
    if details is None:
        raise HTTPException(status_code=404, detail="Nieznana lekcja")
    quiz = details["quiz"]
    if req.answer_index >= len(quiz["options"]):
        raise HTTPException(status_code=422, detail="Nieprawidłowa odpowiedź")
    return {"correct": req.answer_index == quiz["correct_index"], "correct_index": quiz["correct_index"], "explanation": quiz["explanation"]}
